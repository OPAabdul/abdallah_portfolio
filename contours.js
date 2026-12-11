// Neighboring rings share a wave phase so that the field bends together.
(() => {
  const canvas = document.querySelector('.careerContours');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const lobes = [
    { x: .04, y: .12, rings: [.16, .34, .54], phase: .6 },
    { x: .63, y: .95, rings: [.14, .33, .55], phase: 2.7 },
    { x: 1.02, y: -.14, rings: [.22, .43], phase: 4.3 }
  ];
  let visible = false, frame = 0, last = 0, time = 0;
  let width, height, scale;
  function paint() {
    ctx.clearRect(0, 0, width, height);
    ctx.beginPath();
    for (const { x, y, rings, phase } of lobes) {
      for (const ring of rings) {
        const radius = ring * scale;
        const points = [];
        for (let i = 0; i < 32; i++) {
          const a = i * Math.PI / 16;
          const shift = phase + ring * .4;
          const r = radius * (1 + .17 * Math.sin(3*a + shift + time*.23)
            + .12 * Math.cos(2*a - shift - time*.31) + .055 * Math.sin(5*a + shift - time*.17));
          points.push([x*width + 1.18*r*Math.cos(a), y*height + r*Math.sin(a)]);
        }
        let previous = points[31];
        for (const [i, point] of points.entries()) {
          const mx = (previous[0]+point[0])/2, my = (previous[1]+point[1])/2;
          if (i === 0) ctx.moveTo(mx, my);
          else ctx.quadraticCurveTo(...previous, mx, my);
          previous = point;
        }
        ctx.quadraticCurveTo(...previous, (previous[0]+points[0][0])/2, (previous[1]+points[0][1])/2);
        ctx.closePath();
      }
    }
    ctx.strokeStyle = 'rgba(130,129,101,.22)';
    ctx.stroke();
  }
  function tick(now) {
    time += last ? Math.min(now-last, 64)/1000 : 0;
    last = now;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width*density);
    canvas.height = Math.round(height*density);
    ctx.setTransform(density, 0, 0, density, 0, 0);
    scale = Math.min(width*.85, Math.max(height, width*.42));
    paint();
  }
  if (canvas.closest('.careerBackdrop')) {
    const header = document.querySelector('.header');
    function includeHeader() {
      canvas.style.setProperty('--contour-header-height', header.offsetHeight + 'px');
    }
    includeHeader();
    new ResizeObserver(includeHeader).observe(header);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
})();
