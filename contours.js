// Trace equal-height lines through overlapping waves. As a saddle crosses a
// contour level, the surrounding islands naturally join or separate.
(() => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const fallback = document.querySelector('.careerContours');
  canvas.className = 'careerContours';
  canvas.setAttribute('aria-hidden','true');
  fallback.after(canvas);
  const key = 'portfolio.contourEpoch.v1';
  const now = () => performance.timeOrigin + performance.now();
  let epoch = now() - Math.random()*3960000;
  try {
    const saved = Number(sessionStorage.getItem(key));
    if (performance.getEntriesByType('navigation')[0]?.type !== 'reload' && saved > 0) epoch = saved;
    sessionStorage.setItem(key,String(epoch));
  } catch {}
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let columns, rows, step, unit, field, frame, last = -Infinity;
  const motionSpeed = 0.65;
  function paint() {
    const t = (reduced.matches ? epoch % 3960000 : now()-epoch)/1000 * motionSpeed;
    for (let j=0; j<rows; j++) {
      const y = j*step/unit;
      for (let i=0; i<columns; i++) {
        const x = i*step/unit;
        field[j*columns+i] = Math.sin(5*x+.68*Math.sin(4*y+.49*t)+.23*t)
          + .88*Math.cos(6*y+.75*Math.cos(3*x-.37*t)-.31*t)
          + .65*Math.sin(7*x-5*y+.44*t) + .42*Math.cos(9*y+4*x-.53*t);
      }
    }
    ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
    ctx.beginPath();
    for (const level of [-1.25,-.25,.8,1.64]) {
      for (let j=0;j<rows-1;j++) for(let i=0;i<columns-1;i++) {
        const k=j*columns+i, a=field[k]-level,b=field[k+1]-level,
          c=field[k+columns+1]-level,d=field[k+columns]-level;
        if ((a>0)===(b>0) && (a>0)===(c>0) && (a>0)===(d>0)) continue;
        const x=i*step,y=j*step,points=[];
        if ((a>0)!==(b>0)) points.push([x+step*a/(a-b),y]);
        if ((b>0)!==(c>0)) points.push([x+step,y+step*b/(b-c)]);
        if ((c>0)!==(d>0)) points.push([x+step*d/(d-c),y+step]);
        if ((d>0)!==(a>0)) points.push([x,y+step*a/(a-d)]);
        if (points.length===4 && a*c<b*d) points.unshift(points.pop());
        for(let n=0;n<points.length;n+=2){ctx.moveTo(...points[n]);ctx.lineTo(...points[n+1]);}
      }
    }
    ctx.strokeStyle='rgba(130,129,101,.22)';
    ctx.lineCap='round';
    ctx.stroke();
  }
  function resize() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const density=Math.min(devicePixelRatio || 1,2);
    canvas.width=Math.round(w*density);canvas.height=Math.round(h*density);
    ctx.setTransform(density,0,0,density,0,0);
    unit=Math.max(330,Math.min(w,h));
    step=Math.max(9,unit/52);
    columns=Math.ceil(w/step)+1;rows=Math.ceil(h/step)+1;
    field=new Float32Array(columns*rows);
    paint();
  }
  function tick(stamp) {
    if(stamp-last>=1000/30-1){paint();last=stamp;}
    frame=requestAnimationFrame(tick);
  }
  function resume() {
    cancelAnimationFrame(frame);
    try {epoch=Number(sessionStorage.getItem(key)) || epoch;} catch {}
    if(document.hidden)return;
    paint();
    if(!reduced.matches)frame=requestAnimationFrame(tick);
  }
  resize();
  fallback.remove();
  new ResizeObserver(resize).observe(canvas);
  reduced.addEventListener('change',resume);
  document.addEventListener('visibilitychange',resume);
  addEventListener('pageshow',resume);
  resume();
})();
