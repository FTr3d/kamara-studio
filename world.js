/* Original procedural landscape. No external graphics dependency. */
(() => {
  const canvas = document.getElementById('scene');
  const environment = document.querySelector('.environment');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, dawn = 0, targetDawn = 0, raf = 0;
  let pointer = [0, 0], smooth = [0, 0], elapsed = 0, last = 0, hidden = false;
  const state = { setPaused(value) { paused = value; last = 0; drawOnce(); }, setDawn(value) { targetDawn = value; environment.classList.toggle('dawn', value === 1); drawOnce(); } };
  window.kamaraWorld = state;
  let gl, gpuReady = false;
  try { gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: false }); } catch (_) { return; }
  if (!gl) return;
  const vertex = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
  const fragment = `precision highp float;
  uniform vec2 resolution;
  uniform vec2 pointer;
  uniform float time;
  uniform float dawn;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
  float terrain(vec2 p){float n=noise(p*.4)*.4+noise(p*1.4)*.12+noise(p*4.)*.025;return n*.25-.25;}
  vec2 geometry(vec3 p){
    vec3 q=p-vec3(.2,1.5,0.);q.xz=rot(.32+sin(time*.1)*.08)*q.xz;q.xy=rot(-.12)*q.xy;
    q.x*=1.08;
    vec2 ring=vec2(length(q.xy)-1.26,q.z);float d=length(ring)-.18;
    d+=sin(atan(q.y,q.x)*9.+time*.15)*.008;
    vec3 orb=p-vec3(-2.25,.54,.4);float sphere=length(orb)-.45;
    vec3 cube=p-vec3(2.7,.7,-.9);cube.xz=rot(.5)*cube.xz;
    vec3 b=abs(cube)-vec3(.16,.9,.18);float box=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.);
    float rock=length((p-vec3(-3.4,-.02,-2.))*vec3(.55,1.8,.7))-.7;
    return vec2(min(d,min(sphere,min(box,rock))),2.);
  }
  vec2 scene(vec3 p){vec2 g=geometry(p);float water=p.y-terrain(p.xz);return water<g.x?vec2(water,1.):g;}
  vec2 trace(vec3 ro,vec3 rd){float t=.02;float mat=0.;for(int i=0;i<85;i++){vec2 h=scene(ro+rd*t);if(h.x<.0025){mat=h.y;break;}t+=h.x*.78;if(t>28.)break;}return vec2(t,mat);}
  vec3 normal(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(scene(p+e.xyy).x-scene(p-e.xyy).x,scene(p+e.yxy).x-scene(p-e.yxy).x,scene(p+e.yyx).x-scene(p-e.yyx).x));}
  vec3 sky(vec3 rd){
    float h=clamp(rd.y*.8+.4,0.,1.);
    vec3 horizon=mix(vec3(.18,.28,.29),vec3(.40,.28,.23),dawn);
    vec3 top=mix(vec3(.025,.065,.085),vec3(.075,.07,.10),dawn);
    vec3 color=mix(horizon,top,pow(h,.6));
    float cloud=noise(rd.xz/(abs(rd.y)+.35)*3.+vec2(time*.008,0.));
    color+=cloud*.025;
    float sun=pow(max(0.,dot(rd,normalize(vec3(3.,.5,-7.)))),350.);
    color+=mix(vec3(.3,.42,.34),vec3(1.,.5,.24),dawn)*sun*.7;
    float haze=exp(-abs(rd.y+.025)*16.);color+=haze*mix(vec3(.10,.16,.15),vec3(.17,.08,.06),dawn);
    return color;
  }
  vec3 metal(vec3 p,vec3 n,vec3 rd){
    vec3 r=reflect(rd,n);vec3 color=sky(r)*1.4;
    float streak=pow(max(0.,dot(r,normalize(vec3(-3.,4.,2.)))),5.);
    color+=streak*mix(vec3(.50,.67,.60),vec3(.83,.59,.39),dawn);
    float strip=pow(1.-abs(sin(r.x*3.5+r.z)),28.);
    color+=strip*vec3(.16,.22,.2);
    float fres=pow(1.-max(0.,dot(n,-rd)),3.);
    color+=fres*mix(vec3(.09,.19,.18),vec3(.25,.13,.08),dawn);
    color*=.65+.35*clamp(p.y*.5,0.,1.);
    color+=pow(max(0.,dot(n,normalize(vec3(-2.,4.,4.)))),25.)*.3;
    return color;
  }
  void main(){
    vec2 uv=(gl_FragCoord.xy*2.-resolution)/resolution.y;
    vec3 ro=vec3(.1+pointer.x*.35,1.35+pointer.y*.12,6.4);
    vec3 target=vec3(.1,1.2,0.);
    vec3 fw=normalize(target-ro),rt=normalize(cross(fw,vec3(0,1,0))),up=cross(rt,fw);
    float fov=resolution.x<resolution.y?.70:.54;
    vec3 rd=normalize(fw+fov*(uv.x*rt+uv.y*up));
    vec3 color=sky(rd);vec2 hit=trace(ro,rd);
    if(hit.y>0.){
      vec3 p=ro+rd*hit.x;vec3 n=normal(p);
      if(hit.y>1.5){color=metal(p,n,rd);}
      else{
        float ripple=sin(p.x*13.+p.z*8.+time*.3)*sin(p.z*14.-time*.2);
        n=normalize(n+vec3(ripple*.013,0.,ripple*.02));vec3 reflected=reflect(rd,n);
        vec3 reflection=sky(reflected);float t=.06;
        for(int j=0;j<42;j++){vec3 rpos=p+reflected*t;float d=geometry(rpos).x;if(d<.008){reflection=metal(rpos,normal(rpos),reflected)*.7;break;}t+=max(d*.8,.02);if(t>12.)break;}
        float fres=.12+.65*pow(1.-max(dot(n,-rd),0.),4.);
        vec3 base=mix(vec3(.028,.065,.07),vec3(.075,.055,.05),dawn);
        color=mix(base,reflection,fres);
        float detail=noise(p.xz*60.)*.018;color+=detail;
        float shadow=1.-exp(-length(p.xz-vec2(.2,0.))*.65);color*=.55+.45*shadow;
      }
      float fog=1.-exp(-hit.x*.035);color=mix(color,sky(rd),fog);
    }
    color=pow(max(color,vec3(0.)),vec3(.86));
    color+=(hash(gl_FragCoord.xy)-.5)*.012;
    gl_FragColor=vec4(color,1.);
  }`;
  function compile(type, source) { const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { console.warn('Landscape unavailable:', gl.getShaderInfoLog(shader)); gl.deleteShader(shader); return null; } return shader; }
  const vs = compile(gl.VERTEX_SHADER, vertex), fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) return;
  const program = gl.createProgram(); gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a'); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries(['resolution','pointer','time','dawn'].map(n=>[n,gl.getUniformLocation(program,n)]));
  gpuReady = true;
  function resize() { const r = canvas.getBoundingClientRect(); const scale = Math.min(devicePixelRatio || 1, 1.25) * (r.width < 650 ? .8 : .85); canvas.width = Math.round(r.width*scale); canvas.height = Math.round(r.height*scale); gl.viewport(0,0,canvas.width,canvas.height); drawOnce(); }
  function render(stamp) {
    raf=0;if(hidden)return;
    if(!paused&&last)elapsed+=Math.min((stamp-last)/1000,.05);last=stamp;
    const prevDawn=dawn;dawn+=(targetDawn-dawn)*.055;if(Math.abs(targetDawn-dawn)<.001)dawn=targetDawn;
    smooth[0]+=(pointer[0]-smooth[0])*.045;smooth[1]+=(pointer[1]-smooth[1])*.045;
    gl.uniform2f(uniforms.resolution,canvas.width,canvas.height);gl.uniform2f(uniforms.pointer,smooth[0],smooth[1]);gl.uniform1f(uniforms.time,elapsed);gl.uniform1f(uniforms.dawn,dawn);gl.drawArrays(gl.TRIANGLES,0,6);
    document.body.classList.add('webgl-ready');
    if(!paused||prevDawn!==dawn)raf=requestAnimationFrame(render);
  }
  function drawOnce(){if(gpuReady&&!raf&&!hidden)raf=requestAnimationFrame(render);}
  window.addEventListener('resize',resize);
  window.addEventListener('pointermove',e=>{if(!paused){pointer=[e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2];drawOnce();}},{passive:true});
  document.addEventListener('visibilitychange',()=>{hidden=document.hidden;last=0;if(hidden){cancelAnimationFrame(raf);raf=0;}else drawOnce();});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();gpuReady=false;cancelAnimationFrame(raf);document.body.classList.remove('webgl-ready');});
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  resize();
})();
