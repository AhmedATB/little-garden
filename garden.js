/* Flower heads are separate from the rotating stems. The print renderer uses this same arrangement. */
const choices=[
 ['#fff6d3','#ffbd56','#dd5b26','العسلي','أتمنّالج خبر حلو، تظلّين تعيدين قرايته وتبتسمين.'],
 ['#ffdeec','#ff85a9','#aa2456','الوردي','أتمنّالج ضحكة طويلة، تنسين بنصّها شنو چان يضحّكج.'],
 ['#f2e6ff','#bd96ff','#7437a0','البنفسجي','أتمنّالج يوم عادي، يصير من أحلى ذكرياتج بلا أي تخطيط.'],
 ['#fffdef','#fff2cb','#cc945d','اللؤلؤي','أتمنّى كل مرّة تفرحين، تلتفتين وتلگين أحد فرحان لفرحتج.'],
 ['#e3fbff','#76d9fa','#327ba7','السماوي','أتمنّى تجي لحظة تگولين بيها «هاي اللي چنت أحلم بيها!»']
]
const flowersArt={}
function sprig(c,x,y,sz,index,angle=0){
 const tile=flowersArt.blooms
 c.save();c.translate(x,y);c.rotate(angle)
 if(tile&&tile.width){
   c.drawImage(tile,(index%3)*512,Math.floor(index/3)*512,512,512,-sz*.5,-sz*.5,sz,sz)
 }else{
   let v=choices[index]
   for(let l=0;l<16;l++){
     c.rotate(Math.PI/8);c.fillStyle=v[1];c.strokeStyle=v[0];c.beginPath()
     c.ellipse(0,-sz*.22,sz*.11,sz*.2,0,0,Math.PI*2);c.fill();c.stroke()
   }
   c.fillStyle='#ffcc5e';c.beginPath();c.arc(0,0,sz*.13,0,Math.PI*2);c.fill()
 }
 c.restore()
}
function bouquet(c,w,h,t,spin,still=false,order=picked){
 const unit=Math.min(w/600,h/570),s=Math.sin(spin),co=Math.cos(spin)
 c.save();c.translate(w/2,h/2);c.scale(unit,unit)
 const heads=order.map((idx,i)=>{
 const [x,y,z]=[[0,-142,0],[-102,-43,42],[106,-35,49]][i]
 const k=still||reduce?1:Math.max(0,Math.min(1,(t-growing[i])/1.1)),v=1-(1-k)**3
 const X=x*co+z*s,Y=140+(y-140)*v,Z=z*co-x*s
 return {idx,i,X,Y,Z,k,v}
 }).sort((a,b)=>a.Z-b.Z)
 let first=heads.find(x=>x.i===0),base=first?first.v:0
 if(base>0){
 c.save();c.translate(0,135);c.scale((.82+.18*co)*base,base);c.rotate(-s*.09);c.translate(0,-135)
 if(flowersArt.base?.width)c.drawImage(flowersArt.base,-282,-268,564,564)
 else{c.strokeStyle='#76ad78';c.lineWidth=4;for(let f of heads){c.beginPath();c.moveTo(0,210);c.lineTo(f.X,f.Y);c.stroke()}}
 c.restore()
 const accents=[]
 for(let {X,Y,Z,k,v,idx,i} of heads){
 if(k===0)continue
 const size=(.13+.87*Math.sin(k*1.57))*v*(1+Z*.0011),
       x=X*v,y=Y,tilt=x*.0015+.08*s+(1-v)*1.4
 c.save()
 c.globalAlpha=v
 sprig(c,x,y,size*(i?191:211),idx,tilt)
 c.restore()
 accents.push([x+(i===1?-1:1)*(i===0?124:50)*co*size,y+(i===0?14:63),size*(i===0?64:70),idx,tilt-.6])
 if(i===0)accents.push([-117*co*size+x,y+1,53*size,3,tilt-.36])
 }
 for(const b of accents)sprig(c,...b)
 }
 c.restore()
}
let picked=[],angle=0,growing=[],gardenFrame=0
function arrange(){
 let cv=document.getElementById('flowers'),c=cv.getContext('2d'),down=null,base=0,time=-10
 cv.width=1080;cv.height=1026
 cv.onpointerdown=e=>{down=e.clientX;base=angle;cv.setPointerCapture(e.pointerId)}
 cv.onpointermove=e=>{if(down!==null)angle=Math.max(-.74,Math.min(.74,base+(e.clientX-down)/cv.clientWidth*2.2))}
 cv.onlostpointercapture=()=>down=null
 function tick(ms){
 if(!cv.isConnected)return
 gardenFrame=requestAnimationFrame(tick)
 if(!picked.length)return
 let t=ms/1e3;if(t-time<(down===null?.045:.018))return;time=t
 if(down===null)angle*=.93
 if(reduce&&Math.abs(angle)<.002&&cv.dataset.done===String(picked.length)&&flowersArt.base?.width&&flowersArt.blooms?.width)return
 c.clearRect(0,0,cv.width,cv.height)
 bouquet(c,cv.width,cv.height,t,angle+(reduce?0:Math.sin(t*.68)*.105))
 cv.dataset.done=Math.abs(angle)<.002?picked.length:''
 }
 gardenFrame=requestAnimationFrame(tick)
}
if(typeof module!=='undefined'&&module.exports)module.exports={bouquet,choices,flowersArt}
else {
 for(const [k,url] of [['blooms','florals.webp'],['base','fern.webp']]){
  const a=new Image();a.onload=()=>{flowersArt[k]=a;const flower=document.getElementById('flowers');if(flower)flower.dataset.done=''}
  a.src=url
 }
}
