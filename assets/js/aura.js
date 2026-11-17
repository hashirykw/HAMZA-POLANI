/* Aura — the living background. A midnight sky with slow sapphire and emerald
   aurora curtains and three depths of stars that drift with scroll and the
   pointer. Rendered below native resolution, capped at 30 fps, paused when hidden.
   Built by Nexlyr Solutions. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.className = 'aura';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
  if (!gl) { document.documentElement.classList.add('no-aura'); cv.remove(); return; }

  const vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const fs = `
precision mediump float;
uniform vec2 r;uniform float t;uniform float sc;uniform vec2 m;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+1.7;a*=.5;}return v;}
float stars(vec2 p,float s,float seed,float sz){
 p*=s;vec2 id=floor(p),g=fract(p)-.5;float k=h(id+seed);
 if(k>.085)return 0.;
 vec2 o=(vec2(h(id+seed+3.1),h(id+seed+7.7))-.5)*.7;
 float d=length(g-o);
 float tw=.7+.3*sin(t*(.4+k*4.)+k*80.);
 return (smoothstep(sz,0.,d)+smoothstep(sz*4.,0.,d)*.18)*tw*(.4+k*7.);}
float curtain(vec2 p,float off,float y0,float amp,float w){
 float x=p.x*.9+off;
 float y=y0+amp*(fbm(vec2(x*.8,t*.025+off))-.5)+.05*sin(x*2.3+t*.06);
 float d=p.y-y;
 float body=exp(-d*d*w);
 float rays=.55+.45*fbm(vec2(x*7.,p.y*.6-t*.05));
 return body*rays*smoothstep(-.02,.25,d+.25);}
void main(){
 vec2 uv=gl_FragCoord.xy/r;
 float A=r.x/r.y;
 vec2 p=vec2(uv.x*A,uv.y);
 vec2 mp=m/r.y;
 /* base: midnight gradient, slightly lighter towards the top */
 vec3 c=mix(vec3(.022,.032,.075),vec3(.04,.06,.13),smoothstep(0.,1.,uv.y));
 c+=vec3(.05,.08,.2)*exp(-2.2*length(p-vec2(A*.78,1.05)));
 /* aurora curtains — sapphire and a thread of emerald, drifting with scroll */
 vec2 q=p+vec2(0.,sc*.22);
 float a1=curtain(q,0.,.78,.32,9.);
 float a2=curtain(q+vec2(3.7,0.),1.9,.62,.26,14.);
 float a3=curtain(q+vec2(8.1,0.),4.2,.95,.2,20.);
 c+=vec3(.16,.3,.85)*a1*.32;
 c+=vec3(.08,.55,.48)*a2*.16;
 c+=vec3(.42,.36,.78)*a3*.12;
 /* lamp that follows the pointer */
 c+=vec3(.25,.33,.6)*.09*exp(-5.*length(p-mp));
 /* three depths of stars — far ones barely move, near ones drift with scroll and pointer */
 vec2 par=(mp-vec2(A*.5,.5));
 float s=stars(p+vec2(0.,sc*.04)+par*.006,70.,1.,.035)*.55
        +stars(p+vec2(0.,sc*.1)+par*.016,38.,7.,.03)*.75
        +stars(p+vec2(0.,sc*.2)+par*.03,20.,13.,.025);
 c+=mix(vec3(.75,.82,1.),vec3(1.,.93,.78),h(floor(p*38.)))*s*.55;
 /* vignette */
 float v=length((uv-vec2(.5,.52))*vec2(1.,1.15));
 c*=1.-.55*pow(v*1.2,2.6);
 c+=(h(gl_FragCoord.xy+fract(t))-.5)*.012;
 gl_FragColor=vec4(c,1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { document.documentElement.classList.add('no-aura'); cv.remove(); return; }
  gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'),
        uS = gl.getUniformLocation(pr, 'sc'), uM = gl.getUniformLocation(pr, 'm');

  const SCALE = Math.min(devicePixelRatio || 1, 1.5) * (innerWidth < 760 ? 0.6 : 0.62);
  let W = 0, H = 0;
  const size = () => {
    W = Math.max(2, Math.round(innerWidth * SCALE));
    H = Math.max(2, Math.round(innerHeight * SCALE));
    cv.width = W; cv.height = H;
    gl.viewport(0, 0, W, H);
  };
  size();
  addEventListener('resize', () => { size(); if (reduce) draw(performance.now()); }, { passive: true });

  let mx = innerWidth * 0.68, my = innerHeight * 0.35, tx = mx, ty = my, sc = 0, tsc = 0;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
  addEventListener('scroll', () => { tsc = scrollY / innerHeight; }, { passive: true });
  tsc = sc = scrollY / innerHeight;

  const t0 = performance.now() - 40000 * Math.random();
  function draw(now) {
    mx += (tx - mx) * 0.06; my += (ty - my) * 0.06; sc += (tsc - sc) * 0.08;
    gl.uniform2f(uR, W, H);
    gl.uniform1f(uT, (now - t0) / 1000);
    gl.uniform1f(uS, sc);
    gl.uniform2f(uM, mx * SCALE, (innerHeight - my) * SCALE);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // Software GL (no GPU) — keep one still frame instead of animating
  let soft = false;
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const name = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '';
    soft = /swiftshader|llvmpipe|software|basic render/i.test(name);
  } catch (e) {}
  if (reduce || soft) { draw(performance.now()); requestAnimationFrame(() => cv.classList.add('is-on')); return; }

  // Adaptive: if frames keep running long, settle into a still frame
  let last = 0, raf = 0, slow = 0, frames = 0;
  const loop = now => {
    raf = requestAnimationFrame(loop);
    if (now - last < 33) return;
    const gap = now - last;
    last = now; draw(now);
    if (++frames > 20 && frames < 200) { slow = gap > 70 ? slow + 1 : Math.max(0, slow - 1); if (slow > 25) { cancelAnimationFrame(raf); raf = -1; } }
  };
  document.addEventListener('visibilitychange', () => {
    if (raf === -1) return; if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(loop);
  });
  raf = requestAnimationFrame(loop);
  requestAnimationFrame(() => requestAnimationFrame(() => cv.classList.add('is-on')));
})();
