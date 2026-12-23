import { useEffect, useRef } from 'react';
const frag = `precision highp float;
uniform vec2 res; uniform float t; uniform vec2 m;
float h(vec2 p){
  float w = sin(p.x*2.1 + sin(p.y*1.7+t*.35)*1.6 + t*.2);
  w += .5*sin(p.y*3.3 - p.x*1.4 + sin(p.x*2.+t*.3) - t*.25);
  return w + .25*sin((p.x+p.y)*5. + w*2. + t*.4);
}
void main(){
  vec2 p = gl_FragCoord.xy/res.y*1.6 + m*.15;
  float e=.01, c=h(p);
  vec3 n = normalize(vec3(c-h(p+vec2(e,0.)), c-h(p+vec2(0.,e)), e*3.));
  vec3 l = normalize(vec3(.4,.6,.7));
  float d = max(dot(n,l),0.);
  float s = pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),24.);
  vec3 col = mix(vec3(.05,.01,.07), vec3(.30,.05,.22), d) + s*vec3(.55,.36,.32);
  gl_FragColor = vec4(col*.8,1.);
}`;

export default function Silk() {
  const ref = useRef();
  useEffect(() => {
    const cv = ref.current, gl = cv.getContext('webgl');
    if (!gl) return;
    const pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s);
    }
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(pr, n);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf, mx = 0, my = 0, x = 0, y = 0;
    const move = e => { mx = e.clientX / innerWidth - .5; my = .5 - e.clientY / innerHeight; };
    const draw = now => {
      const w = innerWidth >> 1, ht = innerHeight >> 1; // half resolution saves battery
      if (cv.width !== w || cv.height !== ht) { cv.width = w; cv.height = ht; gl.viewport(0, 0, w, ht); }
      x += (mx - x) * .04; y += (my - y) * .04;
      gl.uniform2f(u('res'), w, ht); gl.uniform2f(u('m'), x, y); gl.uniform1f(u('t'), now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    addEventListener('pointermove', move);
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); };
  }, []);
  return <canvas ref={ref} className="silk" aria-hidden="true" />;
}
