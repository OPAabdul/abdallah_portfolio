const portfolioScriptURL = document.currentScript.src;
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
const demoToggles = document.querySelectorAll('button[data-demo-toggle]');
const mobileLayout = matchMedia('(max-width:650px)');
for (const trigger of demoToggles) {
  const demo = $(trigger.getAttribute('aria-controls'));
  const home = document.createComment('Demo position on desktop');
  demo.before(home);
  const positionDemo = () => {
    if (mobileLayout.matches) trigger.closest('article').append(demo);
    else home.after(demo);
  };
  positionDemo();
  mobileLayout.addEventListener('change', positionDemo);
  trigger.addEventListener('click', () => {
    const panel = $(trigger.getAttribute('aria-controls'));
    const opening = panel.hidden;
    for (const other of demoToggles) {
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
  const choices = document.querySelector('.clipPicker');
  const output = document.querySelector('.clipOutput');
  const sample = $('sample');
  const steps = [...document.querySelectorAll('.pipeline li')];
  let revision = 0;
  choices.onchange = () => {
    revision++;
    sample.pause();
    output.hidden = true;
    steps.forEach(step => step.classList.remove('done'));
    $('run-status').textContent = '';
    $('run').disabled = false;
    $('run').textContent = 'Run sample clip';
  };
  $('run').onclick = async () => {
    const choice = choices.querySelector(':checked');
    if (!choice) {
      $('run-status').textContent = 'Choose a clip first.';
      choices.querySelector('input').focus();
      return;
    }
    const run = ++revision;
    $('run').disabled = true;
    sample.pause();
    output.hidden = true;
    steps.forEach(step => step.classList.remove('done'));
    for (const step of steps) {
      $('run-status').textContent = step.textContent;
      await new Promise(resolve => setTimeout(resolve, motion.matches ? 30 : 450));
      if (run !== revision) return;
      step.classList.add('done');
    }
    sample.src = '../assets/reel-'+choice.value+'.mp4';
    $('clip-download').href = sample.src;
    $('clip-download').download = 'ClipBot-'+choice.value+'.mp4';
    output.hidden = false;
    if (!$('clip-panel').hidden && !motion.matches) sample.play().catch(() => {});
    $('run-status').textContent = 'Clip ready to play.';
    $('run').textContent = 'Run again';
    $('run').disabled = false;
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
      const game = document.createElement('span');
      game.textContent = stream.category === 'forced' ? '' : stream.category || '';
      const stats = document.createElement('span');
      stats.textContent = stream.viewers == null ? '' : Number(stream.viewers).toLocaleString() + ' viewers';
      if (stream.started) {
        const minutes = Math.floor((at.getTime() - Date.parse(stream.started)) / 60000);
        if (minutes >= 0) { const uptime = document.createElement('small'); uptime.textContent = Math.floor(minutes/60)+'h '+minutes%60+'m on air'; stats.append(uptime); }
      }
      item.append(channel,game,stats); fragment.append(item);
    }
    $('streams').replaceChildren(fragment);
    if (!data.streams.length) $('streams').textContent = 'No streams were being recorded at this update.';
  } catch { $('stream-status').textContent = 'Stream data is currently unavailable.'; $('streams').replaceChildren(); }
}
if ($('streams')) setInterval(refreshStreams, 60000);
if ($('game')) {
  const games = {
    bears: ['bears-seahawks.webp', 'Simmons makes his mark: six total tackles in Seattle.', 'Six tackles. One sack. One loud Bears debut for Jeffery Simmons. Chicago takes Seattle, 34–17!'],
    cubs: ['cubs-wild-card.webp', 'Cubs lose the Wild Card. San Diego wins Game 2, 4–1, and sweeps the series 2–0.', 'One run in an elimination game. The Cubs fell 4–1 in San Diego, and just like that, October was over. Two games. Two losses. A long winter waiting for another chance.']
  };
  const steps = [...document.querySelectorAll('.deskStep')];
  const examples = {
    bears: ['Chicago wins in Seattle, 34–17.', 'Jeffery Simmons records six tackles, a sack and a pass deflection.', 'His first game as a Bear becomes the story.', 'Pair his photo with “Simmons makes his mark” and six total tackles.'],
    cubs: ['San Diego takes Game 2, 4–1.', 'Chicago scores once as the Padres finish a two-game sweep.', 'The Cubs are out before they can bring the series home.', 'Lead with “Cubs lose the Wild Card” and put the score and sweep beneath it.']
  };
  let submission = 0;
  $('sports-form').addEventListener('submit', async event => {
    event.preventDefault();
    const request = ++submission;
    const select = $('game');
    const gameLabel = select.selectedOptions[0].textContent;
    const [graphic,description,caption] = games[select.value];
    const result = $('game-result');
    const split = result.querySelector('.publishedPost');
    const preview = new Image();
    preview.src = '../assets/'+graphic;
    const notes = examples[select.value];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    $('game-status').textContent = 'Replaying the publishing workflow…';
    const playback = async () => {
      for (let i=0; i<steps.length; i++) {
        if (request !== submission) return;
        steps.forEach((step,index) => {
          step.classList.toggle('current',index === i);
          step.classList.toggle('done',index < i);
          if (index < notes.length) step.querySelector('p').textContent = notes[index];
        });
        const mobile = matchMedia('(max-width:650px)').matches;
        const words = steps[i].textContent.trim().split(/\s+/).length;
        if (mobile || !reduced.matches) {
          const delay = mobile ? Math.max(3500, 850 + words * 270) : 900;
          await new Promise(resolve => setTimeout(resolve, delay / 1.13));
        }
      }
    };
    try {
      await Promise.all([preview.decode(),playback()]);
    } catch {
      if (submission === request) $('game-status').textContent = 'The graphic could not load. Please try again.';
      return;
    }
    if (request !== submission) return;
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    split.getAnimations().forEach(animation => animation.cancel());
    if (animate && !result.inert) {
      try { await split.animate([{opacity:1},{opacity:0}],{duration:150,fill:'forwards'}).finished; } catch { return; }
    }
    if (request !== submission) return;
    split.getAnimations().forEach(animation => animation.cancel());
    $('poster').src = preview.src;
    $('poster').alt = description;
    $('social').textContent = caption;
    result.inert = false;
    $('game-status').textContent = gameLabel.split(' · ')[0]+' summary ready.';
    if (animate) split.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'ease-out'});
  });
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
  const photo = frame.querySelector('img');
  const layer = document.createElement('canvas');
  const brush = document.createElement('canvas');
  const ctx = layer.getContext('2d');
  const mask = brush.getContext('2d');
  if (!ctx || !mask) return;
  layer.className = 'fluidPortrait';
  layer.setAttribute('aria-hidden', 'true');
  frame.append(layer);

  let fluid;
  try {
    fluid = createPortraitFluid(Math.max(1,frame.clientWidth),Math.max(1,frame.clientHeight));
    fluid?.canvas.addEventListener('webglcontextlost', () => { fluid = null; });
  } catch { /* Keep the canvas brush available when float render targets are unsupported. */ }
  const n = 192;

  const field = () => new Float32Array(n * n);
  let ink = field(), vx = field(), vy = field();
  let nextInk = field(), nextX = field(), nextY = field();
  let pointer = null, raf = 0, previous = 0, lastStroke = 0;
  let idleTimer = 0, demoStart = 0, demoPoint = null, visible = false;

  let hovered = false, angle = 0, pass = -1, bubbleDistance = 0;
  const bubbles = [];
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
    if (fluid) {
      fluid.inject(to.x/n,to.y/n,dx/n,dy/n);
      lastStroke = performance.now();
      if (!raf) raf = requestAnimationFrame(draw);
      return;
    }
    const ux = dx / length, uy = dy / length;
    const radius = 27 + Math.min(12, length * .52);
    const elapsed = Math.max(6, Math.min(40, performance.now()-lastStroke));
    const lead = Math.min(n*.16, radius*.38 + length/elapsed*34);
    const reach = length + lead;
    const steps = Math.ceil(reach / 4);
    for (let k = 1; k <= steps; k++) {
      const travel = reach*k/steps;
      const x = from.x + ux*travel, y = from.y + uy*travel;
      const tip = Math.max(0,(travel-length)/lead);
      const width = radius*(1-.72*tip);
      for (let j = Math.max(0, Math.floor(y-radius)); j <= Math.min(n-1,y+radius); j++) {
        for (let h = Math.max(0, Math.floor(x-radius)); h <= Math.min(n-1,x+radius); h++) {
          const rx = (h-x)/width, ry = (j-y)/width;
          const weight = Math.max(0,1-rx*rx-ry*ry);
          if (!weight) continue;
          const i = j*n+h;
          const curl = (ux*ry-uy*rx) * weight * 2.8;
          vx[i] = vx[i]*.7 + weight*ux - curl*ry;
          vy[i] = vy[i]*.7 + weight*uy + curl*rx;
          ink[i] = Math.max(ink[i], weight * (1+.15*Math.sin(.33*h+.2*j)));
        }
      }
    }
    bubbleDistance += length;
    if (bubbleDistance > n*.17) {
      bubbleDistance = 0;
      const side = Math.random() < .5 ? -1 : 1;
      bubbles.push({x:to.x-side*uy*radius*.92,y:to.y+side*ux*radius*.92,
        dx:-side*uy*.003,dy:side*ux*.003-.003,r:2+Math.random()*3,born:performance.now()});
    }
    lastStroke = performance.now();
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function draw(now) {
    raf = 0;
    if (demoStart) {
      const elapsed = now-demoStart;
      const currentPass = elapsed >= 1200 ? 1 : 0;
      if (currentPass !== pass) { pass=currentPass; demoPoint=null; }
      const t=Math.min(1,(elapsed-currentPass*1200)/1000);
      const direction=angle+currentPass*1.9;
      const along=(t-.5)*n*1.12, bend=Math.sin(t*Math.PI*2)*n*.085;
      const at={x:n*.5+along*Math.cos(direction)-bend*Math.sin(direction),
                y:n*.47+along*Math.sin(direction)+bend*Math.cos(direction)};
      if (demoPoint) stroke(demoPoint,at);
      demoPoint=at;
      if (elapsed >= 2200) { demoStart=0; demoPoint=null; scheduleDemo(2200); }
    }
    const dt = Math.min(3, Math.max(.2,(now-previous)/16.67));
    previous = now;
    if (fluid) {
      fluid.draw(dt/60);
    } else {
      const fade = Math.pow(.986,dt), drag = Math.pow(.96,dt);
      for (let y=0; y<n; y++) for (let x=0; x<n; x++) {
        const i=y*n+x, sx=x-vx[i]*dt, sy=y-vy[i]*dt;
        nextX[i]=sample(vx,sx,sy)*drag;
        nextY[i]=sample(vy,sx,sy)*drag;
        nextInk[i]=sample(ink,sx,sy)*fade;
      }
      [ink,nextInk]=[nextInk,ink]; [vx,nextX]=[nextX,vx]; [vy,nextY]=[nextY,vy];
      // Interpolate contour crossings in simulation coordinates, then rasterize
      // the continuous outline directly at the display canvas resolution.
      mask.setTransform(brush.width/(n-1),0,0,brush.height/(n-1),0,0);
      mask.clearRect(0,0,n,n);
      mask.beginPath();
      const cutoff=.19;
      for (let y=0;y<n-1;y++) {
        let run=-1;
        for (let x=0;x<n-1;x++) {
          const i=y*n+x, a=ink[i], b=ink[i+1], c=ink[i+n+1], d=ink[i+n];
          if (Math.min(a,b,c,d)>=cutoff) {
            if (run<0) run=x;
            continue;
          }
          if (run>=0) { mask.rect(run,y,x-run,1); run=-1; }
          if (Math.max(a,b,c,d)<cutoff) continue;
          const values=[a,b,c,d], xs=[x,x+1,x+1,x], ys=[y,y,y+1,y+1];
          let started=false;
          function vertex(px,py) {
            if (started) mask.lineTo(px,py);
            else { mask.moveTo(px,py); started=true; }
          }
          for (let k=0;k<4;k++) {
            const j=(k+1)%4;
            if (values[k]>=cutoff) vertex(xs[k],ys[k]);
            if ((values[k]>=cutoff)!==(values[j]>=cutoff)) {
              const t=(cutoff-values[k])/(values[j]-values[k]);
              vertex(xs[k]+t*(xs[j]-xs[k]),ys[k]+t*(ys[j]-ys[k]));
            }
          }
          mask.closePath();
        }
        if (run>=0) mask.rect(run,y,n-1-run,1);
      }
      mask.fill();
      for (let i=bubbles.length-1;i>=0;i--) {
        const b=bubbles[i],age=now-b.born;
        if (age>=1500) { bubbles.splice(i,1); continue; }
        mask.beginPath();
        mask.arc(b.x+b.dx*age,b.y+b.dy*age,b.r*(1-age/1500),0,Math.PI*2);
        mask.fillStyle='black'; mask.fill();
      }
    }
    const w=layer.width,h=layer.height;
    ctx.clearRect(0,0,w,h);
    if (photo.naturalWidth) {
      const scale=Math.max(w/photo.naturalWidth,h/photo.naturalHeight);
      const iw=photo.naturalWidth*scale;
      ctx.drawImage(photo,(w-iw)/2,0,iw,photo.naturalHeight*scale);
      frame.classList.add('brushing');
      ctx.globalCompositeOperation='destination-out';
      ctx.drawImage(fluid?.canvas || brush,0,0,w,h);
      ctx.globalCompositeOperation='source-over';
    }
    if (demoStart || now-lastStroke < 2970) {
      if (!raf) raf=requestAnimationFrame(draw);
    } else {
      frame.classList.remove('brushing');
      ctx.clearRect(0,0,w,h);
    }
  }
  const autoMotion = matchMedia('(prefers-reduced-motion: no-preference)');
  let firstSweep = true;
  let artReady = false;
  const artwork = new Image();
  artwork.onload = () => { artReady=true; scheduleDemo(); };
  artwork.src = new URL('assets/portrait-spike.webp', portfolioScriptURL).href;
  function scheduleDemo(elapsed=0) {
    clearTimeout(idleTimer);
    if (!firstSweep && matchMedia("(pointer:coarse)").matches) return;
    if (visible && artReady && autoMotion.matches && !hovered) idleTimer=setTimeout(()=>{
      firstSweep=false;
      demoStart=performance.now(); demoPoint=null; pass=-1; angle=Math.random()*Math.PI*2;
      if (!raf) raf=requestAnimationFrame(draw);
    },firstSweep ? 0 : 5000+Math.random()*5000-elapsed);
  }
  function reset() {
    clearTimeout(idleTimer); cancelAnimationFrame(raf);
    raf=demoStart=0; demoPoint=pointer=null;
    ink.fill(0); vx.fill(0); vy.fill(0);
    ctx.clearRect(0,0,layer.width,layer.height);
    frame.classList.remove('brushing');
    frame.classList.add('fluidEnabled');
    bubbles.length=0; scheduleDemo();
  }
  new ResizeObserver(()=>{
    if (fluid) {
      fluid.canvas.width = Math.max(1,frame.clientWidth);
      fluid.canvas.height = Math.max(1,frame.clientHeight);
    }
    const dpr=Math.min(devicePixelRatio || 1,2);
    layer.width=Math.max(1,Math.round(frame.clientWidth*dpr));
    layer.height=Math.max(1,Math.round(frame.clientHeight*dpr));
    brush.width=layer.width; brush.height=layer.height;
  }).observe(frame);
  new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; reset(); }).observe(frame);
  motion.addEventListener('change',reset);
  autoMotion.addEventListener('change',reset);
  const touchLayout = matchMedia('(max-width:650px), (hover:none), (pointer:coarse)');
  const destination = frame.getAttribute('href');
  function syncPortraitLink() {
    if (!destination) return;
    if (touchLayout.matches) {
      frame.removeAttribute('href');
      frame.setAttribute('role','link');
      frame.tabIndex = 0;
    } else {
      frame.setAttribute('href',destination);
      frame.removeAttribute('role');
      frame.removeAttribute('tabindex');
    }
  }
  syncPortraitLink();
  touchLayout.addEventListener('change',syncPortraitLink);
  photo.draggable = false;
  let contact = null;
  let ignoreTap = false;
  function stopDemo() {
    hovered=true; clearTimeout(idleTimer); demoStart=0; demoPoint=null;
  }
  function point(event) {
    const box=frame.getBoundingClientRect();
    return {x:(event.clientX-box.left)*n/box.width,y:(event.clientY-box.top)*n/box.height};
  }
  frame.addEventListener('contextmenu',event=>{ if(touchLayout.matches) event.preventDefault(); });
  frame.addEventListener('pointerdown',event=>{
    ignoreTap=false;
    if (event.pointerType==='mouse' || !event.isPrimary) return;
    stopDemo();
    contact={id:event.pointerId,x:event.clientX,y:event.clientY,time:performance.now(),drag:false};
    pointer=point(event);
    frame.setPointerCapture(event.pointerId);
  });
  frame.addEventListener('pointermove',event=>{
    if (event.pointerType==='mouse') {
      if (!motion.matches) return;
      stopDemo();
    } else {
      if (!contact || contact.id!==event.pointerId) return;
      if (Math.hypot(event.clientX-contact.x,event.clientY-contact.y)<4 && !contact.drag) return;
      contact.drag=true;
    }
    const at=point(event);
    if (pointer) stroke(pointer,at);
    pointer=at;
  });
  function release(event) {
    if (!contact || event.pointerId!==contact.id) return;
    ignoreTap=contact.drag || performance.now()-contact.time>350 || event.type==='pointercancel';
    pointer=contact=null;
  }
  frame.addEventListener('pointerup',release);
  frame.addEventListener('pointercancel',release);
  frame.addEventListener('pointerleave',()=>{ if(!contact) pointer=null; });
  frame.addEventListener('click',event=>{
    if(ignoreTap) { event.preventDefault(); ignoreTap=false; return; }
    if(destination && touchLayout.matches) location.assign(destination);
  });
  frame.addEventListener('keydown',event=>{
    if(destination && touchLayout.matches && event.key==='Enter') location.assign(destination);
  });
}

const chapters = [...document.querySelectorAll('.chapter')];
const railLinks = [...document.querySelectorAll('.chapterRail a')];
const allowChapters = matchMedia('(min-width: 950px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)');
const phoneMotion = matchMedia('(max-width:949px) and (prefers-reduced-motion:no-preference)');
const clampUnit = value => Math.max(0, Math.min(1, value));
function smoothPhase(value) {
  const t = clampUnit(value);
  return t * t * (3 - 2 * t);
}

function installFlipHint(deck,card,bringForward) {
  const enabled = matchMedia('(prefers-reduced-motion:no-preference)');
  const turner = card.querySelector('.turner');
  let visible = false;
  let timer;
  let preview;
  const delays = [3,5,8,13,21,34,55];
  let delayIndex = 0;
  let dismissed = false;
  function stop() {
    clearTimeout(timer);
    preview?.cancel();
    preview = null;
  }
  function schedule() {
    stop();
    if (dismissed || !visible || !enabled.matches || document.hidden || deck.querySelector('[aria-pressed="true"]')) return;
    timer = setTimeout(() => {
      if (getComputedStyle(card).visibility === 'hidden') { schedule(); return; }
      delayIndex = Math.min(delayIndex + 1, delays.length - 1);
      bringForward(card);
      const flipMs = 360;
      const holdMs = 450;
      const duration = 2 * flipMs + holdMs;
      preview = turner.animate([
        {transform:'rotateY(0deg)',easing:'ease-in-out'},{transform:'rotateY(180deg)',offset:flipMs/duration},
        {transform:'rotateY(180deg)',offset:(flipMs+holdMs)/duration,easing:'ease-in-out'},{transform:'rotateY(0deg)'}
      ],{duration});
      preview.onfinish = schedule;
    },delays[delayIndex] * 1000);
  }
  new IntersectionObserver(([entry])=>{
    const nextVisible = entry.intersectionRatio >= .65;
    if (nextVisible === visible) return;
    visible = nextVisible;
    schedule();
  },{threshold:[0,.65]}).observe(card);
  deck.addEventListener('click', () => { dismissed = true; stop(); }, {once:true});
  deck.addEventListener('pointerdown',stop);
  deck.addEventListener('pointerup',schedule);
  deck.addEventListener('pointercancel',schedule);
  new MutationObserver(schedule).observe(deck,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  document.addEventListener('visibilitychange',schedule);
  enabled.addEventListener('change',schedule);
}

function drawPhoneChapter(chapter, top) {
  const art = chapter.querySelector('.chapterArt');
  const figures = [...art.querySelectorAll('.productStack > figure')];
  const cards = figures.length ? figures : [art];
  const side = chapter.matches(':nth-of-type(even)') ? 1 : -1;
  const stride = chapter.phoneStride;
  // Only the untransformed article controls playback, including on reverse scroll.
  const phase = (chapter.phoneStart - top) / stride;
  const distance = chapter.querySelector('.chapterStage').clientWidth + 24;
  const founder = chapter.id === 'founder';
  const artWidth = art.clientWidth;
  const cardWidth = cards[0].offsetWidth;
  const gap = Math.min(14, artWidth * .035);
  const lane = founder ? cards[0].offsetHeight * 1.10 + gap + 12 : Math.min(190, chapter.phoneHeight * .24);
  const heading = chapter.querySelector('.jobTop h3');
  const role = chapter.querySelector('.roleName');
  const centers = [heading,role].map(label => (chapter.clientWidth - label.offsetWidth) / 2);
  const results = [...chapter.querySelectorAll('.resultCard')];
  const resultTops = results.map(card => card.getBoundingClientRect().top);
  cards.forEach((card, index) => {
    const enter = smoothPhase((phase - index) / .36);
    const park = smoothPhase((phase - index - .58) / .42);
    const slot = cards.length === 1 ? 0 : index - 1;
    const spread = founder ? Math.min(cardWidth * .64, (artWidth - cardWidth) / 2) : Math.min(artWidth * .24, 95);
    const x = side * distance * (1 - enter) + slot * spread * park;
    card.style.setProperty('--card-x', x + 'px');
    const parkedY = founder ? (slot === 0 ? -cardWidth * .04 : 0) : Math.abs(slot) * 12;
    card.style.setProperty('--card-y', ((1 - park) * lane + parkedY * park) + 'px');
    card.style.setProperty('--card-angle', (slot * park * 6) + 'deg');
    card.style.visibility = phase <= index ? 'hidden' : '';

  });
  const start = cards.length - (founder ? .18 : .48);
  const arrive = smoothPhase((phase - start) / .45);
  const settle = smoothPhase((phase - start - .55) / .48);
  [heading,role].forEach((label,index) => {
    label.style.setProperty('--label-x', (-side * distance * (1-arrive) + centers[index] * (1-settle)) + 'px');
  });
  chapter.querySelector('.date').style.setProperty('--label-x', -side * distance * (1-settle) + 'px');
  results.forEach((card,index) => {
    const visible = (chapter.phoneHeight - resultTops[index]) / Math.min(170,chapter.phoneHeight * .25);
    const enter = smoothPhase(Math.min(visible,(phase - start - .92 - index * .28) / .55));
    card.style.setProperty('--result-x', -side * distance * (1-enter) + 'px');
  });
}
function configureChapters() {
  for (const chapter of chapters) {
    if (phoneMotion.matches) {
      // CSS small viewport units stay stable while Safari retracts its toolbars.
      chapter.phoneHeight = parseFloat(getComputedStyle(chapter, '::before').height) || document.documentElement.clientHeight;
      const count = chapter.querySelectorAll('.productStack > figure').length || 1;
      chapter.phoneStride = Math.max(205, Math.min(chapter.phoneHeight * .38, 330));
      // Reserve the arrival lane beneath the parked deck. Start the first slide
      // when that lane, rather than just the section border, is visible.
      chapter.phoneStart = chapter.phoneHeight - Math.min(190, chapter.phoneHeight * .24) - 70;
      const travel = chapter.phoneStride * (count + .65);
      chapter.style.setProperty('--runway', Math.max(0,travel - chapter.phoneStart + 74) + 'px');
    } else {
      chapter.style.removeProperty('--runway');
      chapter.querySelectorAll('.productStack > figure,.chapterArt').forEach(el => el.style.removeProperty('visibility'));
    }
    const content = chapter.querySelector('.chapterCopy');
    chapter.classList.toggle('animatedChapter', allowChapters.matches && content.offsetHeight < innerHeight - 180);
  }
}
let lastScroll = scrollY;
let pendingFrame = false;
function drawCareer() {
  pendingFrame = false;
  const y = Math.max(0,scrollY);
  const compact = document.body.classList.contains('compactNav');
  // Measure reversals from the last turning point, ignoring trackpad chatter.
  lastScroll = compact ? Math.max(lastScroll,y) : Math.min(lastScroll,y);
  if (compact ? y < 50 || y < lastScroll-8 : y > 60 && y > lastScroll+8) {
    document.body.classList.toggle('compactNav',!compact);
    lastScroll = y;
  }
  if (!chapters.length) return;
  let active = '';
  for (const chapter of chapters) {
    const box = chapter.getBoundingClientRect();
    if (phoneMotion.matches && box.top <= innerHeight && box.bottom >= 0) drawPhoneChapter(chapter, box.top);
    if (box.top < innerHeight * .55) active = chapter.id;
    if (!chapter.classList.contains('animatedChapter') || box.bottom < 0 || box.top > innerHeight) continue;
    const progress = Math.max(0, Math.min(1, (84 - box.top) / (innerHeight * .85)));
    const stack = chapter.classList.contains('deckChapter');
    const travel = stack ? Math.max(0, (progress - .45) / .55) : progress;
    if (stack) {
      chapter.style.setProperty('--gather', Math.min(1, progress / .52));
      chapter.classList.toggle('deckReady', progress >= .52);
    }
    const art = chapter.querySelector('.chapterArt');
    const offset = (box.width - art.offsetWidth) / 2 * (art.offsetLeft > box.width / 2 ? -1 : 1);
    chapter.style.setProperty('--shift', offset * (1 - travel) + 'px');
    chapter.style.setProperty('--scale', 1.14 - .14 * progress);
    chapter.style.setProperty('--show', Math.min(1, Math.max(0, (travel - .12) / .88)));
    chapter.style.setProperty('--rise', 24 * (1 - progress) + 'px');
  }
  const skills = document.getElementById('skills').getBoundingClientRect();
  if (skills.top < innerHeight * .65) active = 'skills';
  document.body.classList.toggle('inChapters', skills.bottom > 60);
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
addEventListener('pageshow', layoutCareer);
document.fonts.ready.then(layoutCareer);
allowChapters.addEventListener('change', layoutCareer);
phoneMotion.addEventListener('change', layoutCareer);
layoutCareer();
for (const metric of document.querySelectorAll('.metric')) {
  const reveal = open => metric.setAttribute('aria-expanded',String(open));
  const hover = matchMedia('(min-width:651px) and (hover:hover) and (pointer:fine)');
  metric.addEventListener('pointerenter',e=>{ if (hover.matches && e.pointerType==='mouse') reveal(true); });
  metric.addEventListener('pointerleave',e=>{ if (hover.matches && e.pointerType==='mouse') reveal(false); });
  metric.addEventListener('click',e=>{
    if (!hover.matches || e.detail===0 || e.pointerType!=='mouse') reveal(metric.getAttribute('aria-expanded')!=='true');
  });
  metric.addEventListener('blur', () => reveal(false));
  metric.addEventListener('keydown', e => { if (e.key === 'Escape') reveal(false); });
}

// Catch a fast touch scroll once at each chapter entrance. A new gesture
// immediately takes control, including while the entrance is playing.
if (chapters.length) {
  let tracking = false;
  let previousY = 0;
  let previousTime = 0;
  let entranceFrame = 0;

  function releaseEntrance() {
    tracking = false;
    cancelAnimationFrame(entranceFrame);
    entranceFrame = 0;
  }

  addEventListener('touchstart', event => {
    releaseEntrance();
    tracking = phoneMotion.matches && event.touches.length === 1;
    previousY = scrollY;
    previousTime = performance.now();
  }, {passive:true});
  addEventListener('touchcancel', releaseEntrance, {passive:true});
  addEventListener('keydown', releaseEntrance);
  addEventListener('wheel', releaseEntrance, {passive:true});
  addEventListener('click', releaseEntrance);
  phoneMotion.addEventListener('change', releaseEntrance);

  addEventListener('scroll', () => {
    if (!tracking || !phoneMotion.matches || entranceFrame) return;
    const now = performance.now();
    const y = scrollY;
    const delta = y - previousY;
    const from = previousY;
    const elapsed = Math.max(8, now - previousTime);
    previousY = y;
    previousTime = now;
    if (Math.abs(delta) / elapsed < .85) return;

    const forward = delta > 0;
    for (const chapter of forward ? chapters : [...chapters].reverse()) {
      const start = y + chapter.getBoundingClientRect().top - chapter.phoneStart;
      const count = chapter.querySelectorAll('.productStack > figure').length || 1;
      const entry = forward ? start : start + chapter.phoneStride * (count + .65);
      if (forward ? from >= entry || y < entry : from <= entry || y > entry) continue;

      const distance = chapter.phoneStride * .42 * Math.sign(delta);
      tracking = false;
      window.scrollTo({top:entry, behavior:'instant'});
      function advance(time) {
        const progress = Math.min(1, Math.max(0, (time - now) / 440));
        const eased = 1 - (1 - progress) ** 2;
        window.scrollTo({top:entry + distance * eased, behavior:'instant'});
        entranceFrame = progress < 1 ? requestAnimationFrame(advance) : 0;
      }
      entranceFrame = requestAnimationFrame(advance);
      break;
    }
  }, {passive:true});
}

// Momentarily catch an incoming wheel gesture at the sticky stage, then
// let the browser handle the rest of that chapter at native scroll speed.
if (chapters.length) {
  let pauseUntil = 0;
  let direction = 0;
  addEventListener('wheel', event => {
    if (!allowChapters.matches || !event.cancelable || event.ctrlKey || event.shiftKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
    const sign = Math.sign(delta);
    const now = performance.now();
    if (sign === direction && now < pauseUntil) { event.preventDefault(); return; }
    pauseUntil = 0;
    direction = sign;
    for (const chapter of sign > 0 ? chapters : [...chapters].reverse()) {
      const box = chapter.getBoundingClientRect();
      const distance = sign > 0 ? box.top - 84 : box.bottom - innerHeight;
      if (sign * distance <= 1 || Math.abs(distance) > Math.abs(delta)) continue;
      event.preventDefault();
      window.scrollBy({top:distance, behavior:'instant'});
      pauseUntil = now + 160;
      break;
    }
  }, {passive:false});
}

for (const button of document.querySelectorAll('.employerFlip')) {
  button.addEventListener('click', () => {
    const flipped = button.getAttribute('aria-pressed') !== 'true';
    button.style.setProperty('--turn', flipped ? '180deg' : '0deg');
    button.setAttribute('aria-pressed', String(flipped));
    button.querySelector('.projectBack').setAttribute('aria-hidden', String(!flipped));
  });
}

for (const deck of document.querySelectorAll('.productStack')) {
  const chapter = deck.closest('.chapter');
  const cards = [...deck.querySelectorAll('figure')];
  const middle = cards[1];
  const order = [cards[0], cards[2], middle];
  const rankCards = () => order.forEach((card,index) => { card.style.zIndex = String(index + 1); });
  rankCards();
  const previewCard=cards.find(card=>card.hasAttribute('data-flip-preview'));
  if (previewCard) installFlipHint(deck,previewCard,selectCard);
  const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)');
  for (const card of cards) {
    const button = card.querySelector('button');
    let angle = 0;
    button.addEventListener('click', () => {
      selectCard(card);
      angle += 180;
      const flipped = Math.abs(angle % 360) === 180;
      button.style.setProperty('--turn', angle + 'deg');
      button.setAttribute('aria-pressed', String(flipped));
      button.querySelector('.projectBack').setAttribute('aria-hidden', String(!flipped));
    });
  }
  function selectCard(card) {
    if (order.at(-1) === card) return;
    order.splice(order.indexOf(card), 1);
    order.push(card);
    rankCards();
    if (reducedMotion.matches) return;

    // Move the whole card while its inner turner handles the flip.
    const side = cards.indexOf(card) - 1;
    card.getAnimations().forEach(animation => animation.cancel());
    card.animate([
      {translate:'0% 0%', scale:1},
      {translate:(side * 14) + '% -10%', scale:1.05, offset:.42},
      {translate:'0% 0%', scale:1}
    ], {duration:640, easing:'cubic-bezier(.3,.04,.2,1)'});
  }
}

function installSkillGallery(gallery) {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const cues = {
    route: '<i></i><i></i><i>✓</i>',
    database: '<i>3</i><i>1</i><i>2</i>',
    'clipboard-check': '<i></i><i></i><i></i>',
    'briefcase-business': '<i></i>'
  };
  const demos = {
    intercept: '<span>Was this helpful?</span><div><button type="button">Yes</button> <button type="button">No</button></div><output aria-live="polite"></output>',
    'clipboard-check': '<span>Can a player rate before vouching?</span><button type="button">Run test</button><output aria-live="polite"></output>',
    'briefcase-business': '<label>Sample feature adoption <input type="range" min="0" max="3" value="1"></label><output></output>'
  };
  const tiles = new Map();
  const phone = matchMedia('(max-width:650px)');
  const panel = document.createElement('div');
  panel.className = 'phoneSkillDetail';
  panel.id = 'phone-skill-detail';
  let active;
  const close = tile => {
    if (panel.isConnected) {
      if (tile.demo) tile.wrap.append(tile.demo);
      panel.remove();
      tile.button.removeAttribute('aria-controls');
    }
    clearTimeout(tile.timer);
    tile.wrap.classList.remove('engaged');
    tile.button.setAttribute('aria-expanded','false');
    if (tile.demo) tile.demo.inert = true;
    for (const other of tiles.values()) other.wrap.classList.remove('linked');
    gallery.querySelectorAll('.connection').forEach(line => line.classList.remove('visible'));
    document.querySelectorAll('.chapterRail .trace').forEach(link => link.classList.remove('trace'));
    if (active === tile) active = null;
    if (tile.connection) gallery.dispatchEvent(new Event('skillconnectionend'));
  };
  function open(tile) {
    if (active === tile) return;
    if (active) close(active);
    active = tile;
    tile.wrap.classList.add('engaged');
    const founder = ['flutter','dart','firebase','clipboard-check','openai','claude','map','audio-lines','flask-conical'];
    const account = ['intercept','briefcase-business','trending-up','life-buoy'];
    const chapter = founder.includes(tile.key) ? 'founder' : account.includes(tile.key) || tile.key === 'route' ? 'qualtrics' : null;
    if (chapter) document.querySelector('.chapterRail a[href="#'+chapter+'"]')?.classList.add('trace');
    if (phone.matches) {
      const siblings = [...tile.wrap.parentElement.querySelectorAll('.skillUnit')];
      const rowEnd = siblings[Math.min(siblings.length-1, siblings.indexOf(tile.wrap) | 1)];
      panel.replaceChildren();
      const detail = document.createElement('p');
      detail.textContent = tile.button.querySelector('.metricBack').firstChild.textContent;
      panel.append(detail);
      if (tile.demo) { panel.append(tile.demo); tile.demo.inert = false; }
      for (const target of tile.connection?.targets || []) {
        const link = document.createElement('button');
        link.type = 'button';
        link.textContent = target.button.querySelector('strong').textContent;
        link.onclick = () => { open(target); target.button.focus(); };
        panel.append(link);
      }
      rowEnd.after(panel);
      tile.button.setAttribute('aria-controls',panel.id);
      tile.button.setAttribute('aria-expanded','true');
      return;
    }
    if (tile.connection) {
      tile.connection.svg.classList.add('visible');
      gallery.dispatchEvent(new CustomEvent('skillconnectionstart', {
        detail: [tile, ...tile.connection.targets].map(item => item.wrap.closest('.skillGroup'))
      }));
      tile.connection.play();
      tile.connection.targets.forEach(target => target.wrap.classList.add('linked'));
    }
    tile.timer = setTimeout(() => {
      tile.button.setAttribute('aria-expanded','true');
      if (tile.demo) tile.demo.inert = false;
    }, motion.matches ? 340 : 0);
  }
  for (const button of gallery.querySelectorAll('.skillTile')) {
    const note = button.querySelector('.metricBack');
    const key = note.id.slice('skill-note-'.length);
    const wrap = document.createElement('div');
    wrap.className = 'skillUnit';
    wrap.dataset.skill = key;
    button.before(wrap);
    wrap.append(button);
    const tile = {key,wrap,button};
    tiles.set(key,tile);
    if (cues[key]) button.querySelector('.skillMarks').insertAdjacentHTML('beforeend','<span aria-hidden="true" class="skillCue">'+cues[key]+'</span>');
    if (key === 'flutter') {
      const icon = button.querySelector('.skillIcon');
      const twin = icon.cloneNode(true);
      icon.classList.add('flutterTop');
      twin.classList.add('flutterBottom');
      icon.after(twin);
    }
    if (demos[key]) {
      const demo = document.createElement('div');
      demo.className = 'skillDemo';
      demo.innerHTML = '<div class="demoInner">'+demos[key]+'</div>';
      wrap.append(demo);
      tile.demo = demo;
      demo.inert = true;
      const output = demo.querySelector('output');
      if (key === 'briefcase-business') {
        const stages = ['Baseline pending', 'New customer · Just purchased Qualtrics and starting to use its features.', 'Developing adoption · Has used Qualtrics for a while and is using more of the features relevant to its program.', 'Full adoption · Uses Qualtrics to its fullest extent for the goals of its program.'];
        const slider = demo.querySelector('input');
        const showStage = () => {
          output.textContent = slider.value+' · '+stages[slider.value];
          slider.setAttribute('aria-valuetext', output.textContent);
        };
        slider.addEventListener('input', showStage);
        showStage();
      };
      if (key === 'intercept') demo.onclick = e => {
        if (!e.target.matches('button')) return;
        output.textContent = 'Sample response: '+e.target.textContent+' · 1 of 1. I built 10+ intercept projects with 10M+ impressions.';
        output.classList.add('voted');
      };
      if (key === 'clipboard-check') demo.onclick = e => {
        if (!e.target.matches('button')) return;
        const canRate = player => player.hasVouched;
        output.textContent = 'Checking a sample player…';
        clearTimeout(tile.testTimer);
        tile.testTimer = setTimeout(() => { output.textContent = canRate({hasVouched:false}) ? 'Failed · Rating allowed.' : 'Passed · Rating blocked until the player vouches.'; },320);
      };
    }
    wrap.addEventListener('pointerenter', e => { if (!phone.matches && e.pointerType === 'mouse') open(tile); });
    wrap.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && active === tile && !wrap.matches(':focus-within')) close(tile); });
    wrap.addEventListener('focusin', () => { if (!phone.matches) open(tile); });
    wrap.addEventListener('focusout', e => { if (!phone.matches && !wrap.contains(e.relatedTarget) && active === tile) close(tile); });
    button.addEventListener('click', () => phone.matches && active === tile ? close(tile) : open(tile));
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape') { button.focus(); close(tile); } });
  }
  for (const [key,others,label] of [
    ['flutter',['dart','firebase'],'Used together in VolleyRank'],
    ['route',['javascript'],'APIs and scripts at Qualtrics']
  ]) {
    const tile = tiles.get(key);
    const targets = others.map(id => tiles.get(id));
    tile.button.querySelector('.metricBack').insertAdjacentHTML('beforeend','<small class="connectionCaption">'+label+'</small>');
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','connection');
    svg.setAttribute('aria-hidden','true');
    gallery.append(svg);
    const ns = svg.namespaceURI;
    const legs = targets.map(() => {
      const path = document.createElementNS(ns,'path');
      const tip = document.createElementNS(ns,'path');
      path.setAttribute('class','arrowTrail');
      tip.setAttribute('class','arrowTip');
      tip.setAttribute('d','M0 0 Q-4 -1.8 -12 -6 Q-13 -6.4 -12.5 -5 L-9 0 L-12.5 5 Q-13 6.4 -12 6 Q-4 1.8 0 0 Z');
      svg.append(path,tip);
      return {path,tip};
    });
    let frame = 0;
    let started = 0;
    function layout() {
      const area = svg.getBoundingClientRect();
      const point = item => {
        const box = item.button.querySelector('.skillIcon').getBoundingClientRect();
        return {x:box.left-area.left+box.width/2,y:box.top-area.top-5};
      };
      let from = point(tile);
      let start = 0;
      for (const [i,leg] of legs.entries()) {
        const to = point(targets[i]);
        const sameRow = Math.abs(targets[i].wrap.getBoundingClientRect().top - (i ? targets[i-1] : tile).wrap.getBoundingClientRect().top) < 3;
        const rowTop = item => item.wrap.getBoundingClientRect().top-area.top;
        const entry = rowTop(targets[i])-3;
        const exit = rowTop(i ? targets[i-1] : tile)-3;
        let d;
        if (sameRow) {
          const dx = to.x-from.x;
          d = `M ${from.x} ${from.y} C ${from.x} ${entry-3} ${from.x+dx*.25} ${entry+5} ${from.x+dx*.5} ${entry+2} S ${to.x} ${entry-8} ${to.x} ${to.y}`;
        } else {
          // Cross rows down the gallery's outer padding, then enter above the target row.
          const gutter = Math.max(8,tile.wrap.closest('.skillList').getBoundingClientRect().left-area.left-13);
          const sign = Math.sign(entry-exit);
          d = `M ${from.x} ${from.y} Q ${from.x} ${exit} ${from.x-10} ${exit}
            H ${gutter+10} Q ${gutter} ${exit} ${gutter} ${exit+10*sign}
            V ${entry-10*sign} Q ${gutter} ${entry} ${gutter+10} ${entry}
            C ${gutter+35} ${entry-3} ${to.x-34} ${entry+5} ${to.x-12} ${entry}
            Q ${to.x} ${entry-2} ${to.x} ${to.y}`;
        }
        leg.path.setAttribute('d',d);
        leg.length = leg.path.getTotalLength();
        leg.start = start;
        leg.duration = Math.min(1450,Math.max(630,leg.length*2.1));
        leg.path.style.strokeDasharray = leg.length;
        if (i + 1 < targets.length) {
          const next = point(targets[i+1]);
          const nextRow = Math.abs(rowTop(targets[i+1])-rowTop(targets[i])) >= 3;
          const aim = nextRow ? {x:tile.wrap.closest('.skillList').getBoundingClientRect().left-area.left-13,y:entry} : next;
          let best = Infinity;
          // Sample in animation time so the branch starts exactly as the trunk arrives.
          for (let step=3; step<=14; step++) {
            const t = step/20;
            const distance = leg.length*t*t*(3-2*t);
            const candidate = leg.path.getPointAtLength(distance);
            const ahead = leg.path.getPointAtLength(distance+2);
            const dx = aim.x-candidate.x, dy = aim.y-candidate.y;
            const tx = ahead.x-candidate.x, ty = ahead.y-candidate.y;
            const gap = Math.hypot(dx,dy);
            const alignment = (tx*dx+ty*dy)/Math.max(.001,Math.hypot(tx,ty)*gap);
            const cost = gap + 45*(1-alignment);
            if (cost < best) {
              best = cost;
              from = candidate;
              start = leg.start+t*leg.duration;
            }
          }
        }
      }
    }
    function paint(now) {
      const elapsed = motion.matches ? now-started : Infinity;
      legs.forEach(({path,tip,length,start,duration}) => {
        const t = Math.max(0,Math.min(1,(elapsed-start)/duration));
        const distance = length*t*t*(3-2*t);
        path.style.strokeDashoffset = length-distance;
        tip.style.opacity = t>0 ? 1 : 0;
        const end = path.getPointAtLength(distance);
        const prev = path.getPointAtLength(Math.max(0,distance-1));
        const angle = Math.atan2(end.y-prev.y,end.x-prev.x)*180/Math.PI;
        tip.setAttribute('transform','translate('+end.x+' '+end.y+') rotate('+angle+')');
      });
      if (active === tile && legs.some(leg => elapsed < leg.start + leg.duration)) frame = requestAnimationFrame(paint);
    }
    function play() {
      cancelAnimationFrame(frame);
      started = performance.now();
      layout();
      paint(started);
    }
    tile.connection = {svg,targets,play};
    new ResizeObserver(() => {
      if (active !== tile || phone.matches) return;
      cancelAnimationFrame(frame);
      layout();
      paint(performance.now());
    }).observe(gallery);
  }
  document.addEventListener('pointerdown',e => { if (active && !active.wrap.contains(e.target) && !panel.contains(e.target)) close(active); });
  phone.addEventListener('change', () => { if (active) close(active); });

}
const skillGallery = document.querySelector('.skillGallery');
if (skillGallery) installSkillGallery(skillGallery);

const backToTop = document.querySelector('.foot a[href="#main"]');
if (backToTop) {
  const label = document.createElement('span');
  label.className = 'topLinkLabel';
  backToTop.firstChild.replaceWith(label);
  const compact = matchMedia('(max-width:650px)');
  const setLabel = () => { label.textContent = compact.matches ? 'Top' : 'Back to top'; };
  setLabel();
  compact.addEventListener('change', setLabel);
  backToTop.setAttribute('aria-label','Back to top');
  const syncTopLink = () => backToTop.toggleAttribute('inert', window.scrollY <= 1);
  syncTopLink();
  addEventListener('scroll', syncTopLink, {passive:true});
  addEventListener('pageshow', syncTopLink);
  backToTop.addEventListener('click', event => {
    event.preventDefault();
    window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
}

function installScrollMenu() {
  const bar = document.querySelector('.header .nav');
  const intro = document.querySelector('.careerLead,.pageHead,.aboutLead,.caseHead');
  if (!bar || !intro) return;
  const links = bar.querySelector('nav');
  const group = links.closest('.menuGroup');
  const toggle = group.querySelector('.menuToggle');
  let folded = false;
  function display(open) {
    group.classList.toggle('menuOpen',open);
    links.inert = folded && !open;
    toggle.setAttribute('aria-expanded',String(open));
  }
  let ready = false;
  let gathering;
  const ease = 'cubic-bezier(.37,.03,.22,1)';
  let scrollAnchor = Math.max(0,scrollY);
  function sync() {
    const mobile = mobileLayout.matches;
    const y = Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight - innerHeight));
    const delta = y - scrollAnchor;
    if (!mobile || y < 50 || group.classList.contains('menuOpen')) {
      bar.classList.remove('menuAway');
      scrollAnchor = y;
    } else if (Math.abs(delta) >= 10) {
      bar.classList.toggle('menuAway',delta > 0);
      scrollAnchor = y;
    }
    const pastIntro = intro.getBoundingClientRect().bottom <= 64;
    bar.classList.toggle('brandRetracted', mobile ? scrollY > 1 : pastIntro);
    const next = mobile || pastIntro;
    if (next === folded) return;
    gathering?.remove();
    gathering = null;
    const animate = ready && matchMedia('(min-width:651px) and (prefers-reduced-motion:no-preference)').matches;
    const items = [...links.children];
    const before = items.map(item => item.getBoundingClientRect());
    if (animate && next) {
      gathering = links.cloneNode(true);
      gathering.removeAttribute('id');
      gathering.className = 'gatheringLinks';
      gathering.inert = true;
      gathering.setAttribute('aria-hidden','true');
      bar.append(gathering);
    }
    folded = next;
    bar.classList.toggle('navFolded',folded);
    display(folded && links.contains(document.activeElement));
    if (animate) {
      const layer = gathering;
      if (folded) group.animate([
        {opacity:0}, {opacity:0, offset:.32}, {opacity:1}
      ], {duration:640, easing:'ease-in-out'});
      items.forEach((item,i) => {
        const after = item.getBoundingClientRect();
        const row = folded ? after : before[i];
        const pill = folded ? before[i] : after;
        const moving = folded ? layer.children[i] : item;
        if (folded) Object.assign(moving.style,{position:'fixed',left:pill.left+'px',top:pill.top+'px',width:pill.width+'px',height:pill.height+'px'});
        const dx = row.right-21-(pill.left+pill.width/2);
        const dy = row.top+row.height/2-(pill.top+pill.height/2);
        const end = {transform:`translate(${dx}px,${dy}px) scale(.18,.28)`,opacity:0};
        const full = {transform:'none',opacity:1};
        const glide = {transform:`translate(${dx*.54}px,${dy*.38}px) scale(.79,.85)`,opacity:.88};
        const move = moving.animate(folded ? [full,glide,end] : [end,glide,full],{
          duration:610,delay:i*28,easing:ease,fill:'both'
        });
        move.onfinish = () => {
          if (folded && i===items.length-1) layer.remove();
          if (!folded) move.cancel();
        };
      });
    }
  }
  toggle.addEventListener('click',() => display(!group.classList.contains('menuOpen')));
  group.addEventListener('pointerenter',e => { if (folded && !mobileLayout.matches && e.pointerType === 'mouse') display(true); });
  group.addEventListener('pointerleave',e => { if (e.pointerType === 'mouse' && !mobileLayout.matches && !links.contains(document.activeElement)) display(false); });
  group.addEventListener('focusout',e => { if (e.relatedTarget && !group.contains(e.relatedTarget)) display(false); });
  group.addEventListener('keydown',e => { if (folded && e.key === 'Escape') { toggle.focus(); display(false); } });
  document.addEventListener('pointerdown',e => { if (folded && !group.contains(e.target)) display(false); });
  addEventListener('scroll',sync,{passive:true});
  addEventListener('resize',sync);
  addEventListener('pageshow',sync);
  sync();
  ready = true;
}
installScrollMenu();

let stopSkillScene;
if (skillGallery && 'IntersectionObserver' in window) installInlineScenes(skillGallery);

function installInlineScenes(gallery) {
  const eligible = new Set();
  const seen = new Set();
  let current = null;
  function start(group) {
    stopSkillScene?.();
    if (motion.matches) return;
    seen.add(group);
    current = group;
    playSkillScene(group, () => {
      current = null;
      requestAnimationFrame(next);
    });
  }
  function next() {
    if (current || motion.matches) return;
    const group = [...eligible].find(g => !seen.has(g) && !connectedGroups.has(g));
    if (group) start(group);
  }
  const connectedGroups = new Set();
  gallery.addEventListener('skillconnectionstart', event => {
    event.detail.forEach(group => connectedGroups.add(group));
    if (connectedGroups.has(current)) stopSkillScene?.();
  });
  gallery.addEventListener('skillconnectionend', () => {
    connectedGroups.clear();
    requestAnimationFrame(next);
  });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const group = entry.target.closest('.skillGroup');
      if (entry.intersectionRatio >= .7) eligible.add(group);
      else eligible.delete(group);
      if (current === group && !entry.isIntersecting) stopSkillScene?.();
    }
    next();
  }, {threshold:[0,.7]});
  for (const group of gallery.querySelectorAll('[data-scene]')) {
    const heading = group.querySelector('h3');
    const header = document.createElement('div');
    header.className = 'sceneHeader';
    heading.before(header);
    const replay = document.createElement('button');
    replay.type = 'button';
    replay.className = 'sceneReplay';
    replay.textContent = '↻ Replay';
    replay.setAttribute('aria-label','Replay '+heading.textContent+' animation');
    header.append(heading,replay);
    replay.onclick = () => start(group);
    group.addEventListener('click',event => {
      if (current !== group || replay.contains(event.target)) return;
      event.stopPropagation();
      stopSkillScene?.();
    },true);
    const marker=document.createElement('span');
    marker.className='sceneTrigger';
    marker.setAttribute('aria-hidden','true');
    group.querySelector('.skillList').append(marker);
    observer.observe(marker);
  }
}

function playSkillScene(group, onFinish) {
  if (motion.matches) return;
  const animations = [];
  const pace = group.dataset.scene === 'recovery' ? 2.5 : 3.3;

  const list = group.querySelector('.skillList');
  const scene = document.createElement('div');
  scene.className = 'skillScene scene-' + group.dataset.scene;
  scene.setAttribute('aria-hidden','true');
  list.append(scene);
  const animate = (el,frames,duration,delay=0) => {
    const animation = el.animate(frames,{
      duration: duration * pace, delay: delay * pace,
      easing: frames.length > 2 ? 'linear' : 'ease-in-out', fill:'both'
    });
    animations.push(animation);
    return animation;
  };
  const pulse = (key,delay) => {
    const marks = list.querySelector('[data-skill="'+key+'"] .skillMarks');
    if (marks) animate(marks,[{scale:'.9'},{scale:'1.15',offset:.6},{scale:'1'}],390,delay);
  };
  let duration = 2750;
  if (group.dataset.scene === 'recovery') {
    duration = 4300;
    scene.innerHTML = '<div class="accountFan"><div class="accountFile spare"></div><div class="accountFile spare"></div><div class="accountFile activeFile"><div class="planSheet"><b>Recovery plan</b><span>Identify adoption gaps</span><span>Agree on next steps</span></div><div class="folderCover"></div><div class="healthTab"><b>At risk</b><b>Back on track</b></div></div></div>';
    const active = scene.querySelector('.activeFile');
    const start = active.getBoundingClientRect();
    const target = list.querySelector('[data-skill="briefcase-business"] .skillIcon').getBoundingClientRect();
    const dx = target.left + target.width/2 - start.left - start.width/2;
    const dy = target.top + target.height/2 - start.top - start.height/2;
    scene.querySelectorAll('.spare').forEach((folder,i) => {
      const side = i ? 1 : -1;
      const fan = 'translate('+side*36+'%,5%) rotate('+side*13+'deg)';
      animate(folder,[{opacity:0,transform:'translateY(40%) scale(.85)'},{opacity:1,transform:fan,offset:.32},{opacity:1,transform:fan,offset:.7},{opacity:0,transform:'scale(.87)'}],1900,i*90);
    });
    animate(active,[{opacity:0,transform:'translateY(25%) scale(.86)'},{opacity:1,transform:'none',offset:.16},{opacity:1,transform:'none',offset:.81},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(.12)'}],4000);
    animate(scene.querySelector('.folderCover'),[{transform:'rotateX(0)'},{transform:'rotateX(-64deg)',offset:.35},{transform:'rotateX(-64deg)',offset:.8},{transform:'rotateX(0)'}],2200,780);
    animate(scene.querySelector('.planSheet'),[{opacity:0,transform:'translateY(14%) scaleY(.55)'},{opacity:1,transform:'translateY(-20%)',offset:.24},{opacity:1,transform:'translateY(-20%)',offset:.84},{opacity:0,transform:'translateY(6%) scaleY(.75)'}],2200,820);
    animate(scene.querySelector('.healthTab b:last-child'),[{opacity:0},{opacity:1}],340,2300);
    pulse('briefcase-business',3820);
  } else if (group.dataset.scene === 'agent') {
    // Timings here are real milliseconds so each word gets its own beat.
    duration = 5100 / pace;
    scene.innerHTML = '<div class="agentTerminal"><code>› Investigate a player report</code><div class="agentJobs"></div><strong class="agentDone">Done ✓</strong></div>';
    animate(scene.querySelector('code'),[{opacity:0},{opacity:1}],180 / pace);
    ['Triage','Build','Test'].forEach((name,i) => {
      const beat = 1170 + i * 900;
      const job = document.createElement('b');
      job.innerHTML = '<span>'+name+'</span><i>✓</i>';
      scene.querySelector('.agentJobs').append(job);
      animate(job,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],210 / pace,beat / pace);
      animate(job.lastChild,[{opacity:0},{opacity:1}],150 / pace,(beat+540) / pace);
      pulse(['claude','openai','clipboard-check'][i],beat / pace);
    });
    animate(scene.querySelector('.agentDone'),[{opacity:0},{opacity:1}],160 / pace,3880 / pace);
  } else if (group.dataset.scene === 'phone') {
    scene.innerHTML = '<div class="buildPhone"><i></i></div>';
    const phone = scene.firstChild;
    animate(phone,[{opacity:0,transform:'translateY(70%) rotate(-10deg)'},{opacity:1,transform:'none',offset:.36},{opacity:1,offset:.73},{opacity:0,transform:'rotateY(-48deg) scale(.84)'}],1750);
    const origin = scene.getBoundingClientRect();
    ['flutter','dart','firebase'].forEach((key,i) => {
      const target = list.querySelector('[data-skill="'+key+'"] .skillMarks');
      const icon = target.querySelector('svg').cloneNode(true);
      const layer = document.createElement('span');
      layer.className = 'buildLayer';
      layer.append(icon,document.createTextNode(['Flutter','Dart','Firebase'][i]));
      scene.append(layer);
      const end = target.getBoundingClientRect();
      const x = end.left + end.width/2-origin.left-origin.width/2;
      const y = end.top + end.height/2-origin.top-origin.height/2;
      const row = (i-1)*36;
      animate(layer,[{opacity:0,transform:'translate(70px,'+row+'px) rotateY(55deg)'},{opacity:1,transform:'translateY('+row+'px)',offset:.35},{opacity:1,transform:'translate('+((i-1)*32)+'px,'+row+'px) rotateY(-28deg)',offset:.67},{opacity:0,transform:'translate('+x+'px,'+y+'px) scale(.6)'}],1650,240+i*90);
      pulse(key,1800+i*80);
    });
  } else {
    scene.innerHTML = '<b>Qualtrics event</b><svg viewBox="0 0 200 64" preserveAspectRatio="none"><path d="M0 32 H56 Q65 32 65 23 V17 Q65 10 74 10 H126 Q135 10 135 19 V24 Q135 32 144 32 H200"/><path d="M49 32 H73 Q82 32 82 41 V47 Q82 54 91 54 H120"/></svg><b>Salesforce<small>✓ Case created</small></b>';
    scene.querySelectorAll('path').forEach((path,i) => {
      path.setAttribute('pathLength','1');
      animate(path,[{strokeDashoffset:1},{strokeDashoffset:0}],i?600:1150,i?440:100);
    });
    animate(scene.querySelector('small'),[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],300,1220);
    pulse('salesforce',1820);
  }
  // Reserve every tile's layout while the story owns the stage. Fill both
  // ends of the delayed animation so even tiles outside the overlay stay hidden.
  const kind = group.dataset.scene;
  const units = [...list.querySelectorAll(':scope > .skillUnit')];
  const source = scene.querySelector('.accountFan,.agentTerminal,.buildPhone') || scene;
  const origin = source.getBoundingClientRect();
  const endTime = duration * pace;
  list.classList.add('scenePlaying');
  const reveals = units.map((unit,index) => {
    const box = unit.getBoundingClientRect();
    const centerX = box.left + box.width / 2;
    const centerY = box.top + box.height / 2;
    let x = origin.left + origin.width / 2 - centerX;
    let y = origin.top + origin.height / 2 - centerY;
    let scale = .18;
    let delay = endTime - 480 + index * 95;
    if (kind === 'recovery') {
      if (index === 0) {
        x = list.getBoundingClientRect().left - box.right - 16;
        y = 0;
        scale = 1;
        delay = endTime * .81;
      } else {
        const icon = unit.querySelector('.skillIcon');
        const target = icon.getBoundingClientRect();
        const flying = icon.cloneNode(true);
        flying.classList.add('folderSkill');
        scene.append(flying);
        const stage = scene.getBoundingClientRect();
        flying.style.left = origin.left + origin.width*.5 - stage.left - target.width/2+'px';
        flying.style.top = origin.top + origin.height*.30 - stage.top - target.height/2+'px';
        flying.style.width = target.width+'px';
        flying.style.height = target.height+'px';
        const dx = target.left + target.width/2 - origin.left - origin.width*.5;
        const dy = target.top + target.height/2 - origin.top - origin.height*.30;
        const launch = endTime*.54 + (index-1)*330;
        animate(flying,[{opacity:0,transform:'translateY(8px) scale(.5)'},{opacity:1,transform:'translateY(-16px)',offset:.22},{opacity:1,transform:'translate('+dx+'px,'+dy+'px)',offset:.9},{opacity:0,transform:'translate('+dx+'px,'+dy+'px)'}],920/pace,launch/pace);
        x = y = 0;
        scale = 1;
        delay = launch + 790;
      }
    } else if (kind === 'agent') {
      x += (index % 2 ? 1 : -1) * origin.width / 2;
    } else if (kind === 'phone' && index < 3) {
      // These three illustrated layers already fly to their exact skill icons.
      x = y = 0;
      scale = .92;
      delay = (1810 + index * 90) * pace;
    } else if (kind === 'phone') {
      delay = 2110 * pace + (index - 3) * 125;
    } else if (kind === 'circuit') {
      x = 0;
      y = -36;
      scale = .96;
      delay = endTime - 240 + index * 170;
    }
    unit.inert = true;
    const reveal = animate(unit,[
      {opacity:0,transform:'translate('+x+'px,'+y+'px) scale('+scale+')'},
      {opacity:1,transform:'none'}
    ],650 / pace,delay / pace);
    reveal.finished.then(() => { unit.inert = false; },() => {});
    return reveal.finished;
  });
  const finish = () => {
    if (stopSkillScene !== finish) return;
    stopSkillScene = null;
    animations.forEach(animation => animation.cancel());
    units.forEach(unit => { unit.inert = false; });
    list.classList.remove('scenePlaying');
    scene.remove();
    list.removeEventListener('focusin',finish);
    motion.removeEventListener('change',finish);
    onFinish();
  };
  stopSkillScene = finish;
  list.addEventListener('focusin',finish);
  motion.addEventListener('change',finish);
  animate(scene,[{opacity:0},{opacity:1,offset:.09},{opacity:1,offset:.91},{opacity:0,transform:group.dataset.scene==='circuit'?'scale(.92)':'none'}],duration);
  Promise.all([...reveals, animations[animations.length-1].finished]).then(finish,finish);
}

const room = document.querySelector('.roomTV');
if (room) installGameRoom(room);

function installGameRoom(screen) {
  // Coordinates are in the original 800 × 450 design space.
  const home = [
    ['Milwaukee vs Toronto · 98–92','NBA League Pass',19,84,253,143,'Basketball'],
    ['Colorado vs Minnesota · 3–2','ESPN+',279,84,248,143,'Hockey'],
    ['Barcelona vs Real Madrid · 2–1','ESPN+',535,84,249,143,'Soccer'],
    ['Kansas City vs Buffalo','CBS',20,267,258,60,'Football'],
    ['Alcaraz vs Sinner','Tennis Channel',286,267,233,60,'Tennis'],
    ['Miami Grand Prix','F1 TV',527,267,256,60,'Racing']
  ];
  const fixtures = [
    ['Svitolina vs Andreeva','Tennis Channel','Tennis'],['Cleveland vs Charlotte','NBA League Pass','Basketball'],['Grambling vs Texas','ESPN+','Basketball'],
    ['Tennis matchup to be announced','Tennis Channel','Tennis'],['Washington vs Detroit','NBA League Pass','Basketball'],['Radford vs Tennessee','ESPN+','Basketball'],
    ['Los Angeles vs Atlanta','NBA League Pass','Basketball'],['Wagner vs Connecticut','ESPN+','Basketball'],['North Florida vs Miami','ESPN+','Basketball']
  ].map(([name,network,sport],i)=>[name,network,[16,279,530][i%3],161+75*Math.floor(i/3),[254,242,255][i%3],60,sport]);
  const apps = ['Netflix','Disney+','Max','Hulu','YouTube','ESPN'];
  const filters = ['All Sports','Basketball','Football','Hockey','Soccer','Tennis','Racing'];
  const layer = screen.querySelector('.roomTargets'), art = screen.querySelector('.roomArt');
  const dialog = screen.querySelector('dialog'), detail = dialog.querySelector('.roomDetailArt');
  const watch = dialog.querySelector('.roomWatch'), back = dialog.querySelector('.roomBack');
  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  let view = 'Home', filter = 'All Sports', active, opener, flight, closing = false;
  const source = page => '../assets/game-room-'+page.toLowerCase()+'.webp';
  function crop(node, page, rect) {
    const [x,y,w,h] = rect;
    node.style.backgroundImage = 'url('+source(page)+')';
    node.style.backgroundSize = (800/w*100)+'% '+(450/h*100)+'%';
    node.style.backgroundPosition = (x/(800-w)*100)+'% '+(y/(450-h)*100)+'%';
  }
  function highlight(button, focus) {
    active?.classList.remove('isFocused');
    active = button;
    for (const tile of layer.querySelectorAll('[data-default]')) tile.classList.toggle('mutedDefault',tile !== button);
    if (!button.hasAttribute('data-default')) button.classList.add('isFocused');
    if (focus) button.focus({preventScroll:true});
  }
  function hit(label,rect,action) {
    const [x,y,w,h] = rect;
    const button = document.createElement('button');
    button.className = 'roomHit';
    button.setAttribute('aria-label',label);
    Object.assign(button.style,{left:x/8+'%',top:y/4.5+'%',width:w/8+'%',height:h/4.5+'%'});
    button.addEventListener('focus',()=>highlight(button,false));
    button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') highlight(button,false);});
    button.onclick = () => {highlight(button,false);action(button);};
    layer.append(button);
    return button;
  }
  function fly(reverse) {
    if (!motion.matches || !opener?.isConnected) return;
    const a = opener.getBoundingClientRect(), b = dialog.getBoundingClientRect();
    const dx = a.left+a.width/2-b.left-b.width/2, dy = a.top+a.height/2-b.top-b.height/2;
    const start = 'translate('+dx+'px,'+dy+'px) scale('+a.width/b.width+','+a.height/b.height+')';
    return dialog.animate(reverse ? [{transform:'none'},{transform:start}] : [{transform:start},{transform:'none'}],
      {duration:reverse?240:320,easing:'cubic-bezier(.2,.75,.2,1)',fill:'both'});
  }
  function open(button,label,network,page,rect) {
    opener = button;
    crop(detail,page,rect);
    detail.style.setProperty('--art-ratio',String(rect[2]/rect[3]));
    detail.style.aspectRatio = rect[2]+'/'+rect[3];
    dialog.querySelector('h4').textContent = label;
    watch.textContent = network ? 'Watch on '+network : 'Open '+label;
    dialog.show();
    layer.inert = true;
    watch.focus({preventScroll:true});
    flight = fly(false);
  }
  async function close() {
    if (closing || !dialog.open) return;
    closing = true;
    if (flight && flight.playState === 'running') flight.reverse();
    else {flight?.cancel();flight = fly(true);}
    if (flight) {try {await flight.finished;} catch {}}
    const restoreFocus = dialog.contains(document.activeElement);
    layer.inert = false;
    dialog.close();
    flight?.cancel(); flight = null; closing = false;
    highlight(opener,restoreFocus);
  }
  watch.onclick = back.onclick = close;
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  function change(page) {view = page; filter = 'All Sports';render(true);}
  function render(focus) {
    layer.replaceChildren(); active = null;
    art.src = source(view); art.alt = 'Game Room '+view;
    for (const [i,page] of ['Home','Sports','Apps'].entries()) {
      const button = hit(page,[279+i*84,6,78,34],()=>change(page));
      button.dataset.tab = ''; button.setAttribute('aria-pressed',String(page===view));
    }
    let initial;
    function tile(label,network,page,original,position=original) {
      const button = hit(label,position,b=>open(b,label,network,page,original));
      if (page!==view || position!==original) crop(button,page,original);
      return button;
    }
    function appRow(names,x,y,w,h,step) {
      return names.map((name,i)=>tile(name,null,view,[x+i*step,y,w,h]));
    }
    if (view==='Home') {
      initial = home.map(([label,net,x,y,w,h])=>tile(label,net,view,[x,y,w,h]))[0];
      appRow(apps,19,369,121,64,129);
    } else if (view==='Apps') {
      initial = appRow(['YouTube','ESPN','Netflix'],28,102,122,55,129)[0];
      appRow(['Prime Video','Hulu','Disney+'],29,195,122,56,128);
      appRow(apps,29,289,120,57,125);
      appRow(['Apple TV','Prime Video','Peacock','Paramount+','Plex','Twitch'],29,352,120,56,125);
    } else {
      hit('Back',[15,393,66,35],()=>change('Home'));
      const edges = [17,124,251,364,470,578,682,784];
      const chips = filters.map((name,i)=>{
        const button = hit(name,[edges[i],83,edges[i+1]-edges[i],33],()=>{filter=name;render(true);});
        button.setAttribute('aria-pressed',String(filter===name));
        return button;
      });
      if (filter==='All Sports') {
        initial = fixtures.map(([name,net,x,y,w,h])=>tile(name,net,view,[x,y,w,h]))[1];
      } else {
        const board = document.createElement('div');board.className='roomFilterBoard';layer.append(board);
        const listings = [...fixtures.filter(g=>g[6]===filter).map(g=>[g,'Sports']),...home.filter(g=>g[6]===filter).map(g=>[g,'Home'])];
        listings.forEach(([[name,net,x,y,w,h],page],i)=>{
          const pos = w/h<3 ? [16+(i%3)*260,161+Math.floor(i/3)*75,245,138] : [16+(i%3)*260,161+Math.floor(i/3)*75,245,60];
          tile(name,net,page,[x,y,w,h],pos);
        });
        initial = chips[filters.indexOf(filter)];
      }
    }
    if (view!=='Sports' || filter==='All Sports') initial.dataset.default='';
    highlight(initial,focus);
  }
  screen.addEventListener('keydown',e=>{
    if (e.key==='Escape' && (dialog.open || view!=='Home')) {
      e.preventDefault();
      if (dialog.open) close();
      else change('Home');
      return;
    }
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    if (dialog.open) {(document.activeElement===watch?back:watch).focus({preventScroll:true});return;}
    const current = active || e.target;
    const vertical = e.key==='ArrowUp' || e.key==='ArrowDown';
    const sign = e.key==='ArrowUp' || e.key==='ArrowLeft' ? -1 : 1;
    const center = node => {const r=node.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];};
    const [x,y]=center(current);let best=Infinity,next;
    for (const button of layer.querySelectorAll('button')) {
      const [cx,cy]=center(button), along=(vertical?cy-y:cx-x)*sign, across=Math.abs(vertical?cx-x:cy-y);
      if (along<2 || (!vertical && across>current.offsetHeight/2)) continue;
      const cost=along+across*2;
      if (cost<best) {best=cost;next=button;}
    }
    if(next) highlight(next,true);
  });
  render(false);
}

// Let native scroll pin and release the intro. Only its two grid items move.
function installPortraitIntro(track) {
  const desktop = matchMedia('(min-width:950px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const stage = track.querySelector('.careerLead');
  const copy = stage.querySelector('.leadText');
  const frame = stage.querySelector('.portraitFrame');
  const header = document.querySelector('.header');
  const pin = track.querySelector('.introPin');
  const metricsBar=pin.querySelector('.proof');
  const pieces = Array.from(copy.children, element => ({element, x: 0, y: 0}));
  const paths = [
    {delay:.05,finish:6,bend:-18}, {delay:0,finish:2,bend:9},
    {delay:.12,finish:4,bend:-13}, {delay:.21,finish:8,bend:22}
  ];
  let start, distance, dx, dy, peakScale, frameWidth;
  function prepareChunks(piece,index) {
    if (piece.chunks) return;
    piece.motion = paths[index];
    if (piece.element.matches('.actions')) {
      piece.chunks = Array.from(piece.element.children);
      return;
    }
    const walker = document.createTreeWalker(piece.element,NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    piece.chunks = [];
    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      for (const token of node.data.split(/(\s+)/)) {
        if (!token.trim()) { fragment.append(token); continue; }
        const word = document.createElement('span');
        word.className = 'introWord';
        for (const letter of token) {
          const glyph = document.createElement('span');
          glyph.textContent = letter;
          word.append(glyph);
        }
        fragment.append(word);
        piece.chunks.push(word);
      }
      node.replaceWith(fragment);
    }
  }
  const surround = document.createElement('div');
  surround.className = 'introSurround';
  surround.setAttribute('aria-hidden','true');
  const copyWindow=document.createElement('div');
  const underlay=surround.cloneNode(false);
  underlay.classList.add('portraitUnderlay');
  const railSurround=surround.cloneNode(false);
  railSurround.classList.add('railSurround');
  let geometry;
  function outline(x,y,w,h,[tl,tr,br,bl]) {
    const r=x+w, b=y+h;
    return `M ${x+tl} ${y} H ${r-tr} A ${tr} ${tr} 0 0 1 ${r} ${y+tr}
      V ${b-br} A ${br} ${br} 0 0 1 ${r-br} ${b}
      H ${x+bl} A ${bl} ${bl} 0 0 1 ${x} ${b-bl}
      V ${y+tl} A ${tl} ${tl} 0 0 1 ${x+tl} ${y} Z`.replace(/\s+/g,' ');
  }
  function closeWindow(progress, gather, scale, radii, aperture) {
    const {width,height,stageLeft,stageTop,frameHeight,copyLeft,copyTop} = geometry;
    const release = Math.max(0,scrollY-start-distance);
    // Use the painted bar edge once native sticky scrolling takes over.
    const bottom=release>0 ? metricsBar.getBoundingClientRect().top : height;
    railSurround.hidden = underlay.hidden = surround.hidden = gather === 0 || bottom <= 0;
    if (bottom<=0) return;
    const pw=frameWidth*scale, ph=frameHeight*scale;
    const {w,h,rounding}=aperture;
    const left=(width-w)/2, top=(height-h)/2;
    const corners=radii.map(r=>r*rounding);
    const apertureY=top-Math.max(0,release-geometry.holdDistance);
    const hole=w>0 ? outline(left,apertureY,w,h,corners) : '';
    surround.style.clipPath=`path(evenodd, "M 0 0 H ${width} V ${bottom} H 0 Z ${hole}")`;
    const x=width/2-dx*(1-gather)-pw/2;
    const y=height/2-dy*(1-gather)-ph/2;
    const scaled=radii.map(r=>r*scale);
    // Only the header and left navigation strip need foreground color inversion.
    // The rest of the contour treatment paints beneath the pinned portrait.
    surround.style.left='0';
    underlay.style.right='0';
    railSurround.style.height=underlay.style.height='';
    surround.style.height=stageTop+'px';
    railSurround.style.top=underlay.style.top=stageTop+'px';
    railSurround.style.width=underlay.style.left=stageLeft+'px';
    function localAperture(offsetX) {
      const cutout=w>0 ? outline(left-offsetX,apertureY-stageTop,w,h,corners) : '';
      return `path(evenodd, "M 0 0 H ${width} V ${Math.max(0,bottom-stageTop)} H 0 Z ${cutout}")`;
    }
    underlay.style.clipPath=localAperture(stageLeft);
    railSurround.style.clipPath=localAperture(0);
    // Once the photo reaches the header, keep one uninterrupted backdrop
    // behind its entire width. A notch following the curved top produced a seam.
    const photoTop=y-Math.max(0,release-geometry.holdDistance);
    if (w===0 && photoTop<=stageTop+1) {
      const l=Math.floor(x), r=Math.ceil(x+pw);
      const headerBand=Math.min(stageTop,Math.floor(bottom*devicePixelRatio)/devicePixelRatio);
      railSurround.style.width=l+'px';
      surround.style.left=r+'px';
      for (const layer of [railSurround,surround]) {
        layer.style.top='0';
        layer.style.height=headerBand+'px';
        layer.style.clipPath='none';
      }
      // Below the header, one full-width layer sits underneath the opaque bar.
      // The bar itself paints the entire boundary, including its top border.
      underlay.style.inset='0';
      underlay.style.height=(bottom+1)+'px';
      underlay.style.clipPath=`polygon(0 ${headerBand}px,${l}px ${headerBand}px,${l}px 0,${r}px 0,${r}px ${headerBand}px,100% ${headerBand}px,100% 100%,0 100%)`;
    }
    // Clip the copy to the window, then keep only the approach side of the portrait.
    copyWindow.style.clipPath=progress ? `path("${outline(left-copyLeft,top-copyTop,w,h,corners)}")` : '';
    const px=x-copyLeft, py=y-copyTop;
    const [tl,,,bl]=scaled;
    const limit=`M ${-width} ${-height} H ${px+tl} V ${py}
      A ${tl} ${tl} 0 0 0 ${px} ${py+tl} V ${py+ph-bl}
      A ${bl} ${bl} 0 0 0 ${px+bl} ${py+ph} V ${2*height} H ${-width} Z`;
    copy.style.clipPath=gather ? `path("${limit.replace(/\s+/g,' ')}")` : '';
  }
  let pending = 0, previous = -1;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => x*x*(3-2*x);

  function draw() {
    pending = 0;
    const progress = clamp((scrollY-start)/distance);
    const {width,height,frameHeight}=geometry;
    const initialSpan=(width+height)/2;
    const portraitSpan=(frameWidth+frameHeight)/2;
    const squareSide=Math.min(Math.min(width,height),Math.max(frameWidth,frameHeight)*(1+peakScale)+6);
    // Width and height share a steadily decelerating perimeter. The wide axis
    // travels farther while the short axis stays outside the approaching photo.
    const release=Math.max(0,scrollY-start-distance);
    // Release the bar at silhouette match. Close the opening during the
    // portrait hold, leaving the last 6% of that travel fully closed.
    const finishDistance=geometry.holdDistance*.94;
    const closing=finishDistance ? clamp(release/finishDistance) : 1;
    const span=progress<1 ? initialSpan*(1-progress*geometry.matchPhase)**1.55
      : portraitSpan*(1-ease(closing));
    const approach=clamp((initialSpan-span)/Math.max(1,initialSpan-squareSide));
    const gather=1-(1-approach)**2;
    const morph=clamp((squareSide-span)/Math.max(1,squareSide-portraitSpan));
    const rounding=ease(morph);
    const scale=1+peakScale*gather*(1-morph)**2;
    const proportion=Math.min(1,span/portraitSpan);
    const difference=(width-height)*(1-approach)/2+
      (frameWidth-frameHeight)*rounding*proportion/2;
    const aperture={w:span+difference,h:span-difference,rounding:rounding*proportion};
    const radii=[105+18*gather,7+23*gather,7+98*gather,7+23*gather];
    const hold=Math.min(release,geometry.holdDistance);
    frame.style.translate=hold ? '0 '+hold+'px' : '';
    if (progress === previous) {
      closeWindow(progress,gather,scale,radii,aperture);
      return;
    }
    const inset=(width-aperture.w)/2;
    const gutter=geometry.copyLeft+(24-geometry.copyLeft)*gather;
    previous = progress;
    // Finish the lower-right corner at the original upper-left radius.
    frame.style.borderRadius = radii
      .map(radius => radius+'px').join(' ');
    frame.style.transform = 'translate3d('+dx*gather+'px,'+dy*gather+'px,0) scale('+scale+')';
    const remaining = Math.abs(dx)*(1-gather);
    const halfPhoto = frameWidth*scale/2;
    pieces.forEach((piece,index) => {
      const {element,x,y,width} = piece;
      const {delay,finish,bend} = piece.motion;
      // Finish against the moving left edge, in screen pixels, rather than
      // aiming at the middle of an image that is already covering the text.
      const phase = clamp((gather-delay)/(1-finish/Math.abs(dx)-delay));
      const pull = phase*phase*(1.65-.65*phase);
      const sweep = Math.sin(Math.PI*phase);
      const target = x-dx*(1-gather);
      const edge = target-halfPhoto;
      const first=piece.groups[0];
      const leadPhase=first ? clamp((phase-first.delay)/(1-first.delay)) : 0;
      const leadTravel=first ? first.reach*Math.sin(Math.PI*leadPhase)**2 : 0;
      const origin=geometry.width/2-x;
      const tx=Math.max((edge+16)*pull,inset+gutter-origin-leadTravel);
      const ty = (y-dy*(1-gather))*pull*pull + bend*sweep*sweep;
      const depth = .26*pull/width;
      const gain = 1+.38*pull;
      element.style.visibility = remaining<=finish ? 'hidden' : '';
      element.style.transformOrigin = 'left center';
      element.style.transform = progress ? 'translate('+tx+'px,'+ty+'px) matrix3d('+gain+',0,0,'+depth+',0,1,0,0,0,0,1,0,0,0,0,1)' : '';
      for (const [n,chunk] of piece.chunks.entries()) {
        const group = piece.groups[n];
        const local = clamp((phase-group.delay)/(1-group.delay));
        const envelope = Math.sin(Math.PI*local)**2;
        const surge = group.reach * envelope;
        const arc = group.lift * envelope;
        chunk.style.transform = envelope>.00001
          ? 'translate('+surge+'px,'+arc+'px) rotate('+group.tilt*envelope+'deg)' : '';
        for (const [k,glyph] of group.letters.entries()) {
          // Adjacent letters share a tug, then peel away a little out of step.
          const loosen = clamp((local-.022*(group.letters.length-1-k))/.76);
          const strain = Math.sin(Math.PI*loosen)**2;
          const tremor = Math.sin(loosen*13+group.seed+k*.57);
          glyph.style.transform = strain>.00001 ? 'translate('+
            (strain*(4+k*1.7+2*tremor))+'px,'+
            (strain*(group.lift*.28+2.6*tremor))+'px) rotate('+
            (strain*(group.tilt+3*tremor))+'deg)' : '';
        }
      }
    });
    closeWindow(progress,gather,scale,radii,aperture);
    copy.inert = remaining<=2;
  }
  function queue() {
    if (!pending) pending = requestAnimationFrame(draw);
  }
  function measure() {
    if (!desktop.matches) return;
    const top = header.offsetHeight;
    track.style.setProperty('--intro-top',top+'px');
    start = track.getBoundingClientRect().top+scrollY-top;
    const transform=frame.style.transform;
    const translate=frame.style.translate;
    frame.style.translate='none';
    frame.style.transform='none';
    const portrait=frame.getBoundingClientRect(), stageBox=stage.getBoundingClientRect();
    const copyBox=copy.getBoundingClientRect();
    frame.style.transform=transform;
    frame.style.translate=translate;
    const height=top+stageBox.height, width=document.documentElement.clientWidth;
    const barTop=metricsBar.getBoundingClientRect().top-stageBox.top+top;
    const gap=barTop-(height+portrait.height)/2;
    const matchPhase=1-((portrait.width+portrait.height)/(width+height))**(1/1.55);
    track.style.setProperty('--intro-runway',145*matchPhase+'vh');
    distance=Math.max(1,track.offsetHeight-pin.offsetHeight);
    geometry={width,height,matchPhase,holdDistance:Math.max(0,gap)*.6,stageLeft:stageBox.left,stageTop:top,frameHeight:portrait.height,
      copyLeft:copyBox.left,copyTop:top+copyBox.top-stageBox.top};
    dx=width/2-portrait.left-portrait.width/2;
    dy=height/2-(top+portrait.top-stageBox.top)-portrait.height/2;
    peakScale = Math.max(0,Math.min(.24,(Math.min(stage.offsetHeight,innerHeight-top)-32)/portrait.height-1));
    frameWidth=portrait.width;
    for (const piece of pieces) {
      const el = piece.element;
      piece.width = el.offsetWidth;
      piece.groups = piece.chunks.map((chunk,n) => {
        const seed = n*2.399 + piece.motion.bend;
        const near = clamp(chunk.offsetLeft / piece.width);
        return { seed, delay:.04+.31*(1-near)+.065*Math.sin(seed),
          reach:18+near*64+13*Math.cos(seed*.8),
          lift:piece.motion.bend*.45+11*Math.sin(seed), tilt:4*Math.sin(seed*.6),
          letters:chunk.matches('.introWord') ? Array.from(chunk.children) : [] };
      });
      piece.x = stage.clientWidth/2-copy.offsetLeft-el.offsetLeft;
      piece.y = (stage.offsetHeight-top)/2-copy.offsetTop-el.offsetTop-el.offsetHeight/2;
    }
    previous = -1;
    queue();
  }
  const observer = new ResizeObserver(measure);
  function sync() {
    track.classList.toggle('portraitIntroActive',desktop.matches);
    if (desktop.matches) {
      surround.hidden = true;
      document.body.append(railSurround,surround);
      pin.before(underlay);
      copy.before(copyWindow);
      copyWindow.append(copy);
      pieces.forEach(prepareChunks);
      [header,stage,frame,pin].forEach(el=>observer.observe(el));
      addEventListener('scroll',queue,{passive:true});
      addEventListener('resize',measure);
      measure();
    } else {
      surround.remove();
      underlay.remove();
      railSurround.remove();
      if (copyWindow.isConnected) copyWindow.replaceWith(copy);
      stage.style.removeProperty('clip-path');
      copy.style.removeProperty('clip-path');
      observer.disconnect();
      removeEventListener('scroll',queue);
      removeEventListener('resize',measure);
      cancelAnimationFrame(pending);
      pending = 0;
      frame.style.removeProperty('transform');
      frame.style.removeProperty('border-radius');
      frame.style.removeProperty('translate');
      for (const piece of pieces) {

        for (const chunk of piece.chunks || []) {
          if (chunk.classList.contains('introWord')) chunk.replaceWith(chunk.textContent);
          else chunk.style.removeProperty('transform');
        }
        piece.element.normalize();
        piece.chunks = null;
        const element = piece.element;
        element.style.removeProperty('visibility');
        element.style.removeProperty('transform');
        element.style.removeProperty('clip-path');
        element.style.removeProperty('transform-origin');
      }
      copy.inert = false;
    }
  }
  desktop.addEventListener('change',sync);
  sync();
}
const portraitIntro = document.querySelector('.portraitIntro');
if (portraitIntro) installPortraitIntro(portraitIntro);
