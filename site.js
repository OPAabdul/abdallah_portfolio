'use strict';
const $ = (id) => document.getElementById(id);
const root = new URL('.', document.currentScript.src);
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Keep bookmarks from the original single-page portfolio working on both hosts.
function followMovedSection() {
  if (document.body.dataset.page !== 'career') return;
  const destinations = {
    '#work': 'projects/',
    '#clip-panel': 'projects/#clip-panel',
    '#sports-panel': 'projects/#sports-panel',
    '#about': 'about/',
    '#contact': 'about/#contact'
  };
  const destination = destinations[location.hash];
  if (destination) location.replace(new URL(destination, root));
}
followMovedSection();
window.addEventListener('hashchange', followMovedSection);

function mountFilm(frame) {
  const video = frame.querySelector('video');
  const control = frame.querySelector('button.motion');
  const name = frame.dataset.film;
  const src = new URL('assets/' + name + '.mp4', root).href;
  video.poster = new URL('assets/' + name + '.jpg', root).href;
  let visible = false;
  let paused = motion.matches;
  function paint() {
    control.hidden = false;
    control.textContent = video.paused ? '▶' : 'Ⅱ';
    control.setAttribute('aria-label', (video.paused ? 'Play ' : 'Pause ') + control.dataset.label);
  }
  function sync() {
    if (!visible || paused || document.hidden) { video.pause(); paint(); return; }
    if (!video.getAttribute('src')) video.src = src;
    video.play().catch(paint);
  }
  control.addEventListener('click', () => { paused = !video.paused; sync(); });
  video.addEventListener('play', paint);
  video.addEventListener('pause', paint);
  motion.addEventListener('change', () => { paused = motion.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, {threshold: .15}).observe(frame);
}
document.querySelectorAll('[data-film]').forEach(mountFilm);
for (const trigger of document.querySelectorAll('button[aria-controls]')) {
  trigger.addEventListener('click', () => {
    const panel = $(trigger.getAttribute('aria-controls'));
    const opening = panel.hidden;
    for (const other of document.querySelectorAll('button[aria-controls]')) {
      $(other.getAttribute('aria-controls')).hidden = true;
      other.setAttribute('aria-expanded', 'false');
      other.querySelector('span').textContent = '+';
    }
    if ($('sample')) $('sample').pause();
    if (opening) {
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      trigger.querySelector('span').textContent = '−';
      panel.scrollIntoView({behavior: motion.matches ? 'instant' : 'smooth', block:'start'});
      if (panel.id === 'clip-panel') refreshStreams();
    }
  });
}
function openLinkedDemo() {
  const id = location.hash.slice(1);
  if (id !== 'clip-panel' && id !== 'sports-panel') return;
  const panel = $(id);
  if (panel && panel.hidden) document.querySelector('[aria-controls="' + id + '"]').click();
}
window.addEventListener('hashchange', openLinkedDemo);
window.addEventListener('load', openLinkedDemo);

if ($('vouch')) {
  const form = $('rate');
  const rank = form.elements.rank;
  const submit = form.querySelector('button');
  $('vouch').onclick = () => {
    $('vouch').disabled = true; $('vouch').textContent = 'Vouched ✓';
    rank.disabled = submit.disabled = false;
    $('rating-status').textContent = 'You vouched for Jordan. Choose a playing level.';
    rank.focus();
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    if (!$('vouch').disabled || submit.disabled) return;
    $('rating-status').textContent = 'You rated Jordan ' + rank.value + ' in this demo.';
    rank.disabled = submit.disabled = true; $('reset').hidden = false; $('reset').focus();
  };
  $('reset').onclick = () => {
    form.reset(); $('vouch').disabled = false; $('vouch').textContent = 'Vouch for Jordan';
    rank.disabled = submit.disabled = true; $('reset').hidden = true;
    $('rating-status').textContent = 'Vouch to unlock rating.'; $('vouch').focus();
  };
}
if ($('run')) {
  $('run').onclick = async () => {
    const steps = [...document.querySelectorAll('.pipeline li')];
    const sample = $('sample');
    const still = document.querySelector('.clipOutput img');
    $('run').disabled = true; sample.pause(); sample.hidden = true; still.hidden = false;
    steps.forEach(s => s.classList.remove('done'));
    for (const step of steps) {
      $('run-status').textContent = step.textContent;
      await new Promise(resolve => setTimeout(resolve, motion.matches ? 30 : 450));
      step.classList.add('done');
    }
    still.hidden = true; sample.hidden = false; sample.currentTime = 0;
    if (!$('clip-panel').hidden && !motion.matches) sample.play().catch(() => {});
    $('run-status').textContent = 'Clip ready. Play the captioned excerpt.';
    $('run').textContent = 'Run again'; $('run').disabled = false;
  };
}
async function refreshStreams() {
  if (!$('streams') || $('clip-panel').hidden || document.hidden) return;
  try {
    const res = await fetch(new URL('streams.json', root), {cache:'no-cache'});
    if (!res.ok) throw Error();
    const data = await res.json();
    const at = new Date(data.observed);
    const fresh = Date.now() - at.getTime() < 120000;
    $('stream-status').textContent = (fresh ? 'Live monitor' : 'Recorded monitor snapshot') + ' · ' + at.toLocaleString('en-US', {dateStyle:'medium',timeStyle:'short',timeZone:'America/Chicago'}) + ' CT';
    const fragment = document.createDocumentFragment();
    for (const stream of data.streams) {
      const item = document.createElement('div'); item.className = 'streamrow';
      const channel = document.createElement('strong'); channel.textContent = stream.channel;
      const platform = document.createElement('small'); platform.textContent = stream.platform;
      channel.append(platform);
      const title = document.createElement('span'); title.textContent = stream.title || '';
      const category = document.createElement('small'); category.textContent = stream.category === 'forced' ? '' : stream.category || '';
      title.append(category);
      const stats = document.createElement('span');
      stats.textContent = stream.viewers == null ? '' : Number(stream.viewers).toLocaleString() + ' viewers';
      if (stream.started) {
        const minutes = Math.floor((at.getTime() - Date.parse(stream.started)) / 60000);
        if (minutes >= 0) { const uptime = document.createElement('small'); uptime.textContent = Math.floor(minutes/60)+'h '+minutes%60+'m on air'; stats.append(uptime); }
      }
      item.append(channel,title,stats); fragment.append(item);
    }
    $('streams').replaceChildren(fragment);
    if (!data.streams.length) $('streams').textContent = 'No streams were being recorded at this update.';
  } catch { $('stream-status').textContent = 'Stream data is currently unavailable.'; $('streams').replaceChildren(); }
}
if ($('streams')) setInterval(refreshStreams, 60000);
if ($('game')) {
  const games = {
    bears: ['6', 'Simmons makes his mark', 'Analysis: Jeffery Simmons (No. 99) played his first game as a Bear on Monday night and recorded six tackles, added a sack and a pass deflection in Chicago’s 34–17 win in Seattle. Instant, verifiable impact on the front four.'],
    bulls: ['4 / 7', 'Sellers: 4-for-7 from deep', 'Bulls at Knicks — Final: NYK 135, CHI 105. Jaylin Sellers (No. 22) hit 4-of-7 from deep and finished with 14 points — a sudden hot-shooting cameo in a tough road loss.']
  };
  function update() {
    const [stat,headline,caption] = games[$('game').value];
    $('stat').textContent = stat; $('headline').textContent = headline; $('social').textContent = caption;
    $('poster').style.background = $('game').value === 'bears' ? '#18334a' : '#5a252c';
  }
  $('game').onchange = update; update();
}
if ($('contactform')) $('contactform').onsubmit = (e) => {
  e.preventDefault();
  const fields = new FormData(e.target);
  const subject = (fields.get('topic') || 'Portfolio inquiry') + ' — ' + fields.get('name');
  const body = fields.get('message') + '\n\n' + fields.get('name') + '\n' + fields.get('email');
  location.href = 'mailto:abdallahalishah@yahoo.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  $('form-status').textContent = 'Send the draft in your email app, or use the email address shown here.';
};

const portraitReveal = document.querySelector('.portraitReveal');
if (portraitReveal) {
  const hoverMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const trail = [];
  let targetX = 0, targetY = 0, frameId = 0, lastTime = 0;
  function paintReveal(time) {
    frameId = 0;
    const step = Math.min(48, time - lastTime || 16);
    lastTime = time;
    let x = targetX, y = targetY;
    const masks = trail.map((point, index) => {
      const follow = 1 - Math.exp(-step / (24 + index * 12));
      point.x += (x - point.x) * follow;
      point.y += (y - point.y) * follow;
      x = point.x;
      y = point.y;
      const radius = 27 - index * 3.6;
      return 'radial-gradient(ellipse ' + radius + '% ' + (radius * .96) + '% at ' + x + 'px ' + y + 'px, black 55%, rgba(0,0,0,.84) 71%, transparent 100%)';
    });
    portraitReveal.style.setProperty('--portrait-mask', masks.join(','));
    if (Math.hypot(x - targetX, y - targetY) > .25) frameId = requestAnimationFrame(paintReveal);
  }
  portraitReveal.addEventListener('pointermove', event => {
    if (!hoverMotion.matches || event.pointerType === 'touch') return;
    const box = portraitReveal.getBoundingClientRect();
    targetX = event.clientX - box.left;
    targetY = event.clientY - box.top;
    if (!trail.length) for (let i = 0; i < 5; i++) trail.push({x:targetX, y:targetY});
    if (!frameId) frameId = requestAnimationFrame(paintReveal);
  });
  portraitReveal.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frameId);
    frameId = lastTime = trail.length = 0;
  });
}

const chapters = [...document.querySelectorAll('.chapter')];
const railLinks = [...document.querySelectorAll('.chapterRail a')];
const allowChapters = matchMedia('(min-width: 950px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)');
function configureChapters() {
  for (const chapter of chapters) {
    const content = chapter.querySelector('.chapterCopy');
    chapter.classList.toggle('animatedChapter', allowChapters.matches && content.offsetHeight < innerHeight - 180);
  }
}
let lastScroll = scrollY;
let pendingFrame = false;
function drawCareer() {
  pendingFrame = false;
  if (scrollY !== lastScroll || scrollY < 30) {
    document.body.classList.toggle('compactNav', scrollY > 60 && scrollY > lastScroll);
    lastScroll = scrollY;
  }
  if (!chapters.length) return;
  let active = '';
  for (const chapter of chapters) {
    const box = chapter.getBoundingClientRect();
    if (box.top < innerHeight * .55) active = chapter.id;
    if (!chapter.classList.contains('animatedChapter') || box.bottom < 0 || box.top > innerHeight) continue;
    const progress = Math.max(0, Math.min(1, (84 - box.top) / (innerHeight * .85)));
    const stack = chapter.id === 'founder';
    const travel = stack ? Math.max(0, (progress - .45) / .55) : progress;
    if (stack) chapter.style.setProperty('--gather', Math.min(1, progress / .52));
    const art = chapter.querySelector('.chapterArt');
    const offset = (box.width - art.offsetWidth) / 2 * (art.offsetLeft > box.width / 2 ? -1 : 1);
    chapter.style.setProperty('--shift', offset * (1 - travel) + 'px');
    chapter.style.setProperty('--scale', 1.14 - .14 * progress);
    chapter.style.setProperty('--show', Math.min(1, Math.max(0, (travel - .12) / .88)));
    chapter.style.setProperty('--rise', 24 * (1 - progress) + 'px');
  }
  const skills = document.getElementById('skills').getBoundingClientRect();
  if (skills.top < innerHeight * .65) active = 'skills';
  document.body.classList.toggle('inChapters', Boolean(active) && skills.bottom > 60);
  for (const link of railLinks) {
    if (link.hash === '#' + active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
function queueCareer() {
  if (!pendingFrame) { pendingFrame = true; requestAnimationFrame(drawCareer); }
}
addEventListener('scroll', queueCareer, { passive:true });
function layoutCareer() { configureChapters(); queueCareer(); }
addEventListener('resize', layoutCareer);
allowChapters.addEventListener('change', layoutCareer);
layoutCareer();
for (const detail of document.querySelectorAll('.metrics details')) {
  detail.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') detail.open = true; });
  detail.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') detail.open = false; });
  detail.addEventListener('keydown', event => { if (event.key === 'Escape') detail.open = false; });
}

// Limit wheel travel through the sticky chapters without queuing momentum.
// Keyboard navigation, scrollbar dragging, pinch zoom and touch remain native.
if (chapters.length) {
  let previousWheel = 0;
  addEventListener('wheel', event => {
    if (!allowChapters.matches || !event.cancelable || event.ctrlKey || event.shiftKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
    const first = chapters[0].getBoundingClientRect().top - innerHeight * .75;
    const last = chapters[chapters.length - 1].getBoundingClientRect().bottom - 84;
    if ((delta > 0 && (delta < first || last <= 0)) ||
        (delta < 0 && (delta > last || first >= 0))) return;
    const now = performance.now();
    const interval = Math.min(32, Math.max(1, now - previousWheel));
    previousWheel = now;
    const entry = delta > 0 ? Math.max(0, first) : Math.min(0, last);
    const distance = Math.min(Math.abs(delta - entry) * .72, interval * innerHeight / 1100);
    event.preventDefault();
    window.scrollBy({top: entry + Math.sign(delta) * distance, behavior: 'instant'});
  }, {passive: false});
}
