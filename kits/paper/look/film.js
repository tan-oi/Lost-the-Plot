// puts the scenes one after another
const STORY=FILM.scenes,hasVoice=STORY.some(o=>o.voice);const Z=[];let acc=0;STORY.forEach(o=>{Z.push(acc);acc+=o.s});
function draw(T,{words=true}={}){const q=Math.floor(T*15+1e-6)/15;let i=STORY.length-1;while(i>0&&T<Z[i]-1e-6)i--;OFF=Z[i];const o=STORY[i],t=Math.max(0,T-Z[i]);g.setTransform(Q,0,0,Q,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';LAY[o.lay](t,q,o,o.s);g.setTransform(Q,0,0,Q,0,0);g.globalAlpha=1;if(o.say&&words)caps(t,o.say);
 for(let k=1;k<Z.length;k++){const p=pr(T,Z[k]-.3,Z[k]);if(p>0&&p<1){const x=lerp(W+80,-80,io(p)),r=seed(k*51),P=[];for(let j=0;j<=26;j++)P.push([x+(r()-.5)*44,j*H/26]);P.push([W+200,H],[W+200,0]);g.save();g.translate(-16,0);pl(g,P,'#FBF7EC');g.restore();pl(g,P,STORY[k].bg)}}
 g.globalCompositeOperation='multiply';g.drawImage(A.tex[Math.floor(T*6)%2],0,0);g.globalCompositeOperation='source-over';
 // with a voice, the picture goes dark together with the music
 if(hasVoice&&acc-T<.5){g.globalAlpha=1-Math.max(0,acc-T)/.5;g.fillStyle='#17150F';g.fillRect(0,0,W,H);g.globalAlpha=1}}

const ready=(async()=>{await Promise.all(['900 40px PF','italic 900 40px PF','800 40px LF','700 40px LF','700 40px CV','400 40px SE'].map(f=>document.fonts.load(f,'aA1')));build();const names=Object.keys(FILM.cast),shots=[];for(let i=0;i<names.length;i+=4)shots.push({shot:'far',place:'road',people:names.slice(i,i+4)});for(const p of B.film({title:'x',look:'paper',cast:FILM.cast,shots}).shots.flatMap(s=>s.people))if(names.includes(p.who)&&!WHO[p.who]){p.holds=null;p.holdsRaw=null;p.unknown=0;WHO[p.who]=p}})();
// draw one moment. canvas = what to show, seconds = how long the film is
return{canvas:cv,seconds:acc,starts:Z,ready,draw,sounds:()=>{EV.clear();STORY.forEach((o,i)=>draw(Z[i]+o.s-.35));STORY.forEach((o,i)=>draw(Z[i]+.01));return[...EV.values()]}};
