// people from the kit, printed and cut out the UPI way
// skin is printed grey, so grey hair and beards must be darker, or nobody sees them
B.PEOPLE.hairColour.grey='#6E6A74';
const pcache=new Map();
function person(key,w,h,ox,oy,draw,ink){if(pcache.has(key)){const v=pcache.get(key);pcache.delete(key);pcache.set(key,v);return v}if(pcache.size>KEEP)pcache.delete(pcache.keys().next().value);const S=SHARP,b=13,Pd=b+7,a=mk((w+2*Pd)*S,(h+2*Pd)*S),c=a.getContext('2d',{willReadFrequently:true});c.scale(S,S);c.translate(Pd+ox,Pd+oy);
 const G=B.g,Q=B.quality;B.g=c;B.quality=S;draw();B.g=G;B.quality=Q;
 const im=c.getImageData(0,0,a.width,a.height),d=im.data,per=6.4*S/1.5,k=TAU/per*.7071,wv=wave(k,a.width+a.height);
 for(let y=0,i=0;y<a.height;y++)for(let x=0;x<a.width;x++,i+=4){if(d[i+3]<8)continue;const r=d[i]/255,q=d[i+1]/255,bb=d[i+2]/255,mx=Math.max(r,q,bb),mn=Math.min(r,q,bb),D=mx-mn,L=.3*r+.59*q+.11*bb;let hue=0;if(D>.001)hue=mx===r?((q-bb)/D*60+360)%360:mx===q?120+(bb-r)/D*60:240+(r-q)/D*60;
  const s=.5+.25*(wv[x+y]+wv[x>y?x-y:y-x]),grey=(hue>5&&hue<41&&!(hue<17&&D/mx>.6&&L>.18&&L<.38))||D<.12,flesh=grey&&D>.16&&L>.3,u=flesh?cl(.6+(L-.3)*.72):cl((L-.13)*1.45);
  if(grey){let ink=cl(((1-u)*1.1-s)*3.2+.5);ink=ink*.84+(1-u)*.16;d[i]=250-ink*230;d[i+1]=246-ink*228;d[i+2]=236-ink*222}
  else{const ii=cl((cl((.46-L)*1.7)-s)*3+.5)*.6;[r,q,bb].forEach((v,j)=>d[i+j]=cl(cl(L+(v-L)*1.7)*1.28*(1-ii))*255)}
  d[i+3]=d[i+3]>110?255:0}
 if(ink)for(let i=0;i<d.length;i+=4)if(d[i+3]){d[i]=23;d[i+1]=21;d[i+2]=15}
 c.putImageData(im,0,0);
 let x0=a.width,y0=a.height,x1=0,y1=0;for(let y=0,i=3;y<a.height;y++)for(let x=0;x<a.width;x++,i+=4)if(d[i]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}const e=Math.ceil((b+3)*S);x0=Math.max(0,x0-e);y0=Math.max(0,y0-e);x1=Math.min(a.width,x1+e);y1=Math.min(a.height,y1+e);const cw=Math.max(1,x1-x0),ch=Math.max(1,y1-y0);
 const sil=mk(cw,ch),sc=sil.getContext('2d'),z=.4,sw=Math.ceil(cw*z),sg=Math.ceil(ch*z),m0=mk(sw,sg),m1=mk(sw,sg),c0=m0.getContext('2d'),c1=m1.getContext('2d');c0.drawImage(a,x0,y0,cw,ch,0,0,sw,sg);for(let i=0;i<20;i++){const t=i*TAU/20,R=b*S*z*(.86+.2*((i*7)%5)/5);c1.drawImage(m0,Math.cos(t)*R,Math.sin(t)*R)}sc.drawImage(m1,0,0,sw,sg,0,0,cw,ch);sc.globalCompositeOperation='source-in';
 const sh=m1;c1.globalCompositeOperation='source-in';c1.fillStyle='#000';c1.fillRect(0,0,sw,sg);sc.fillStyle='#FBF7EC';sc.fillRect(0,0,cw,ch);sc.globalCompositeOperation='source-over';sc.drawImage(a,x0,y0,cw,ch,0,0,cw,ch);
 const o={im:sil,sh,w:w+2*Pd,h:h+2*Pd,cx:x0/S,cy:y0/S,cw:cw/S,ch:ch/S};pcache.set(key,o);return o}
const bg=f=>{g.fillStyle=f;g.fillRect(0,0,W,H)};
const cam=(x,y,z,r,fn)=>{g.save();g.translate(960,540);g.rotate(r);g.scale(z,z);g.translate(-x,-y);fn();g.restore()};
const dots=(cx,cy,R,f,p=26)=>{g.fillStyle=f;for(let y=-R;y<=R;y+=p)for(let x=-R;x<=R;x+=p){const X=x+((Math.round((y+R)/p))&1?p/2:0),d=Math.hypot(X,y)/R;if(d<1){g.beginPath();g.arc(cx+X,cy+y,p*.52*(1-d),0,TAU);g.fill()}}};
const drop=(s,t,a,x,y,z=1,r=0,d=.32)=>{ev('thup',a+.13,x);const p=pr(t,a,a+d);if(p<=0)return;g.save();g.globalAlpha=cl(pr(t,a,a+.1));put(s,x,y+(1-out(p))*-90,z*lerp(1.35,1,out(p)),r+(1-out(p))*.12);g.restore()};
const kick=(t,...at)=>at.reduce((s,a)=>s+(t>=a&&t<a+.35?Math.exp(-(t-a)*12)*Math.sin((t-a)*60):0),0);
const label=(x,y,z,r,s,f=INK,c='#fff',size=62)=>{g.font=`800 ${size}px LF`;const w=g.measureText(s).width+size*1.1;on(x,y,z,r,()=>{g.save();g.translate(6,9);pl(g,[[-w/2,-size*.78],[w/2+4,-size*.82],[w/2,size*.76],[-w/2-5,size*.8]],'rgba(0,0,0,.22)');g.restore();pl(g,[[-w/2,-size*.78],[w/2+4,-size*.82],[w/2,size*.76],[-w/2-5,size*.8]],f);tx(g,s,0,size*.05,`800 ${size}px LF`,c)})};
const say=(s,x,y,z,r,c=INK)=>on(x,y,1,r,()=>tx(g,s,0,0,`700 ${z}px CV`,c));
