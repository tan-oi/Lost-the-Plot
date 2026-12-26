// looks.js: repaints whatever film is playing, live. It never touches the film itself.
(function () {
  const V = `#version 300 es
in vec2 a;out vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0,1);}`;
  const F = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform vec2 R;uniform float T;uniform int K;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+7.)*.3+n(p*4.3+3.)*.2;}
float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 S(vec2 p,float l){return textureLod(s,clamp(p/vec2(1280,720),.002,.998),l).rgb;}
float edge(vec2 p,float d){vec3 a=S(p+vec2(d,0),.6)-S(p-vec2(d,0),.6),b=S(p+vec2(0,d),.6)-S(p-vec2(0,d),.6);return sqrt(dot(a,a)+dot(b,b));}
// one set of engraved lines: thick where it is dark, gone where it is light
float hatch(vec2 p,float ang,float gap,float ink){float c=cos(ang),d=sin(ang);float y=(-d*p.x+c*p.y)+5.*(fb(p*.008)-.5)*2.;float x=abs(fract(y/gap)-.5)*2.;float w=ink+(n(p*.11)-.5)*.10;float aa=1.6*1280./R.x/gap;return smoothstep(1.-w+aa,1.-w-aa,x)*0.+smoothstep(1.-w-aa,1.-w+aa,x);}
void main(){
 vec2 p=vec2(u.x,1.-u.y)*vec2(1280,720);float k=floor(T*8.);
 vec2 b=vec2(n(p*.03+k*7.1),n(p*.03+k*3.7+50.))-.5;
 if(K==1){
  vec2 q=p+b*2.2;vec3 paper=vec3(.925,.905,.84)-.045*fb(p*.012)-.03*(h(floor(p*1.3))-.5),blk=vec3(.095,.085,.095);
  vec3 c=S(q,1.);float avg=L(S(vec2(640,360),9.));float day=smoothstep(.2,.45,avg);
  float t=L(S(q,1.6));t=mix(smoothstep(.02,.74,t),smoothstep(.12,.9,t),day);
  float ink=1.-t;
  float a=hatch(q,-.32,5.2,clamp(ink*1.12-.12,0.,1.));
  float x=hatch(q,.62,5.8,clamp((ink-.52)*1.35,0.,.85));
  float I=max(a*step(.13,ink),x);I=mix(I,1.,smoothstep(.88,.97,ink));
  float e=smoothstep(.16,.34,edge(q,1.3));float dark=smoothstep(.56,.72,1.-L(S(q,3.2))*mix(2.1,1.05,day));
  I=mix(I,1.-dark,e);I*=1.-smoothstep(.80,.93,L(S(q,.3)));
  vec3 col=mix(paper,blk,I);
  // the only colour allowed: fire, and things that glow in the dark
  vec3 f=S(q,.4),g=S(q,4.6);float yel=smoothstep(.55,.75,f.r)*smoothstep(.45,.6,f.g)*smoothstep(.2,.38,min(f.r,f.g)-f.b);
  float glow=smoothstep(.87,.95,L(f))*smoothstep(.02,.06,g.g-g.r)*smoothstep(.0,.04,g.g-g.b*.72)*(1.-day)*smoothstep(.12,.19,g.g)*step(p.y,470.);
  float m=max(yel,glow);col=mix(col,mix(vec3(.93,.33,.07),blk,e*yel*.8),m);
  // rough printed edge
  vec2 r=min(p,vec2(1280,720)-p);float bd=min(r.x,r.y)+(fb(p*.05)-.5)*9.;col=mix(paper,col,smoothstep(15.,16.5,bd));col=mix(col,blk,smoothstep(1.6,.4,abs(bd-16.)));
  o=vec4(col,1.);
 }else{
  k=floor(T*6.);vec2 j=(vec2(h(vec2(k,1.)),h(vec2(k,9.)))-.5)*1.1;vec2 q=p+j+(vec2(n(p*.09),n(p*.09+40.))-.5)*4.2;
  vec3 c=S(q,.5);
  float fr=dot(c,vec3(.62,.5,-.12)),sh=0.,hi=0.;
  for(int i=1;i<=5;i++){vec3 d=S(q-vec2(1.5,2.1)*float(i),1.);float df=dot(d,vec3(.62,.5,-.12))-fr;sh+=smoothstep(.05,.22,df)*(1.-float(i)*.13);}
  {vec3 d=S(q-vec2(1.5,1.9),.4);hi=smoothstep(.1,.3,fr-dot(d,vec3(.62,.5,-.12)));}
  float g=L(c);c=mix(vec3(g),c,.74);c=pow(c,vec3(.86))*vec3(1.03,.985,.88)+vec3(.035,.028,.012);
  // faded newsprint dots in the darker papers
  vec2 dp=mat2(.8,-.6,.6,.8)*p/5.;float dot_=smoothstep(.36,.26,length(fract(dp)-.5));c*=1.-.10*dot_*smoothstep(.75,.3,g);
  float fib=n(p*vec2(.9,.12)+floor(c.r*6.)*17.)*.5+n(p*vec2(.14,.8)+floor(c.g*6.)*11.)*.5;c*=.9+.2*fib;c*=.965+.07*h(floor(p*1.4));
  float cr=fb(p*.006+floor(g*5.)*9.);c*=.93+.14*cr;
  c*=1.-.115*sh;c=mix(c,vec3(.97,.95,.88),hi*.62);
  o=vec4(c,1.);
 }}`;
  globalThis.Looks = (cv) => {
    const G = cv.getContext("webgl2", { alpha: false, preserveDrawingBuffer: true });
    if (!G) return null;
    const P = G.createProgram();
    for (const [t, x] of [
      [G.VERTEX_SHADER, V],
      [G.FRAGMENT_SHADER, F],
    ]) {
      const z = G.createShader(t);
      G.shaderSource(z, x);
      G.compileShader(z);
      if (!G.getShaderParameter(z, G.COMPILE_STATUS)) throw Error(G.getShaderInfoLog(z));
      G.attachShader(P, z);
    }
    G.linkProgram(P);
    G.useProgram(P);
    G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer());
    G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW);
    const a = G.getAttribLocation(P, "a");
    G.enableVertexAttribArray(a);
    G.vertexAttribPointer(a, 2, G.FLOAT, false, 0, 0);
    G.bindTexture(G.TEXTURE_2D, G.createTexture());
    for (const [q, v] of [
      [G.TEXTURE_MIN_FILTER, G.LINEAR_MIPMAP_LINEAR],
      [G.TEXTURE_MAG_FILTER, G.LINEAR],
      [G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE],
      [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE],
    ])
      G.texParameteri(G.TEXTURE_2D, q, v);
    const U = (n) => G.getUniformLocation(P, n),
      r = U("R"),
      t = U("T"),
      k = U("K");
    return (src, time, look) => {
      G.viewport(0, 0, cv.width, cv.height);
      G.texImage2D(G.TEXTURE_2D, 0, G.RGB, G.RGB, G.UNSIGNED_BYTE, src);
      G.generateMipmap(G.TEXTURE_2D);
      G.uniform2f(r, cv.width, cv.height);
      G.uniform1f(t, time);
      G.uniform1i(k, look === "ink" ? 1 : 2);
      G.drawArrays(G.TRIANGLES, 0, 3);
    };
  };
})();

// puts a look over a player, with buttons to change it
(function () {
  const B = globalThis.B;
  if (!B) return;
  B.dress = (el, look) => {
    const cv = el.querySelector(".screen canvas"),
      rows = el.querySelectorAll(".row"),
      row = document.createElement("div"),
      over = document.createElement("canvas");
    let paint = null,
      at = 0,
      now = ["ink", "paper"].includes(look) ? look : "colour";
    over.className = "over";
    over.width = 1600;
    over.height = 900;
    try {
      paint = Looks(over);
    } catch (e) {
      console.error(e);
    }
    if (!paint) return;
    cv.after(over);
    row.className = "row";
    const lab = document.createElement("span");
    lab.className = "lab";
    lab.textContent = "look";
    row.append(lab);
    const bs = {};
    const mark = () => {
      for (const k in bs) bs[k].setAttribute("aria-pressed", k === now);
      over.style.display = now === "colour" ? "none" : "";
    };
    for (const k of ["colour", "ink", "paper"]) {
      const b = (bs[k] = document.createElement("button"));
      b.className = "chip";
      b.textContent = k;
      b.onclick = () => {
        now = k;
        mark();
      };
      row.append(b);
    }
    rows[rows.length - 1].after(row);
    mark();
    const tick = (n) => {
      requestAnimationFrame(tick);
      if (now === "colour" || n - at < 30 || document.hidden) return;
      at = n;
      paint(cv, n / 1000, now);
    };
    requestAnimationFrame(tick);
  };
})();
