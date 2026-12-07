function plotSurface(canvas, paint) {
  const ctx = canvas.getContext('2d');
  function redraw() {
    const {width, height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const styles = getComputedStyle(canvas);
    const colour = key => styles.getPropertyValue('--' + key).trim();
    paint(ctx, width, height, colour);
  }
  const observer = new ResizeObserver(redraw);
  observer.observe(canvas);
  redraw();
  return {redraw, dispose: () => observer.disconnect()};
}

function segment(ctx, x1, y1, x2, y2, colour, width = 1, dash = []) {
  ctx.beginPath();
  ctx.setLineDash(dash);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.moveTo(x1,y1);
  ctx.lineTo(x2,y2);
  ctx.stroke();
  ctx.setLineDash([]);
}

function grid(ctx,w,h,colour,xstep=30,ystep=24) {
  for (let x=0; x<w; x+=xstep) segment(ctx,x,0,x,h,colour);
  for (let y=0; y<h; y+=ystep) segment(ctx,0,y,w,y,colour);
}

function trace(ctx, width, centre, amplitude, colour, cycles=1.45, start=0, phase=0) {
  ctx.beginPath();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.4;
  for (let x=0; x<=width; x++) {
    const y = centre - amplitude * Math.sin(x/width * cycles * Math.PI * 2 + phase);
    if (x===0) ctx.moveTo(start+x,y);
    else ctx.lineTo(start+x,y);
  }
  ctx.stroke();
}

function mountHero(canvas) {
  return plotSurface(canvas,(ctx,w,h,c) => {
    ctx.save();
    ctx.translate(0,8);
    const area=h-16;
    grid(ctx,w,area,c('graph-grid'),w/12,area/8);
    segment(ctx,0,area/2,w,area/2,c('graph-muted'),1,[3,5]);
    segment(ctx,w*.5,0,w*.5,area,c('graph-muted'),1,[3,5]);
    trace(ctx,w,area/2,area*.34,c('yellow'),1.52,0,-.25);
    const peak=w*(Math.PI/2+.25)/(1.52*2*Math.PI);
    ctx.beginPath();
    ctx.arc(peak,area*.16,4,0,2*Math.PI);
    ctx.fillStyle=c('yellow');
    ctx.fill();
    ctx.restore();
  });
}

function mountWave(root) {
  const canvas=root.querySelector('canvas');
  const peak=root.querySelector('#peak');
  const freq=root.querySelector('#frequency');
  const plot=plotSurface(canvas,(ctx,w,h,c) => {
    const pad=13, width=w-103, mid=h/2;
    const a=Number(peak.value)/5*(mid-22);
    grid(ctx,w,h,c('graph-grid'));
    segment(ctx,pad,mid,w-8,mid,c('graph-muted'),1,[4,5]);
    segment(ctx,pad,mid-a,w-8,mid-a,c('graph-muted'),1,[3,5]);
    segment(ctx,pad,mid+a,w-8,mid+a,c('graph-muted'),1,[3,5]);
    segment(ctx,pad,mid-a/Math.SQRT2,w-8,mid-a/Math.SQRT2,'#8ae1ce',1,[4,4]);
    trace(ctx,width,mid,a,c('yellow'),2*Number(freq.value),pad);
    const x=pad+width+10;
    segment(ctx,x,mid-a,x,mid,c('yellow'),1.5);
    segment(ctx,x-4,mid-a,x+4,mid-a,c('yellow'),1.5);
    segment(ctx,x-4,mid,x+4,mid,c('yellow'),1.5);
    segment(ctx,x+20,mid-a,x+20,mid+a,c('graph-ink'),1.5);
    segment(ctx,x+16,mid-a,x+24,mid-a,c('graph-ink'),1.5);
    segment(ctx,x+16,mid+a,x+24,mid+a,c('graph-ink'),1.5);
    ctx.fillStyle=c('yellow');
    ctx.font='12px Consolas, monospace';
    ctx.fillText('Vp',x-6,Math.max(12,mid-a-7));
    ctx.fillStyle=c('graph-ink');
    ctx.fillText('Vpp',x+27,mid+4);
    ctx.fillStyle='#8ae1ce';
    ctx.fillText('RMS',x-2,mid-a/Math.SQRT2+13);
    ctx.fillStyle=c('graph-ink');
    ctx.fillText('0',3,mid-4);
    ctx.fillText('2 ms',Math.max(18,pad+width-30),h-6);
  });
  function update() {
    const a=Number(peak.value), f=Number(freq.value);
    root.querySelector('#wave-values').textContent =
      'Peak ' + a.toFixed(2) + ' V   ·   Peak-to-peak ' + (2*a).toFixed(2) +
      ' V   ·   RMS ' + (a/Math.SQRT2).toFixed(2) + ' V   ·   Period ' + (1/f).toFixed(2) + ' ms';
    root.querySelector('#peak-value').textContent=a.toFixed(1)+' V';
    root.querySelector('#frequency-value').textContent=f.toFixed(1)+' kHz';
    plot.redraw();
  }
  peak.addEventListener('input',update);
  freq.addEventListener('input',update);
  update();
  return plot;
}

function mountPlane(root) {
  const canvas=root.querySelector('canvas');
  const real=root.querySelector('#real'), imag=root.querySelector('#imaginary');
  const scale=(w,h) => Math.min((w-34)/120,(h-32)/120);
  const plot=plotSurface(canvas,(ctx,w,h,c) => {
    const x=w/2,y=h/2,s=scale(w,h);
    const a=Number(real.value),b=Number(imag.value);
    const px=x+a*s,py=y-b*s;
    for(let n=-60;n<=60;n+=10) {
      segment(ctx,x+n*s,y-60*s,x+n*s,y+60*s,c('graph-grid'));
      segment(ctx,x-60*s,y+n*s,x+60*s,y+n*s,c('graph-grid'));
    }
    segment(ctx,13,y,w-13,y,c('graph-muted'));
    segment(ctx,x,10,x,h-10,c('graph-muted'));
    ctx.font='13px Consolas, monospace';
    ctx.fillStyle=c('graph-ink');
    ctx.fillText('Re',w-24,y-7);
    ctx.fillText('Im',x+8,15);
    ctx.fillText('0',x+5,y+15);
    segment(ctx,px,y,px,py,c('graph-muted'),1,[4,4]);
    segment(ctx,x,py,px,py,c('graph-muted'),1,[4,4]);
    segment(ctx,x,y,px,py,c('yellow'),2);
    ctx.beginPath();
    ctx.arc(px,py,6,0,2*Math.PI);
    ctx.fillStyle=c('yellow');
    ctx.fill();
  });
  function update() {
    const a=Number(real.value), b=Number(imag.value);
    const magnitude=Math.hypot(a,b);
    const angle=Math.atan2(b,a)*180/Math.PI;
    root.querySelector('#rectangular').textContent=a+(b<0?' − j':' + j')+Math.abs(b)+' Ω';
    root.querySelector('#polar').textContent=magnitude ? magnitude.toFixed(2)+'∠'+angle.toFixed(2)+'° Ω' : '0 Ω · angle undefined';
    root.querySelector('#real-value').textContent=a+' Ω';
    root.querySelector('#imaginary-value').textContent=b+' Ω';
    plot.redraw();
  }
  function movePoint(event) {
    const box=canvas.getBoundingClientRect(), s=scale(box.width,box.height);
    real.value=Math.round((event.clientX-box.left-box.width/2)/s);
    imag.value=Math.round((box.height/2-(event.clientY-box.top))/s);
    update();
  }
  canvas.addEventListener('pointerdown',event => {
    if (event.button!==0) return;
    canvas.setPointerCapture(event.pointerId);
    movePoint(event);
  });
  canvas.addEventListener('pointermove',event => {
    if (canvas.hasPointerCapture(event.pointerId)) movePoint(event);
  });
  real.addEventListener('input',update);
  imag.addEventListener('input',update);
  root.querySelector('#restore-example').addEventListener('click',() => {
    real.value=40;
    imag.value=30;
    update();
  });
  update();
  return plot;
}


const schematics = {
  series: {values:['1.0 kΩ','3.3 kΩ','4.7 kΩ'], label:'One loop. The same 1 mA flows through 1.0 kΩ, 3.3 kΩ and 4.7 kΩ.', source:'Series circuits, slide 13'},
  combination: {values:['R₁','R₂','6 kΩ'], supply:'60 V', label:'A 60 V source feeds R₁ in series with parallel branches R₂ and R₃. R₃ is 6 kΩ.', source:'Merged review PDF, p. 17'},
  'rc-time': {values:['4 kΩ','1 µF'], supply:'20 V', label:'The switch closes a series loop through a 20 V source, 4 kΩ resistor and 1 µF capacitor.', source:'RC review, slide 3'},
  'rl-time': {values:['5 kΩ','40 mH'], supply:'100 V', label:'The switch closes a series loop through a 100 V source, 5 kΩ resistor and 40 mH inductor.', source:'RL review, slide 3'}
};

function mountSchematic(canvas,id) {
  const diagram=schematics[id];
  return plotSurface(canvas,(ctx,w,h,c)=>{
    const s=Math.min(w/300,h/147);
    ctx.translate((w-300*s)/2,(h-147*s)/2);
    ctx.scale(s,s);
    const ink=c('ink'), label=c('accent');
    const line=(x1,y1,x2,y2) => segment(ctx,x1,y1,x2,y2,ink,1.6);
    function text(value,x,y,colour=ink) {
      ctx.fillStyle=colour;
      ctx.font='600 13px Consolas, monospace';
      ctx.fillText(value,x,y);
    }
    function dot(x,y) {
      ctx.beginPath();
      ctx.arc(x,y,2.7,0,2*Math.PI);
      ctx.fillStyle=ink;
      ctx.fill();
    }
    function resistor(x,y,x2,y2) {
      const horizontal=y===y2;
      ctx.beginPath();
      ctx.strokeStyle=ink;
      ctx.lineWidth=1.6;
      ctx.moveTo(x,y);
      for (let i=1;i<8;i++) {
        const offset=(i%2 ? 4 : -4);
        ctx.lineTo(horizontal ? x+(x2-x)*i/8 : x+offset,
          horizontal ? y+offset : y+(y2-y)*i/8);
      }
      ctx.lineTo(x2,y2);
      ctx.stroke();
    }
    line(53,38,53,68);
    line(39,68,67,68);
    line(45,76,61,76);
    line(53,76,53,123);
    text(diagram.supply || 'VS',4,76,label);
    if (id==='combination') {
      line(53,38,99,38);
      resistor(99,38,134,38);
      line(134,38,226,38);
      line(53,123,226,123);
      text(diagram.values[0],108,23);
      for (const [x,item] of [[163,diagram.values[1]],[226,diagram.values[2]]]) {
        dot(x,38); dot(x,123);
        line(x,38,x,61);
        resistor(x,61,x,99);
        line(x,99,x,123);
        text(item,x+10,85);
      }
      return;
    }
    line(53,123,216,123);
    if (id==='series') {
      line(53,38,104,38);
      resistor(104,38,147,38);
      line(147,38,216,38);
      line(216,38,216,53);
      resistor(216,53,216,79);
      line(216,79,216,91);
      resistor(216,91,216,114);
      line(216,114,216,123);
      text(diagram.values[0],104,23);
      text(diagram.values[1],228,69);
      text(diagram.values[2],228,107);
      text('I = 1 mA',96,93,label);
      return;
    }
    line(53,38,116,38);
    dot(116,38); dot(147,38);
    line(116,38,144,26);
    line(147,38,157,38);
    resistor(157,38,198,38);
    line(198,38,216,38);
    line(216,38,216,65);
    text(diagram.values[0],158,22);
    if (id==='rc-time') {
      line(216,65,216,73);
      line(205,73,227,73);
      line(205,80,227,80);
      line(216,80,216,123);
    } else {
      ctx.beginPath();
      ctx.strokeStyle=ink;
      ctx.lineWidth=1.6;
      for(let i=0;i<4;i++) ctx.arc(216,69+8*i,4,-Math.PI/2,Math.PI/2);
      ctx.stroke();
      line(216,97,216,123);
    }
    text(diagram.values[1],230,85);
  });
}
