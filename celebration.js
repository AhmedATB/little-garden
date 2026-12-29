'use strict'

// These scenes use the gift's single navigation queue. Leaving a scene
// stops its timers, audio ramps and canvas loop, including on replay.
const midnightTrack=document.getElementById('midnight')
let openingInProgress=false, rainFrame=0, volumeFrame=0
let rockets=[]
function leaveCelebration(){
 cancelAnimationFrame(rainFrame)
 cancelAnimationFrame(volumeFrame)
 openingInProgress=false
 document.body.classList.remove('dawn','midnight')
 rockets=[]
 score.muted=false
 if(!midnightTrack.paused)midnightTrack.pause()
 score.volume=.51
}
function scoreTo(target,ms){
 cancelAnimationFrame(volumeFrame)
 const start=performance.now(),from=score.volume
 function ramp(now){
  const k=Math.min(1,Math.max(0,(now-start)/ms))
  score.volume=from+(target-from)*(.5-.5*Math.cos(k*Math.PI))
  if(k<1)volumeFrame=requestAnimationFrame(ramp)
 }
 volumeFrame=requestAnimationFrame(ramp)
}
// The date is part of the illustration, not a lock: the gift opens on any day.
function timepiece(){
 const marks=Array.from({length:60},(_,i)=>'<path d="M180 22v'+(i%5===0?12:4)+'" stroke-width="'+(i%5===0?1.65:.9)+'" transform="rotate('+(6*i)+' 180 180)"/>').join('')
 const ornament='<path d="M180 4l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" fill="#fff0b0" stroke="none"/>'
 const quarters=[0,90,180,270].map(d=>'<g transform="rotate('+d+' 180 180)">'+ornament+'</g>').join('')
 return '<svg class="clockwork" viewBox="0 0 360 360" aria-hidden="true">'+
 '<defs><linearGradient id="wire" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#be7749"/><stop offset=".26" stop-color="#fff8cb"/><stop offset=".48" stop-color="#e69a55"/><stop offset=".75" stop-color="#fff1af"/><stop offset="1" stop-color="#ba6f3f"/></linearGradient></defs>'+
 '<g stroke="url(#wire)"><circle cx="180" cy="180" r="167" stroke-width=".75"/><circle cx="180" cy="180" r="161" stroke-width="1.6"/><circle cx="180" cy="180" r="141" stroke-width=".75" opacity=".8"/></g>'+
 '<g stroke="#ffe6ae" opacity=".82">'+marks+'</g>'+quarters+
 '<circle class="chronoArc" cx="180" cy="180" r="164" pathLength="100" transform="rotate(-90 180 180)" stroke="#fff4ba" stroke-width="2" stroke-dasharray="100"/>'+
 '<g class="orbit"><circle cx="180" cy="13" r="3.6" fill="#ffefb4" stroke="none"/><circle cx="180" cy="347" r="2" fill="#ffdc95" stroke="none"/></g>'+
 '<path class="dialMoon" fill="url(#wire)" stroke="none" d="M189 59a19 19 0 1 0 9 29a17.7 17.7 0 1 1-9-29Z"/>'+
 '<path class="dialMoon" fill="#fff2ba" stroke="none" d="M194 59q1 10 8 11-7 1-8 10-1-9-8-10 7-1 8-11"/>'+
 '<g class="dialStar" stroke="#eec58b" stroke-width="1"><path d="M142 273q24 6 30 0m16 0q8 6 30 0"/></g>'+
 '<path class="dialStar" d="M180 260q1 13 9 14-8 1-9 13-1-12-9-13 8-1 9-14" fill="#fff1b6" stroke="none"/></svg>'
}
function prologue(){
 picked=[];growing=[];angle=0
 page('eve','<section class="midnightScene"><div class="face">'+timepiece()+
 '<div class="dialTitle"><h1>زينب</h1><p>٣٠ كانون الأوّل</p></div><div id="seconds" aria-hidden="true"></div></div>'+
 '<div id="invitation"><p>صارلي أشهر أنتظر هاليوم.</p>'+btn('نبدي العدّ؟','begin','star')+'</div>'+
 '<div class="midnightWords" hidden><p>هواي ناس تعدّ الأيام لراس السنة…</p><p>وآني من قبل كم شهر،<br>چنت أعدّها لعيد ميلادج <em>إنتِ.</em></p></div>'+
 '<button id="jump" class="ghost" hidden>تخطّي</button></section>')
 const scene=$('.midnightScene'),counter=$('#seconds'),words=$('.midnightWords'),jump=$('#jump')
 function openNow(){
  if(busy)return
  hush('paper')
  change(start)
 }
 jump.onclick=openNow
 function illuminate(x,y,style) {
   if(busy||reduce)return
   festivalBurst(x,y,style)
 }
 function message(){
  scene.classList.add('lit')
  document.body.classList.add('midnight')
  scene.querySelector('.face').setAttribute('aria-hidden','true')
  counter.textContent=''
  words.hidden=false
  jump.textContent='وين هديّتي؟'
  jump.className='cta'
  jump.hidden=false
  scoreTo(.46,2400)
  if(!reduce){
   illuminate(.23,.16,0)
   later(()=>illuminate(.78,.17,1),410)
   later(()=>illuminate(.5,.101,2),910)
   later(()=>illuminate(.87,.204,0),1580)
   later(()=>illuminate(.13,.211,1),2150)
  }
  scene.onpointerdown=e=>{
    if(e.target.closest('button')||reduce||busy)return
    const r=scene.getBoundingClientRect()
    const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height
    illuminate(x,y<.24||y>.60?Math.min(.68,y):.16,Math.floor(Math.random()*3))
  }
 }
 function begin(){
  if(openingInProgress||busy)return
  openingInProgress=true
  post.hidden=true
  if(!muted){
   midnightTrack.currentTime=0
   midnightTrack.volume=.83
   score.volume=.12
   setSound(true)
  }
  $('#invitation').hidden=true
  scene.classList.add('running')
  if(reduce){message();return}
  jump.hidden=false
  const tick=i=>{
    if(busy)return
    counter.textContent='٣٢١'[i]
    counter.animate([{opacity:0,transform:'scale(.65)'},{opacity:1,offset:.19,transform:'scale(1)'},{opacity:1,offset:.74},{opacity:0,transform:'scale(1.13)'}],{duration:990,easing:'ease-out',fill:'forwards'})
    hush('stamp')
  }
  tick(0);later(()=>tick(1),1000);later(()=>tick(2),2000);later(message,3000)
 }
 $('#begin').onclick=begin
}
// Launch from the riverside, then spread sparks on a projected sphere.
// Use elapsed time to preserve the shape even on slow phone screens.
function festivalBurst(x,y,style){
 const colors=[['#fff2c1','#ffb660'],['#ffe1df','#ff78a4'],['#f6e7ff','#98beff']][style]
 const pieces=Array.from({length:81},(_,j)=>{
   const a=tau*(j+rand()*.7)/81,z=rand()*2-1
   const speed=Math.sqrt(1-z*z)*(.63+rand()*.43)
   return {dx:Math.cos(a)*speed,dy:Math.sin(a)*speed,life:.82+rand()*1.17,
     color:colors[j%2],width:.62+rand()*.95,flicker:rand()*tau}
 })
 rockets.push({x,y,colors,pieces,born:performance.now()*.001,echo:false,radius:.16+rand()*.052})
 if(rockets.length>7)rockets.shift()
}
function festivalFrame(t,c){
 if(!rockets.length)return
 const horizon=W>H?.60:.84
 const size=Math.min(W,H)
 c.save()
 rockets=rockets.filter(rocket=>{
   const u=t-rocket.born-.46
   if(u>=2)return false
   const x=rocket.x*W,y=rocket.y*H
   if(u<0){
     const k=1+u/.46,dx=rocket.x>.5?-1:1
     const path=a=>[x+dx*(1-a)*.115*size, y+(H*horizon-y)*(1-a)**1.7]
     for(let i=0;i<16;i++){
      const [px,py]=path(Math.max(0,k-i*.015))
      c.globalAlpha=.91-i*.056;c.fillStyle=rocket.colors[i%2]
      point(c,px,py,1.3-i*.057)
      if(i===0)c.drawImage(glow,px-9,py-9,18,18)
     }
     return true
   }
   if(!rocket.echo){rocket.echo=true;if(u<.25)hush('sky')}
   const reach=rocket.radius*size
   const travel=reach*(1-Math.exp(-2.55*u)),fall=size*.047*u*u
   const v=Math.max(0,u-.153),tail=reach*(1-Math.exp(-2.55*v)),drop=size*.047*v*v
   c.globalAlpha=Math.max(0,1-u*2.3)*.85
   c.drawImage(glow,x-reach*.5,y-reach*.5,reach,reach)
   const reflection=Math.min(.93,horizon+.065)*H
   c.fillStyle=rocket.colors[1]
   for(let j=0;j<16;j++){
     const length=(1-j/17)*size*.085*(1+.42*Math.cos(j*14+t*3))
     c.globalAlpha=Math.max(0,.2-.14*u)*(1-j/17)
     c.fillRect(x+Math.sin(j*57+t*3)*size*.015-length*.5,reflection+size*j*.008,length,1.1)
   }
   for(const s of rocket.pieces){
    if(u>s.life)continue
    const px=x+travel*s.dx,py=y+travel*s.dy+fall
    const alpha=Math.min(1,(s.life-u)*1.35)*(.8+.2*Math.cos(s.flicker+u*21))
    c.lineWidth=s.width*.76;c.strokeStyle=s.color;c.globalAlpha=.63*alpha
    c.beginPath();c.moveTo(x+tail*s.dx,y+tail*s.dy+drop);c.lineTo(px,py);c.stroke()
    c.fillStyle=s.color;c.globalAlpha=alpha;point(c,px,py,s.width*.85)
    if(s.width>1.37)c.drawImage(glow,px-4,py-4,8,8)
   }
   return true
 })
 c.restore()
}
function appeal(){
 page('appeal','<section class="appealStage"><div class="center">'+
 '<article class="sheet rulingPaper"><div class="mast">'+icon('scales')+'</div><h2>قرار الاستئناف</h2>'+
 '<div id="decree" aria-live="polite"></div><div class="stampLine"><span class="verdictSeal">مقبول</span><span class="script">أحمد</span></div></article>'+
 '<div class="row ruling">'+btn('أستلم الورد','collect','flower')+btn('بعدني أعترض','again',null,'secondary')+'</div>'+
 '<p class="breeze">مرّري إصبعج بين الورد</p></div></section>',note)
 const rulings=[
  ['بعد مراجعة اعتراض الأستاذة زينب، تقرّر إلزام أحمد بمضاعفة الورد تعويضًا عن الإزعاج.','وأتعاب المحامية؟ هم ورد.'],
  ['وصلنا اعتراض ثاني، وبعد التدقيق تبيّن إنّ الأستاذة زينب عدها حق.','أحمد، ضاعف الورد مرّة ثانية لو سمحت.'],
  ['عيني محاميتنا، خلص الورد اللي عدنا بالأرض.','بس تدرين شنو؟ حاجزلج بعد بستان بالسما.']
 ]
 let turn=-1
 const bloom=flowerStorm()
 const again=$('#again'),seal=$('.verdictSeal')
 function decide(){
  if(busy||turn>=rulings.length-1)return
  turn++
  $('#decree').innerHTML=rulings[turn].map(line=>'<p>'+line+'</p>').join('')
  if(!reduce)seal.animate([{opacity:0,transform:'scale(2.25) rotate(-25deg)'},{opacity:1,transform:'scale(.91) rotate(-9deg)',offset:.74},{transform:'scale(1) rotate(-12deg)'}],{duration:440,easing:'ease-out'})
  later(()=>{hush('stamp');bloom(turn)},250)
  if(turn===rulings.length-1){
    again.hidden=true
    $('#collect span').textContent='يلا للسما'
  }
 }
 decide()
 again.onclick=decide
 $('#collect').onclick=()=>{hush('paper');change(()=>garden(true),true)}
}
// A single canvas keeps hundreds of falling blossoms off the layout thread.
function flowerStorm(){
 const field=document.createElement('canvas')
 field.className='flowerStorm'
 $('#floating').append(field)
 const ctx=field.getContext('2d'),stage=$('.appealStage')
 const petals=[],textures=[]
 let x=-700,y=-700,moveAt=-1e4,previous=performance.now(),cached=false
 const paper=stage.querySelector('.rulingPaper'),buttons=stage.querySelector('.ruling'),caption=stage.querySelector('.breeze')
 const move=e=>{x=e.clientX;y=e.clientY;moveAt=performance.now()}
 stage.onpointermove=stage.onpointerdown=move
 function paintTiles(){
  cached=!!flowersArt.blooms?.width
  for(let i=0;i<5;i++){
   const tile=document.createElement('canvas');tile.width=tile.height=112
   sprig(tile.getContext('2d'),56,56,112,i)
   textures[i]=tile
  }
 }
 paintTiles()
 function add(level){
  const total=reduce?55:155+level*50
  for(let i=0;i<total;i++){
   const s=rand(),edge=rand()>.5?1:-1,burst=i<45&&!reduce
   const px=rand()*W
   petals.push({x:burst?W*.5: px,y:reduce?rand()*H:burst?H*.66:-rand()*H*.88,
    age:0,burst,
    vx:burst?(rand()*.8+.3)*edge*W*.56:rand()*44-22,vy:burst?-(rand()*.57+.49)*H:92+rand()*110,
    size:(.026+s*s*.092)*Math.min(650,W,H),r:rand()*tau,f:rand()*tau,
    speed:rand()*3-1.5,k:i%5})
  }
  if(petals.length>340)petals.splice(0,petals.length-340)
  if(reduce)render(performance.now())
 }
 function render(t){
  if(!field.isConnected)return
  if(!reduce)rainFrame=requestAnimationFrame(render)
  if(!reduce&&t-previous<25)return
  const dt=reduce?0:Math.min(.05,(t-previous)/1000);previous=t
  const d=Math.min(ratio,1.5)
  if(field.width!==Math.round(W*d)||field.height!==Math.round(H*d)){
    field.width=Math.round(W*d);field.height=Math.round(H*d)
    ctx.setTransform(d,0,0,d,0,0)
  }
  if(!cached&&flowersArt.blooms?.width)paintTiles()
  ctx.clearRect(0,0,W,H)
  const letter=paper.getBoundingClientRect(),actions=buttons.getBoundingClientRect(),hint=caption.getBoundingClientRect()
  const bounds=[letter,actions,hint]
  for(let j=petals.length-1;j>=0;j--){
   const p=petals[j]
   const dx=p.x-x,dy=p.y-y,dist=Math.hypot(dx,dy)+1
   if(t-moveAt<340&&dist<122){
    const f=(122-dist)*dt*21
    p.vx+=dx*f/dist;p.vy+=dy*f/dist
   }
   p.vx*=Math.exp(-dt*1.15)
   p.vy+=(115+p.size*3-p.vy)*dt*1.82
   p.x+=dt*(p.vx+Math.cos(t*.0015+p.f)*36)
   p.y+=dt*p.vy;p.r+=dt*p.speed
   if(p.x>W+p.size)p.x=-p.size
   if(p.x<-p.size)p.x=W+p.size
   if(p.y>H+2*p.size){
     if(petals.length>65){petals.splice(j,1);continue}
     p.y=-p.size;p.x=rand()*W
   }
   p.age+=dt
   const size=p.size
   // Only the edges of the letter catch falling flowers. Leave the ink clear.
   const clearance=Math.max(12,Math.min(29,letter.width*.068))
   let alpha=1
   for(const r of bounds){
     const d=Math.max(r.left-p.x,p.x-r.right,r.top-p.y,p.y-r.bottom)
     alpha=Math.min(alpha,Math.max(.045,(d+clearance)/(clearance+4)))
   }
   if(p.burst&&p.age<.55&&!reduce)alpha=Math.max(alpha,.83*(1-p.age/.55))
   ctx.save()
   ctx.globalAlpha=alpha
   ctx.translate(p.x,p.y);ctx.rotate(p.r)
   ctx.scale(.47+.53*Math.abs(Math.sin(t*.0019+p.f)),1)
   ctx.drawImage(textures[p.k],-size/2,-size/2,size,size)
   ctx.restore()
  }
 }
 if(!reduce)rainFrame=requestAnimationFrame(render)
 return add
}

// Keep the message itself readable without timers. Returning from the mailbox
// shows the whole note without asking her to sit through the ending again.
function afterword(alreadyRead){
 const bloom=picked[0]??1
 const style='--x:'+((bloom%3)*50)+'%;--y:'+(bloom>2?100:0)+'%'
 page('afterword','<section class="credits"><div class="blackout"><h2>النهاية</h2></div>'+
  '<div class="waitWord" hidden><h2>لحظة…</h2><p>نسيت أگولج شغلة.</p></div>'+
  '<div class="lastPage" hidden><div class="lastBloom" aria-hidden="true" style="'+style+'"></div>'+
  '<p class="promiseLine">يمكن نسيتي الوعد من زمان…</p>'+
  '<p class="promiseLine">بس تدرين شنو الحلو بالموضوع؟</p>'+
  '<p class="promiseLine answer">إنّج ما احتجتي تذكّريني بيه،<br><strong>ولا مرّة.</strong></p>'+
  '<div class="promiseLine lastGreeting">'+divider+'<h2>كلّ عام وإنتِ بخير،<br>يا محامية شركتنا.</h2></div>'+
  '<div class="promiseLine finalAction">'+btn('باقي إلج ٣ ظروف','mailbox','envelope')+'</div></div>'+
  '<button class="ghost" id="revealAll" hidden>أقراها كاملة</button></section>',letter)
 const stage=$('.credits'),wait=$('.waitWord'),black=$('.blackout'),pageText=$('.lastPage')
 const more=$('#revealAll'),lines=[...stage.querySelectorAll('.promiseLine')]
 const instant=alreadyRead||reduce
 let finished=false
 $('#mailbox').onclick=()=>change(()=>inbox(),true)
 function showLetter(){
  score.muted=false
  black.hidden=wait.hidden=true
  pageText.hidden=false
  document.body.classList.add('dawn')
  if(!alreadyRead) scoreTo(.38,3300)
 }
 function line(n){
  const el=lines[n]
  el.classList.add('seen')
  if(n===lines.length-1){
   more.hidden=true;finished=true;stage.classList.add('complete')
  }
 }
 function all(){
  if(finished||busy)return
  delays.forEach(clearTimeout);delays=[]
  showLetter()
  lines.forEach((_,i)=>line(i))
 }
 more.onclick=all
 if(instant){all();return}
 scoreTo(0,1200)
 later(()=>{score.muted=true},1220)
 later(()=>{black.classList.add('fadeWord')},1480)
 later(()=>{black.hidden=true;wait.hidden=false;more.hidden=false},2220)
 later(()=>wait.classList.add('fadeWord'),4540)
 later(()=>{showLetter();line(0)},5190)
 later(()=>line(1),6900)
 later(()=>line(2),8840)
 later(()=>line(3),11400)
 later(()=>line(4),12850)
}
