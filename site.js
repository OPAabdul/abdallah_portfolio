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
