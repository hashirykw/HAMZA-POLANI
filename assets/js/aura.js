/* Aura — the living background. A slow, domain-warped ink-smoke field lit by
   gold and copper, with drifting gold dust and a soft lamp that follows the
   pointer. Rendered at half resolution, capped at 30 fps, paused when hidden.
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
float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*n(p);p=R*p*2.02+3.1;a*=.5;}return v;}
float dust(vec2 p,float s,float sp,float seed){
 p*=s;p.y-=t*sp;p.x+=sin(p.y*.35+t*.15+seed)*.35;
 vec2 id=floor(p),g=fract(p)-.5;float k=h(id+seed);
 if(k>.16)return 0.;
 vec2 o=vec2(h(id+seed+3.1),h(id+seed+7.7))-.5;
 float d=length(g-o*.7);
 float tw=.55+.45*sin(t*(.6+k*5.)+k*60.);
 return smoothstep(.07,0.,d)*tw;}
void main(){
 vec2 uv=gl_FragCoord.xy/r;
 vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
 p.y-=sc*.18;
 float tt=t*.022;
 vec2 q=vec2(fbm(p*1.5+tt),fbm(p*1.5+vec2(5.2,1.3)-tt));
 vec2 w=vec2(fbm(p*1.5+2.3*q+vec2(1.7,9.2)+tt*1.4),fbm(p*1.5+2.3*q+vec2(8.3,2.8)-tt));
 float f=fbm(p*1.3+2.5*w);
 vec3 ink=vec3(.052,.038,.024);
 vec3 bronze=vec3(.24,.16,.075);
 vec3 gold=vec3(.78,.6,.3);
 vec3 copper=vec3(.5,.2,.07);
 vec3 c=ink;
 c=mix(c,bronze*.62,smoothstep(.38,.9,f)*.62);
 c=mix(c,copper*.55,smoothstep(.6,1.05,length(q))*.3);
 c+=gold*.06*pow(smoothstep(.5,1.,f*w.x*1.6),2.);
 c+=gold*smoothstep(.018,0.,abs(f-.56))*.035;
 vec2 mp=(m-.5*r)/r.y;
 c+=vec3(.55,.38,.16)*.075*exp(-6.*length(p+vec2(0.,sc*.18)-mp));
 float dd=dust(p+vec2(0.,sc*.05),9.,.05,1.3)*.55+dust(p+vec2(0.,sc*.12),16.,.08,8.1)*.35;
 c+=gold*dd*.55;
 float v=length((uv-vec2(.5,.48))*vec2(1.05,1.2));
 c*=1.-.62*pow(v*1.18,2.4);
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

  const SCALE = innerWidth < 760 ? 0.38 : 0.5;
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
