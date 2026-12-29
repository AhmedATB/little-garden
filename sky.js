const air=document.getElementById('air'),pen=air.getContext('2d'),tau=2*Math.PI,rand=Math.random,
reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W,H,ratio,stars=[],dust=[],sparks=[],shoots=[],last=0,nextShot=2,nextBurst=0,entered=0,letters=[],fireFrame=0;
function point(c,x,y,r){c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function makeName(){
 const buf=document.createElement('canvas');buf.width=660;buf.height=385;
 const b=buf.getContext('2d');b.textAlign='center';b.font='305px Ink';b.fillStyle='#fff';b.fillText('زينب',330,264)
 const data=b.getImageData(0,0,660,385).data;letters=[];
 for(let y=0;y<385;y+=4)for(let x=0;x<660;x+=4)if(data[(y*660+x)*4+3]>90)letters.push([x-330,y-182,rand()*tau,rand()])
}
function resizeSky(){
 // Match the actual clipped stage (including changes to mobile browser chrome)
 // rather than a stale browser/layout viewport that can grow during animations.
 const box=air.getBoundingClientRect(),w=Math.max(1,Math.round(box.width)),h=Math.max(1,Math.round(box.height)),r=Math.min(devicePixelRatio||1,2);
 if(w===W&&h===H&&r===ratio)return;
 const oldW=W||w,oldH=H||h;
 W=w;H=h;ratio=r;air.width=Math.round(W*ratio);air.height=Math.round(H*ratio);pen.setTransform(ratio,0,0,ratio,0,0)
 if(oldW!==W||oldH!==H){for(const p of sparks){p.x*=W/oldW;p.y*=H/oldH}shoots=shoots.map(([x,y,start])=>[x*W/oldW,y*H/oldH,start])}
 stars=Array.from({length:Math.min(190,W/5)},()=>[rand()*W,rand()*.64*H,rand()*1.3+.25,rand()*tau])
 dust=Array.from({length:Math.min(68,W/10)},()=>[rand()*W,rand()*H,rand()*2+.55,rand()*6])
}
function glint(c,x,y,r){
 c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y,x,y-r*1.4);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r*1.4);c.quadraticCurveTo(x,y,x-r,y);c.fill()
}
const glow=document.createElement('canvas');glow.width=glow.height=80;
{let c=glow.getContext('2d'),g=c.createRadialGradient(40,40,0,40,40,40);g.addColorStop(0,'#ffdc8fe6');g.addColorStop(.2,'#ffb94388');g.addColorStop(1,'#ff902000');c.fillStyle=g;c.fillRect(0,0,80,80)}
function sprinkle(x,y,n=23,speed=85,col='#ffdb8c',fire=false){
 if(reduce)return;
 for(let i=0;i<n;i++){
 let a=(i+rand())*tau/n,v=speed*(fire?.65+rand()*.35:rand()),life=(fire?1.45:.55)+rand()*.7;
 sparks.push({x,y,dx:Math.cos(a)*v,dy:Math.sin(a)*v,life,max:life,col:rand()>.35?col:'#fff3cf',fire,r:rand()*1.6+.7})
 }
 if(sparks.length>950)sparks.splice(0,sparks.length-950)
}
function burst(x,y){sprinkle(x,y,87,Math.min(W,H)*(.18+rand()*.19),['#ffc870','#ff94bd','#b0baff','#7affdd'][Math.floor(rand()*4)],true)}
function updateSky(ms){
 requestAnimationFrame(updateSky)
 const t=ms/1000;if(t-last<(reduce?.16:.023))return;
 const dt=Math.min(t-last,.055),screen=document.body.dataset.screen;
 last=t;pen.clearRect(0,0,W,H);pen.globalCompositeOperation='lighter';
 pen.fillStyle='#ffedc0'
 for(const [x,y,r,f] of stars){
 pen.globalAlpha=reduce?.68:.53+.42*Math.sin(t*(r+.25)+f)
 if(r>1.44)glint(pen,x,y,r*2.35);else point(pen,x,y,r*.78)
 }
 for(const [x,y,r,f] of dust){
 let a=x+Math.cos(t*.4+f)*18,b=reduce?y:H-((y+t*(7+r*4))%H);
 pen.globalAlpha=.42+.32*Math.cos(t*1.55+f);pen.drawImage(glow,a-r*6,b-r*6,r*12,r*12);point(pen,a,b,r*.72)
 }
 if(!reduce&&t>nextShot){nextShot=t+4+rand()*5;shoots.push([W*(.24+rand()*.8),rand()*.17*H,t])}
 shoots=shoots.filter(([x,y,start])=>{
 const u=t-start;if(u>1.3)return false;
 let a=x-u*245,b=y+u*146,g=pen.createLinearGradient(a,b,a+120,b-71)
 g.addColorStop(0,'#ffefc4');g.addColorStop(1,'#fed89a00');pen.strokeStyle=g;pen.globalAlpha=Math.sin(u*Math.PI/1.3);pen.lineWidth=1.2;pen.beginPath();pen.moveTo(a,b);pen.lineTo(a+120,b-71);pen.stroke();glint(pen,a,b,3);return true
 })
 if(screen==='eve'&&typeof festivalFrame==='function')festivalFrame(t,pen)
 if(screen==='sky'){
 if(!reduce&&t>nextBurst){nextBurst=t+.74+rand()*.65;burst((fireFrame++%2?.78:.22)*W+(.5-rand())*W*.22,(.09+rand()*.33)*H)}
 let u=reduce?1:Math.min(1,Math.max(0,(t-entered-.18)/1.8)),e=1-(1-u)**3,scale=Math.min(W*.90/660,H*.37/385),cy=H*(W>H?.263:.31);
 pen.fillStyle='#ffdd94'
 for(let [x,y,f,q] of letters){
 const a=W/2+x*scale*e+(1-e)*Math.sin(f)*W*.45,b=cy+y*scale*e+(1-e)*H*q*.56
 pen.globalAlpha=u*(.77+.22*Math.cos(f+t*3));point(pen,a,b,scale*(1.95+q*1.34));
 if(q>.95)pen.drawImage(glow,a-11,b-11,22,22)
 }
 }
 sparks=sparks.filter(p=>{
 p.life-=dt;if(p.life<=0)return false
 let drag=Math.exp(-1.49*dt);p.dx*=drag;p.dy=p.dy*drag+dt*(p.fire?72:46);p.x+=p.dx*dt;p.y+=p.dy*dt;
 pen.globalAlpha=Math.min(1,p.life*1.6);pen.fillStyle=p.col;
 if(p.fire){pen.lineWidth=p.r*.73;pen.strokeStyle=p.col;pen.beginPath();pen.moveTo(p.x,p.y);pen.lineTo(p.x-p.dx*.047,p.y-p.dy*.047);pen.stroke();point(pen,p.x,p.y,p.r*.67)}
 else glint(pen,p.x,p.y,p.r*1.8)
 return true})
 pen.globalAlpha=1;pen.globalCompositeOperation='source-over'
}
resizeSky();
let skyResizeFrame=0;
function scheduleSkyResize(){if(skyResizeFrame)return;skyResizeFrame=requestAnimationFrame(()=>{skyResizeFrame=0;resizeSky()})}
window.addEventListener('resize',scheduleSkyResize);
window.visualViewport?.addEventListener('resize',scheduleSkyResize);
window.addEventListener('orientationchange',scheduleSkyResize);
if(typeof ResizeObserver==='function')new ResizeObserver(scheduleSkyResize).observe(air);
requestAnimationFrame(updateSky);
let trailTime=0;document.addEventListener('pointermove',e=>{if(performance.now()-trailTime<37||['note','letter'].includes(document.body.dataset.screen))return;trailTime=performance.now();sprinkle(e.clientX,e.clientY,2,26)})
