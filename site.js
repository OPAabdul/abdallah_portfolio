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

const portrait = document.querySelector('.portraitReveal');
if (portrait) installPortrait(portrait);

function installPortrait(frame) {
  const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const photo = frame.querySelector('.racingLayer');
  const layer = document.createElement('canvas');
  const brush = document.createElement('canvas');
  const ctx = layer.getContext('2d');
  const mask = brush.getContext('2d');
  if (!ctx || !mask) return;
  layer.className = 'fluidPortrait';
  layer.setAttribute('aria-hidden', 'true');
  frame.append(layer);

  const n = 112;
  brush.width = brush.height = n;
  const pixels = mask.createImageData(n, n);
  const field = () => new Float32Array(n * n);
  let ink = field(), vx = field(), vy = field();
  let nextInk = field(), nextX = field(), nextY = field();
  let pointer = null, raf = 0, previous = 0, lastStroke = 0;
  let idleTimer = 0, demoStart = 0, demoPoint = null, visible = false;

  function sample(a, x, y) {
    x = Math.min(n - 1.001, Math.max(0, x));
    y = Math.min(n - 1.001, Math.max(0, y));
    const i = Math.floor(x) + Math.floor(y) * n;
    const u = x % 1, v = y % 1;
    return (a[i] * (1-u) + a[i+1] * u) * (1-v) +
      (a[i+n] * (1-u) + a[i+n+1] * u) * v;
  }
  function stroke(from, to) {
    const dx = to.x - from.x, dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    if (length < .12) return;
    const ux = dx / length, uy = dy / length;
    const radius = 8 + Math.min(7, length * .55);
    const steps = Math.ceil(length / 2);
    for (let k = 1; k <= steps; k++) {
      const x = from.x + dx*k/steps, y = from.y + dy*k/steps;
      for (let j = Math.max(0, Math.floor(y-radius)); j <= Math.min(n-1,y+radius); j++) {
        for (let h = Math.max(0, Math.floor(x-radius)); h <= Math.min(n-1,x+radius); h++) {
          const rx = (h-x)/radius, ry = (j-y)/radius;
          const weight = Math.max(0,1-rx*rx-ry*ry);
          if (!weight) continue;
          const i = j*n+h;
          const curl = (ux*ry-uy*rx) * weight * 3.1;
          vx[i] = vx[i]*.7 + weight*ux - curl*ry;
          vy[i] = vy[i]*.7 + weight*uy + curl*rx;
          ink[i] = Math.max(ink[i], weight * (1+.15*Math.sin(.33*h+.2*j)));
        }
      }
    }
    lastStroke = performance.now();
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function draw(now) {
    raf = 0;
    if (demoStart) {
      const t = Math.min(1,(now-demoStart)/2500);
      const at = {x:n*(.5+.19*Math.sin(2*Math.PI*t)), y:n*(.15+.65*t)};
      if (demoPoint) stroke(demoPoint,at);
      demoPoint = at;
      if (t === 1) { demoStart = 0; demoPoint = null; scheduleDemo(6500); }
    }
    const dt = Math.min(3, Math.max(.2,(now-previous)/16.67));
    previous = now;
    const fade = Math.pow(.98,dt), drag = Math.pow(.96,dt);
    for (let y=0; y<n; y++) for (let x=0; x<n; x++) {
      const i=y*n+x, sx=x-vx[i]*dt, sy=y-vy[i]*dt;
      nextX[i]=sample(vx,sx,sy)*drag;
      nextY[i]=sample(vy,sx,sy)*drag;
      const density=nextInk[i]=sample(ink,sx,sy)*fade;
      const edge=Math.min(1,Math.max(0,(density-.18)/.055));
      pixels.data[4*i+3]=Math.round(255*edge*edge*(3-2*edge));
    }
    [ink,nextInk]=[nextInk,ink]; [vx,nextX]=[nextX,vx]; [vy,nextY]=[nextY,vy];
    mask.putImageData(pixels,0,0);
    const w=layer.width,h=layer.height;
    ctx.clearRect(0,0,w,h);
    if (photo.naturalWidth) {
      const scale=Math.max(w/photo.naturalWidth,h/photo.naturalHeight);
      const iw=photo.naturalWidth*scale;
      const ih=photo.naturalHeight*scale;
      const zoom=parseFloat(getComputedStyle(frame).getPropertyValue('--portrait-zoom')) || 1;
      // Use the same top-center anchor as the base photograph.
      ctx.fillStyle='rgba(114,125,119,.14)';
      ctx.fillRect(0,0,w,h);
      ctx.save();
      ctx.translate(w/2,0);
      ctx.scale(zoom*iw/157,zoom*ih/220);
      ctx.translate(-78.5,0);
      // Silhouette traced in the aligned racing photo's own coordinates.
      ctx.beginPath();
      ctx.moveTo(50,220);
      ctx.lineTo(14,220); ctx.quadraticCurveTo(14,150,27,102);
      ctx.quadraticCurveTo(30,84,60,77); ctx.lineTo(62,66);
      ctx.quadraticCurveTo(51,58,56,45); ctx.lineTo(53,41);
      ctx.quadraticCurveTo(58,21,78,21); ctx.quadraticCurveTo(94,21,99,40);
      ctx.lineTo(96,47); ctx.quadraticCurveTo(99,61,88,69);
      ctx.lineTo(90,77); ctx.quadraticCurveTo(123,83,129,102);
      ctx.quadraticCurveTo(140,145,146,220); ctx.closePath();
      ctx.clip();
      ctx.drawImage(photo,0,0,157,220);
      ctx.restore();
      ctx.globalCompositeOperation='destination-in';
      ctx.drawImage(brush,0,0,w,h);
      ctx.globalCompositeOperation='source-over';
    }
    if (demoStart || now-lastStroke < 1900) {
      if (!raf) raf=requestAnimationFrame(draw);
    } else ctx.clearRect(0,0,w,h);
  }
  function scheduleDemo(delay) {
    clearTimeout(idleTimer);
    if (visible && motion.matches) idleTimer=setTimeout(()=>{
      demoStart=performance.now(); demoPoint=null;
      if (!raf) raf=requestAnimationFrame(draw);
    },delay);
  }
  function reset() {
    clearTimeout(idleTimer); cancelAnimationFrame(raf);
    raf=demoStart=0; demoPoint=pointer=null;
    ink.fill(0); vx.fill(0); vy.fill(0);
    ctx.clearRect(0,0,layer.width,layer.height);
    frame.classList.toggle('fluidEnabled',motion.matches);
    scheduleDemo(2200);
  }
  new ResizeObserver(()=>{
    const dpr=Math.min(devicePixelRatio,2);
    layer.width=Math.max(1,Math.round(frame.clientWidth*dpr));
    layer.height=Math.max(1,Math.round(frame.clientHeight*dpr));
  }).observe(frame);
  new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; reset(); }).observe(frame);
  motion.addEventListener('change',reset);
  frame.addEventListener('pointermove',event=>{
    if (!motion.matches || event.pointerType==='touch') return;
    demoStart=0; demoPoint=null;
    const box=frame.getBoundingClientRect();
    const at={x:(event.clientX-box.left)*n/box.width,y:(event.clientY-box.top)*n/box.height};
    if (pointer) stroke(pointer,at);
    frame.style.setProperty('--head-x', ((at.x/n-.5)*4)+'px');
    frame.style.setProperty('--head-y', ((at.y/n-.5)*3)+'px');
    pointer=at; scheduleDemo(2200);
  });
  frame.addEventListener('pointerleave',()=>{
    pointer=null;
    frame.style.removeProperty('--head-x');
    frame.style.removeProperty('--head-y');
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
