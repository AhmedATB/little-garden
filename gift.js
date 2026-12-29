'use strict'
const $=s=>document.querySelector(s),main=$('#main'),back=$('#back'),sound=$('#sound'),score=$('#score'),purr=$('#purr'),post=$('#post')
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>'
const divider='<div class="divider">'+icon('star').repeat(3)+'</div>'
const btn=(label,id,ic,cl='cta')=>'<button id="'+id+'" class="'+cl+'">'+(ic?icon(ic):'')+'<span>'+label+'</span></button>'
const wax=what=>'<span class="wax" aria-hidden="true">'+icon(what)+'</span>'
const portrait=()=>'Zainab-'+picked.join('')+'.jpg'
const stash='zainab.souvenir.v3'
let version=0,muted=false,busy=false,delays=[],stream=null,ctx=null,check=null,playing=false,fx,prevSet
const soundKey='zainab.sound.v1'
let soundAttempt=0,micAttempt=0,micTimeout=0
try{muted=localStorage.getItem(soundKey)==='muted'}catch{}
function readSet(){
 try{let v=localStorage.getItem(stash)
 if(/^[0-4]{3}$/.test(v)&&new Set(v).size===3)return [...v].map(Number)
 }catch{}
 return null
}
function remember(){
 if(picked.length===3){prevSet=picked.slice();try{localStorage.setItem(stash,picked.join(''))}catch{}}
}
prevSet=readSet()
score.volume=.51;purr.volume=.72
function displayAudio(on){
 playing=on
 const enabled=!muted
 sound.title=enabled?'إيقاف الصوت':'تشغيل الصوت'
 sound.setAttribute('aria-label',sound.title)
 sound.setAttribute('aria-pressed',String(enabled))
 sound.dataset.enabled=String(enabled)
 $('.soundLabel').textContent=enabled?(on?'الصوت شغّال':'الصوت مفعّل'):'الصوت مكتوم'
 $('.bars').classList.toggle('playing',on)
}
function setSound(on){
 const attempt=++soundAttempt
 if(!on||muted){score.pause();purr.pause();midnightTrack.pause();displayAudio(false);return}
 if(document.body.dataset.screen==='eve' && openingInProgress && !midnightTrack.ended)midnightTrack.play().catch(()=>{})
 displayAudio(!score.paused)
 score.play().then(()=>{if(attempt===soundAttempt&&!muted)displayAudio(true)}).catch(()=>{if(attempt===soundAttempt)displayAudio(false)})
 // Most browsers require an actual user gesture before a Web Audio context.
 if(fx||navigator.userActivation?.isActive){try{fx??=new (window.AudioContext||window.webkitAudioContext)();fx.resume().catch(()=>{})}catch{}}
}
function unlockSound(e){
 if(!muted&&(!playing||!fx)&&!e.target.closest?.('#sound'))setSound(true)
}
function meow(){if(!playing)return;purr.currentTime=0;purr.play().catch(()=>{})}
function hush(kind){
 if(!fx||!playing||fx.state!=='running')return
 // Short non-pitched paper rustles, wax stamp and firework tails.
 let stamp=kind==='stamp',boom=kind==='sky'
 const len=stamp?.26:boom?.76:.55
 const buf=fx.createBuffer(1,Math.round(fx.sampleRate*len),fx.sampleRate),out=buf.getChannelData(0)
 for(let i=0;i<out.length;i++)out[i]=(Math.random()-.5)*2
 let src=fx.createBufferSource(),env=fx.createGain(),filter=fx.createBiquadFilter(),at=fx.currentTime
 src.buffer=buf;filter.type=stamp||boom?'lowpass':'bandpass';filter.frequency.setValueAtTime(stamp?530:boom?690:860,at)
 filter.frequency.exponentialRampToValueAtTime(stamp||boom?64:3250,at+len*.62)
 env.gain.setValueAtTime(.0001,at);env.gain.linearRampToValueAtTime(stamp?.43:boom?.17:.052,at+(stamp?.004:boom?.028:.20))
 env.gain.exponentialRampToValueAtTime(.0001,at+len*.97)
 src.connect(filter);filter.connect(env);env.connect(fx.destination);src.start()
}
sound.onclick=()=>{
 muted=!muted
 try{localStorage.setItem(soundKey,muted?'muted':'enabled')}catch{}
 setSound(!muted)
}
document.addEventListener('click',unlockSound,true)
function later(fn,ms){delays.push(setTimeout(fn,reduce?Math.min(70,ms):ms))}
function leave(){
 version++;busy=false;main.inert=false;stopMic();delays.forEach(clearTimeout);delays=[];cancelAnimationFrame(gardenFrame)
 leaveCelebration()
 $('#floating').replaceChildren()
}
function page(name,html,prev){
 leave();document.body.dataset.screen=name;main.innerHTML=html;main.scrollTop=0;
 back.hidden=!prev;back.onclick=prev||null
 post.hidden=!prevSet||!['eve','home'].includes(name)
 post.onclick=()=>{picked=prevSet.slice();growing=picked.map(()=>0);if(!muted)setSound(true);change(()=>inbox(true))}
 if(name!=='home'){
 main.focus({preventScroll:true})
 if(!reduce)main.animate([{opacity:0},{opacity:1}],{duration:630,easing:'ease-out'})
 }
}
function change(f,light=false){
 if(busy)return;busy=true;main.inert=true;stopMic()
 if(!reduce){
 $('#curtain').animate([{opacity:0,scale:.2},{opacity:light?.98:.51,scale:1.7,offset:.42},{opacity:0,scale:3}],{duration:light?1560:1020})
 main.animate([{opacity:1},{opacity:0,transform:light?'scale(1.10)':'translateY(-9px)'}],{duration:light?600:370,fill:'forwards'})
 }
 later(()=>{main.getAnimations().forEach(a=>a.cancel());f()},light?610:365)
}
function shower(x,y){
 if(reduce)return
 for(let n=0;n<24;n++){
 const p=document.createElement('i');p.className='petal';$('#floating').append(p)
 const sign=n%2?1:-1,dist=sign*W*(.12+Math.random()*.45),rise=H*(.2+.6*Math.random())
 let r=Math.random()*180
 p.style.cssText='left:'+x+'px;top:'+y+'px;width:'+(8+Math.random()*13)+'px'
 const a=p.animate([{opacity:0,transform:'scale(.25)'},{opacity:1,offset:.12},{transform:'translate('+dist+'px,'+-rise+'px) rotate('+r+'deg)',offset:.42},{transform:'translate('+(dist+sign*40)+'px,'+H+'px) rotate('+(r*4)+'deg)',opacity:0}],{duration:1700+Math.random()*1300,easing:'ease-out'})
 a.onfinish=()=>p.remove()
 }
}
function start(){
 picked=[];growing=[];angle=0
 page('home','<div class="cover"><div class="honor">'+icon('star')+'<span>إلى محامية شركتنا</span>'+icon('star')+'</div><h1>زينب</h1><p>ما أدري إذا تذكرين الوعد… بس آني تذكّرته.</p>'+btn('افتحي الظرف','open','envelope')+'</div><button id="waxOpen" aria-label="افتحي ختم الظرف"><span></span></button>',prologue)
 $('#open').onclick=$('#waxOpen').onclick=()=>{
 if(!muted&&!playing)setSound(true)
 let r=$('#waxOpen').getBoundingClientRect()
 sprinkle(r.x+r.width/2,r.y+r.height/2,52,170)
 hush('paper');change(note,true)}
}
function note(){
 page('note','<div class="center noteCenter"><article class="sheet petition"><div class="mast">'+icon('scales')+'</div><h2>حضرة محامية شركتنا،</h2><p>قبل كم شهر سألتيني إذا راح أعايدج، ووعدتج بأحلى معايدة.</p><p>وتذكّرت شكد عجبج ذاك الموقع، فگلت هالمرّة أسوّي واحد كلّه إلج.</p><p>وطلبي منج تاخذين إجازة لدقايق وتنسين كلشي وراج. وبما إنّج تحبّين الورد، تعالي اقطفيه من السما.</p><div class="signoff"><span class="script">أحمد</span><button id="agree" aria-label="ضعي ختم الميزان"><span class="guideRing">'+icon('scales')+'</span>'+wax('scales')+'</button></div></article>'+'<div class="row ruling">'+btn('موافقة','seal','scales')+btn('أعترض','object',null,'secondary')+'</div></div>',start)
 const seal=$('#agree')
 $('#object').onclick=()=>{if(seal.disabled||busy)return;hush('paper');change(appeal)}
 seal.onclick=$('#seal').onclick=()=>{
 if(seal.disabled)return
 seal.disabled=true;$('#object').disabled=true;$('#seal').disabled=true;seal.classList.add('pressed')
 $('#seal span').textContent='تمّت الموافقة!'
 const b=seal.getBoundingClientRect();later(()=>{hush('stamp');sprinkle(b.left+b.width/2,b.top+b.height/2,55,160,'#ffd592')},268)
 later(()=>change(()=>garden(true)),1180)
 }
}
function garden(reset=false){
 if(reset){picked=[];growing=[];angle=0;walkSeen.clear();walkIndex=0}
 page('garden','<section class="scene bloomScene"><div class="gardenTop"><h2>اقطفي وردج من السما</h2><p id="instruction">اختاري ثلاث نجوم، وخلّي الباقي عليّ.</p></div><div id="stones">'+choices.map((v,i)=>'<button class="gem" style="color:'+v[1]+'" aria-label="نجمة باللون '+v[3]+'" data-i="'+i+'">'+icon('star')+'</button>').join('')+'</div><div id="bed"><button id="seed" aria-label="اختيار لون عشوائي">'+icon('star')+'</button><canvas id="flowers" aria-label="باقة ورد تدور بالسحب"></canvas></div><div id="gardenMessage" aria-live="polite"></div></section>',note)
 const msg=$('#gardenMessage'),gems=[...document.querySelectorAll('.gem')]
 let chosen=null
 function memory(i){
 chosen=i;gems.forEach((g,j)=>g.setAttribute('aria-pressed',String(i===j)))
 $('#petalWish').textContent=choices[i][4]
 if(!reduce)$('#petalWish').animate([{opacity:.15,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:480})
 }
 function complete(){
 $('#instruction').textContent='لفّيها بإصبعج، وكلّ وردة ترجّع لج أمنيتها.'
 $('.gardenTop h2').textContent='باقتج يا زينب'
 for(const g of gems)if(!g.classList.contains('chosen')){g.disabled=true;g.style.opacity=.28}
 msg.insertAdjacentHTML('beforeend','<div class="row">'+btn('بقت أمنيتج','next','star')+btn('أغيّر الورد','redo','flower','ghost')+'</div>')
 $('#next').onclick=()=>change(()=>walk(0));$('#redo').onclick=()=>garden(true)
 let img=new Image();img.src=portrait();preloadWalk()
 }
 msg.innerHTML='<p id="petalWish">المسي نجمة أو اسحبيها للبحيرة</p>'
 function choose(i,animate=true,sx,sy){
 if(animate&&busy)return
 let gem=gems[i]
 if(animate&&picked.includes(i)){memory(i);return}
 if(animate&&picked.length>=3)return
 if(animate){picked.push(i);growing.push(performance.now()/1000+.35)}
 let b=gem.getBoundingClientRect(),f=$('#flowers').getBoundingClientRect()
 let x=sx??b.x+b.width*.5,y=sy??b.y+b.height*.5
 let count=picked.length,tx=f.x+f.width*(count===1?.5:count===2?.33:.675),ty=f.y+f.height*(count===1?.25:.42)
 if(animate&&!reduce){
 let fly=document.createElement('div');fly.className='flight';fly.style.cssText='left:'+(x-23)+'px;top:'+(y-23)+'px;color:'+choices[i][1]
 fly.innerHTML=icon('star');main.append(fly)
 fly.animate([{transform:'translate(0,0)'},{transform:'translate('+(tx-x)+'px,'+(ty-y)+'px) rotate(240deg) scale(.25)'}],{duration:480,easing:'ease-in',fill:'forwards'})
 later(()=>{fly.remove();sprinkle(tx,ty,51,155,choices[i][1])},465)
 }
 gem.classList.add('chosen');gem.innerHTML='<span class="mini" style="--x:'+((i%3)*50)+'%;--y:'+(i>2?100:0)+'%"></span>'
 gem.setAttribute('aria-label','أمنية اللون '+choices[i][3])
 $('#seed').hidden=true;memory(i)
 if(animate&&count===3)later(complete,1180)
 }
 gems.forEach((g,i)=>{
 let drag=null
 g.onclick=()=>{if(!drag)choose(i)}
 g.onpointerdown=e=>{if(picked.includes(i)||picked.length===3||!e.isPrimary)return;g.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];g.classList.add('held')}
 g.onpointermove=e=>{if(!drag||!e.isPrimary)return;g.style.transform='translate('+(e.clientX-drag[0])+'px,'+(e.clientY-drag[1])+'px) scale(1.14)'}
 function drop(){drag=null;g.classList.remove('held');g.style.transform=''}
 g.onpointerup=e=>{if(!drag)return;const far=Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>10;drop();if(far)choose(i,true,e.clientX,e.clientY)}
 g.onpointercancel=g.onlostpointercapture=drop
 })
 $('#seed').onclick=()=>choose(Math.floor(Math.random()*5))
 if(picked.length){picked.forEach(i=>choose(i,false));if(picked.length===3)complete()}
 arrange()
 const cv=$('#flowers')
 let x0=0,y0=0
 cv.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY})
 cv.addEventListener('pointerup',e=>{
 if(!picked.length||Math.hypot(e.clientX-x0,e.clientY-y0)>12)return
 let r=cv.getBoundingClientRect(),x=(x0-r.left)/r.width,y=(y0-r.top)/r.height
 let k=y<.35&&Math.abs(x-.5)<.165?0:(x<.5?1:2)
 if(picked[k]!=null){memory(picked[k]);sprinkle(x0,y0,20,85,choices[chosen][1])}
 })
}
// A full-screen walk to the cake, with a single, generous touch target at
// each scene. Each stop is a small moment, never a locked mini-game.
const walkStops=[
 {title:'باب على سنة جديدة',lead:'المسي الباب، وخليها أول خطوة بهالرحلة.',action:'افتحي الباب',next:'نمشي للجسر',wishTitle:'للأشياء اللي تشبهج',wish:'أتمنّالج كل باب ينفتح بهالسنة يودّيج للشي اللي إنتِ تريدينه، مو الشي اللي ينتظره منج غيرج.',icon:'flower',color:'#ffce95'},
 {title:'نعبر هالجسر سوه',lead:'اسحبي الضو للضفّة الثانية، أو المسِيه.',action:'خلّينا نعبر',next:'نكمل للنافورة',wishTitle:'لخطواتج الشجاعة',wish:'يا رب من تمرّين بأيام ثقيلة، تلگين بعدها طريق أخفّ، وتفتخرين بالشجاعة اللي مشيتي بيها.',icon:'star',color:'#a5dce8'},
 {title:'مكان هادي إلج',lead:'المسي الماي، وخذي لحظة بس إلج.',action:'المسي الماي',next:'نروح للكيكة',wishTitle:'وأمنية من گلبي',wish:'أتمنّالج تتعاملين ويه نفسج بنفس الطيبة اللي تعاملين بيها الناس. تستاهلين كل شي حلو.',icon:'heart',color:'#ffc6b1'}
]
const walkSeen=new Set()
let walkIndex=0,walkPreloaded=false
function preloadWalk(){
 if(walkPreloaded)return;walkPreloaded=true
 for(const file of ['grove','bridge','fountain']){const img=new Image();img.src=file+'.webp'}
}
const walkDigits='١٢٣'
function walkArt(i){
 if(i===0)return '<svg class="walkEmblem" viewBox="0 0 220 230" aria-hidden="true"><defs><linearGradient id="doorGold"><stop stop-color="#a96e46"/><stop offset=".52" stop-color="#fff3b9"/><stop offset="1" stop-color="#e5a05e"/></linearGradient></defs><g fill="none" stroke="url(#doorGold)" stroke-linecap="round" stroke-linejoin="round"><path d="M25 208V101Q25 27 110 13Q195 27 195 101V208Z" stroke-width="3"/><path d="M33 204V101Q33 35 110 23Q187 35 187 101V204Z" stroke-width="1.1"/><path d="M44 197V103Q44 45 110 35Q176 45 176 103V197Z" fill="#141431" fill-opacity=".75" stroke-width="2.1"/><path d="M110 35V197M44 111H176M44 183H176" stroke-width="1.6"/><path d="M58 178V119H97V178ZM123 119H162V178H123Z" stroke-width="1.15"/><path d="M59 102Q68 67 96 56Q95 84 88 102M161 102Q152 67 124 56Q125 84 132 102" stroke-width="1.2"/><path d="M62 92Q78 93 76 73M158 92Q142 93 144 73M74 137Q87 143 76 156Q79 170 93 168M146 137Q133 143 144 156Q141 170 127 168" stroke-width="1.3"/><path d="M25 208H195M14 216H206" stroke-width="2.3"/><circle cx="110" cy="139" r="16" fill="#291e42" stroke-width="2"/><path d="M110 129L113 136L120 139L113 142L110 149L107 142L100 139L107 136Z" fill="#fff0b3" stroke="none"/><path d="M110 6L113 14L121 17L113 20L110 28L107 20L99 17L107 14Z" fill="#fff1b2" stroke="none"/></g></svg>'
 if(i===1)return '<svg class="walkEmblem walkBridgeArt" viewBox="0 0 220 230" aria-hidden="true"><defs><linearGradient id="bridgeGold"><stop stop-color="#78c7df"/><stop offset=".48" stop-color="#fff1bd"/><stop offset="1" stop-color="#e4ac70"/></linearGradient></defs><g fill="none" stroke="url(#bridgeGold)" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="110" cy="188" rx="92" ry="32" stroke-opacity=".42"/><ellipse cx="110" cy="174" rx="68" ry="23" stroke-opacity=".55"/><ellipse cx="110" cy="161" rx="46" ry="15" stroke-opacity=".6"/><path d="M16 171Q110 43 204 171" stroke-width="3.2"/><path d="M17 181Q110 58 203 181M17 171V181M203 171V181" stroke-width="1.8"/><path d="M25 174V146M42 151V119M61 132V99M80 118V85M99 111V78M121 111V78M140 118V85M159 132V99M178 151V119M195 174V146" stroke-width="2"/><path d="M25 146Q110 40 195 146M25 152Q110 47 195 152" stroke-width="1.8"/><circle cx="25" cy="140" r="4" fill="#ffedb5"/><circle cx="195" cy="140" r="4" fill="#ffedb5"/><circle cx="99" cy="72" r="3" fill="#fff4c0"/><circle cx="121" cy="72" r="3" fill="#fff4c0"/><path d="M110 24L115 39L130 44L115 49L110 64L105 49L90 44L105 39Z" fill="#fff1b2" stroke="none"/></g></svg>'
 return '<svg class="walkEmblem walkWaterArt" viewBox="0 0 220 230" aria-hidden="true"><defs><linearGradient id="waterGold"><stop stop-color="#aa9ae2"/><stop offset=".48" stop-color="#fff1bd"/><stop offset="1" stop-color="#e7ad75"/></linearGradient></defs><g fill="none" stroke="url(#waterGold)" stroke-linecap="round"><ellipse cx="110" cy="161" rx="90" ry="32" stroke-width="1.2" opacity=".55"/><ellipse cx="110" cy="161" rx="70" ry="24" stroke-width="2" opacity=".85"/><ellipse cx="110" cy="161" rx="49" ry="17" stroke-width="2" opacity=".95"/><ellipse cx="110" cy="161" rx="29" ry="9" fill="#ede4b928" stroke-width="1.6"/><path d="M110 40Q102 70 84 92Q69 113 81 131Q91 145 110 145Q129 145 139 131Q151 113 136 92Q118 70 110 40Z" stroke-width="2.4" fill="#f2dc9e38"/><path d="M99 106Q91 119 101 127M110 40V26M62 88L51 82M158 88L169 82" stroke-width="1.7"/><path d="M110 11L114 22L125 26L114 30L110 41L106 30L95 26L106 22Z" fill="#fff1b2" stroke="none"/><circle cx="50" cy="87" r="3" fill="#ffe6ab" stroke="none"/><circle cx="170" cy="87" r="3" fill="#ffe6ab" stroke="none"/></g></svg>'
}
function walk(i=walkIndex){
 walkIndex=Math.max(0,Math.min(walkStops.length-1,i))
 const s=walkStops[walkIndex],step=walkIndex
 preloadWalk()
 document.body.dataset.walkStep=String(step)
 page('walk','<section class="walkScene" data-walk="'+step+'" style="--walkGold:'+s.color+'"><header class="walkHead"><div class="walkKicker">'+icon('star')+' رحلة صغيرة · '+walkDigits[step]+' من ٣ '+icon('star')+'</div><h2>'+s.title+'</h2><p id="walkLead">'+s.lead+'</p></header><div class="walkCenter"><button type="button" class="walkHero" id="walkReveal" aria-label="'+s.action+'" aria-controls="walkMessage"><span class="walkHalo" aria-hidden="true"></span>'+walkArt(step)+'<span class="walkTouch">'+s.action+'</span></button><article class="walkMessage" id="walkMessage" aria-live="polite" tabindex="-1" hidden><div class="walkBlessing">'+icon(s.icon)+'</div><h3>'+s.wishTitle+'</h3><div class="walkLine" aria-hidden="true">'+icon('star')+'</div><p>'+s.wish+'</p></article></div><footer class="walkFoot">'+btn(s.next,'walkNext','star')+'<button type="button" class="ghost walkSkip" id="walkSkip">إذا تحبّين، نكمل للكيكة</button></footer></section>',step?()=>walk(step-1):()=>garden())
 const reveal=$('#walkReveal'),msg=$('#walkMessage'),next=$('#walkNext'),skip=$('#walkSkip'),scene=$('.walkScene'),lead=$('#walkLead')
 function open(animated,keyboard=false){
  if(busy||reveal.hidden)return
  const fresh=!walkSeen.has(step)
  walkSeen.add(step)
  const r=reveal.getBoundingClientRect()
  reveal.hidden=true;msg.hidden=false;next.hidden=false
  scene.classList.add('walkOpened')
  lead.textContent=step===2?'آخر محطة قبل الكيكة.':'خذي وقتج، نكمّل من تكونين جاهزة.'
  if(step===walkStops.length-1)skip.hidden=true
  if(keyboard)msg.focus({preventScroll:true})
  if(animated&&fresh){
   hush('paper')
   if(!reduce){
    sprinkle(r.x+r.width/2,r.y+r.height/2,75,128,s.color)
    if(step===0||step===2)shower(r.x+r.width/2,r.y+r.height/2)
    msg.animate([{opacity:0,transform:'translateY(15px) scale(.97)'},{opacity:1,transform:'none'}],{duration:620,easing:'cubic-bezier(.22,.7,.2,1)'})
   }
   // Should a tiny in-app viewport crop the wish, reveal it without shifting
   // keyboard focus or scrolling the browser document itself.
   const area=main.getBoundingClientRect(),box=msg.getBoundingClientRect()
   if(box.bottom>area.bottom-12)main.scrollBy({top:box.bottom-area.bottom+12,behavior:reduce?'auto':'smooth'})
  }
 }
 next.hidden=true
 reveal.onclick=e=>open(true,e.detail===0)
 if(step===1){
  // A real crossing gesture as well as a standard accessible button.
  // A tap is always enough; no precise drag is required.
  let origin=null
  reveal.addEventListener('pointerdown',e=>{if(e.isPrimary){origin=[e.clientX,e.clientY];try{reveal.setPointerCapture(e.pointerId)}catch{}}})
  reveal.addEventListener('pointerup',e=>{if(origin&&Math.abs(e.clientX-origin[0])>=34)open(true);origin=null})
  reveal.addEventListener('pointercancel',()=>{origin=null})
 }
 skip.onclick=()=>change(cake,true)
 next.onclick=()=>change(step===walkStops.length-1?cake:()=>walk(step+1),true)
 if(walkSeen.has(step))open(false)
}
function stopMic(){
 ++micAttempt
 clearInterval(check);check=null
 clearTimeout(micTimeout);micTimeout=0
 stream?.getTracks().forEach(t=>t.stop());stream=null
 if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{})
 ctx=null;score.volume=.51
}
// Detect sustained breath, not just a fixed, loud amplitude. Calibrate against
// the device and its surrounding noise, then accept a gentle sustained blow.
function blowDetector(){
 let floor=0,hits=0,calibrating=[],samples=0
 return(data)=>{
  let mean=0
  for(const value of data)mean+=value
  mean/=data.length
  let energy=0,peak=0
  for(const value of data){const x=value-mean;energy+=x*x;peak=Math.max(peak,Math.abs(x))}
  const rms=Math.sqrt(energy/data.length)
  if(samples++<7){
   calibrating.push(rms)
   floor=calibrating.slice().sort((a,b)=>a-b)[Math.floor(calibrating.length*.5)]
   return {ready:false,blow:false,rms,threshold:0}
  }
  const threshold=Math.max(.008,Math.min(.070,floor*2.35+.005))
  const energetic=rms>=threshold&&peak>=threshold*1.35
  if(energetic)hits+=1
  else {hits=Math.max(0,hits-1);floor=floor*.98+Math.min(rms,threshold)*.02}
  return {ready:true,blow:hits>=4,rms,threshold}
 }
}
function cake(){
 page('cake','<section class="scene"><div><h2>غمّضي عيونج وتمنّي</h2><p>ما راح أسألج شنو هي. بس يا رب تصير.</p></div><button class="cakeBox" aria-label="إطفاء الشموع باللمس"><img src="cake2.webp" alt="كيكة ورد وتوت بثلاث شمعات">'+[38.8,50,60.9].map((x,i)=>'<span class="flame" style="left:'+x+'%;top:'+(i===1?2.35:3.1)+'%;animation-delay:-'+(i*.29)+'s"></span>').join('')+'</button><div><div class="row">'+btn('أنفخ بالمايك','mic','mic')+btn('أطفيها بلمسة','touch',null,'secondary')+'</div><div id="micStatus" role="status">الصوت يبقى بجهازج وما ينحفظ.</div></div></section>',()=>walk(walkIndex))
 let done=false
 function extinguish(){
 if(done)return;done=true;stopMic();
 $('#mic').disabled=true;$('#micStatus').textContent='يا رب تتحقّق…'
 document.querySelectorAll('.flame').forEach((f,i)=>later(()=>{f.classList.add('out');let r=f.getBoundingClientRect();sprinkle(r.x,r.y,19,60)},i*145))
 later(()=>change(lantern,true),1180)
 }
 $('#touch').onclick=$('.cakeBox').onclick=extinguish
 let id=version
 function fallback(message='ما وصلني النفخ. جرّبي مرّة ثانية أو المسِي الكيكة.'){
  if(id!==version||done)return
  stopMic();$('#micStatus').textContent=message;$('#mic').disabled=false
 }
 $('#mic').onclick=async()=>{
  if(done||id!==version)return
  if(!navigator.mediaDevices?.getUserMedia||!(window.AudioContext||window.webkitAudioContext)){
   fallback('المايك مو متاح هنا. المسِي الكيكة أو اختاري إطفاءها بلمسة.')
   return
  }
  stopMic();const attempt=micAttempt
  const current=()=>id===version&&!done&&attempt===micAttempt
  $('#mic').disabled=true;$('#micStatus').textContent='اسمحي للمايك، أو المسِي الكيكة إذا ما اشتغل.';score.volume=.025
  micTimeout=setTimeout(()=>{if(current())fallback()},18000)
  let audio
  try{
   audio=new (window.AudioContext||window.webkitAudioContext)();ctx=audio
   // Request resume while still inside the user's click activation.
   const resume=audio.resume().catch(()=>{})
   const s=await navigator.mediaDevices.getUserMedia({audio:{noiseSuppression:{ideal:false},autoGainControl:{ideal:false},echoCancellation:{ideal:false}}})
   if(!current()||ctx!==audio){s.getTracks().forEach(t=>t.stop());return}
   stream=s
   await resume
   if(!current())return
   if(audio.state!=='running')await audio.resume()
   if(!current())return
   clearTimeout(micTimeout);micTimeout=0
   const a=audio.createAnalyser();a.fftSize=2048
   const source=audio.createMediaStreamSource(s),silent=audio.createGain()
   silent.gain.value=0;source.connect(a);a.connect(silent);silent.connect(audio.destination)
   const floatData=new Float32Array(a.fftSize),byteData=new Uint8Array(a.fftSize),detect=blowDetector()
   let ready=false,started=performance.now()
   $('#micStatus').textContent='لحظة، دا أسمع الهدوء…'
   check=setInterval(()=>{
    if(!current())return
    if(typeof a.getFloatTimeDomainData==='function')a.getFloatTimeDomainData(floatData)
    else {a.getByteTimeDomainData(byteData);for(let i=0;i<byteData.length;i++)floatData[i]=(byteData[i]-128)/128}
    const result=detect(floatData)
    if(result.ready&&!ready){ready=true;$('#micStatus').textContent='انفخي هسّه، نفخة خفيفة تكفي…'}
    if(result.blow)extinguish()
    else if(performance.now()-started>14000)fallback()
   },48)
  }catch{if(current())fallback('ما قدرنا نستخدم المايك. اختاري إطفاءها بلمسة.')}
 }
}
// The inline lantern is immediately usable. Only insert the detailed art after it decodes.
const lampArt=new Image()
lampArt.alt=''
lampArt.draggable=false
lampArt.decoding='async'
function showLampArt(){
 const body=$('#lift .lampBody')
 if(body && lampArt.complete && lampArt.naturalWidth>0)body.replaceChildren(lampArt)
}
lampArt.onload=showLampArt
lampArt.onerror=()=>{if(lampArt.isConnected)lampArt.parentElement.innerHTML=icon('skyLantern')}
lampArt.src='lantern.webp?v=4'
function littleLights(){
 if(reduce)return
 for(let i=0;i<12;i++){
 const b=document.createElement('span');b.className='skyLamp';b.innerHTML=icon('skyLantern')
 b.style.cssText='left:'+(i%2?72+Math.random()*25:Math.random()*21)+'%;width:'+(9+Math.random()*27)+'px;animation-delay:-'+(Math.random()*15)+'s;animation-duration:'+(15+Math.random()*13)+'s'
 $('#floating').append(b)
 }
}
function lantern(){
 page('wish','<div class="wishStage"><div class="wishTitle"><h2>وآني هم تمنّيت…</h2><p>تمنّيتلج فرحة من كبرها تحتارين<br>منو أوّل واحد تبشّرينه.</p></div><button id="lift" aria-label="طيّري الفانوس"><span class="lampBody" aria-hidden="true">'+icon('skyLantern')+'</span></button><div class="wishActions"><p>اسحبي الفانوس لفوگ</p>'+btn('طيّريه','letGo','star','secondary')+'</div></div>',cake)
 showLampArt()
 littleLights()
 let b=$('#lift'),origin=null,flying=false
 function release(){
 if(flying)return;flying=true;b.classList.add('released')
 $('.wishStage').classList.add('gone')
 let r=b.getBoundingClientRect()
 sprinkle(r.x+r.width*.5,r.y+r.height*.8,55,145,'#ffae58')
 hush('paper')
 if(!reduce){
 const tr=getComputedStyle(b).transform
 b.animate([{transform:tr},{transform:'translate(4vw,-21vh) scale(.54) rotate(5deg)',offset:.51},{transform:'translate(-3vw,-52vh) scale(.05)',opacity:.35}],{duration:2080,easing:'cubic-bezier(.29,.4,.37,.86)',fill:'forwards'})
 }
 later(()=>change(sky,true),1460)
 }
 function reset(){origin=null;if(!flying)b.style.transform=''}
 b.onpointerdown=e=>{if(!flying&&e.isPrimary){b.setPointerCapture(e.pointerId);origin=[e.clientX,e.clientY]}}
 b.onpointermove=e=>{if(origin&&!flying){let rise=Math.min(135,Math.max(0,origin[1]-e.clientY));b.style.transform='translate('+((e.clientX-origin[0])*.31)+'px,'+(-rise*.62)+'px) scale('+(1-rise/750)+')';if(rise>91)release()}}
 b.onpointerup=e=>{if(origin&&origin[1]-e.clientY>28)release();reset()}
 b.onpointercancel=b.onlostpointercapture=reset
 b.onclick=$('#letGo').onclick=release
}
function sky(){
 page('sky','<div id="celebrate"><h2 aria-label="كلّ عام وإنتِ بألف خير يا زينب">كلّ عام وإنتِ بألف خير يا</h2><p>المسي السما وين ما تحبّين</p><div class="hint">'+btn('رسالة من أحمد','read','envelope')+'</div></div>',lantern)
 makeName();entered=performance.now()/1000;nextBurst=entered+.05
 $('#celebrate').onpointerdown=e=>{if(!e.target.closest('button')){burst(e.clientX,e.clientY);hush('sky')}}
 $('#read').onclick=()=>{hush('paper');change(letter)}
}
function letter(){
 const first=['العسلية','الوردية','البنفسجية','اللؤلؤية','السماوية'][picked[0]]
 page('letter','<div class="center"><article class="sheet finalNote"><h2>زينب،</h2><p>من كتبت «إلى محامية شركتنا» عالظرف، آني أوّل واحد ابتسم. أتمنّى هسّه صرنا اثنين.</p><p>من يوم وعدتج، وآني أتحمّس لليوم اللي أدزّلج بيه هالرابط. چنت أريد أگولج شغلة، وسوّيتلج موقع كامل حتى أگولها.</p><p class="inkLine">إنتِ تهمّيني، وصدگ يفرحني أفرّحج.</p><p>بعد سنين، إذا شفتي وردة مثل وردتج '+first+'، أتمنّى تبتسمين وتتذكّرين إنّي مرّة سوّيتلج سما كاملة، بس حتى تختارين منها وردة.</p><p>كلّ عام وضحكتج بخير.</p><button class="inkSignature" id="foldName" aria-label="توقيع أحمد"><span class="script">أحمد</span>'+icon('star')+'</button></article>'+btn('المسي اسمي حتى تطوين الرسالة','foldHint',null,'secondary')+'</div>',sky)
 $('#foldName').onclick=$('#foldHint').onclick=()=>{
   if(busy)return
   remember()
   hush('paper')
   if(!reduce) $('.finalNote').animate([{transform:'rotateX(0deg)'},{transform:'rotateX(-82deg) scale(.72)',opacity:0}],{duration:365,fill:'forwards'})
   change(()=>afterword(false))
 }
}
const lettersForLater=[
 {icon:'moon',subject:'بيوم متعب',name:'خذي نفس، زينب',lines:[
 'إذا چان اليوم ثقيل عليج، خلّينا نتّفق على شغلة صغيرة. هالدقيقة إجازة. حتى محامية شركتنا من حقّها تستريح.',
 'رخّي كتوفج شويّة، وخذي نفس على راحتج. ما مطلوب منج تحلّين كلشي هسّه.',
 'وأكو شي أحب أذكّرج بيه. يوم سوّيتلج هالهدية، ما چنت أنتظر منج أي إنجاز. كافي إنج زينب. وهذا الشي ما يتغيّر بيوم متعب.'
 ]},
 {icon:'sun',subject:'من يصير عندج خبر حلو',name:'ألف مبروك!',lines:[
 'هاي رسالة غريبة شوية. آني أكتبها وما أعرف شنو الخبر، وإنتِ تقرينها وتعرفين بالضبط شنو أقصد.',
 'خلّيني أكون واحد من الناس اللي يفرحون وياج، حتى لو وصلتلج تهنئتي قبل الخبر بوقت طويل.',
 'ها، تذكّرتي الفانوس؟ يمكن هي هاي الفرحة اللي تمنّيتها إلج ذاك اليوم.'
 ]},
 {icon:'flower',subject:'بيوم عادي',name:'اليوم شنو المناسبة؟',lines:[
 'ماكو. وهذا بالضبط ليش كتبتلج هاي الرسالة.',
 'بعيد ميلادج چان عندي عذر أجيبلج ورد. بس گلت ليش لازم أنتظر سنة كاملة حتى أفرّحها مرّة ثانية؟',
 'فتعمّدت أخلّيلج وردة هنا، حتى بنصّ يوم عادي، ومن غير أي مناسبة، يوصلج ورد.'
 ]}
]
function inbox(fromHome=false){
 remember()
 page('inbox','<section class="postRoom"><div class="postTitle"><h2>إلج، لباقي السنة</h2><p>عيد ميلادج يوم واحد، وحبّيت أفرّحج بأكثر من يوم.</p></div><div class="mailStack">'+lettersForLater.map((a,i)=>'<button class="packet p'+i+'" aria-label="'+a.subject+'"><span class="lip"></span><span class="tag">'+a.subject+'</span>'+wax(a.icon)+'</button>').join('')+'</div><div class="postActions">'+btn('خلفيّة ورداتي','souvenir','picture')+btn('منو حَرَس البريد؟','guard','paw','secondary')+'</div><button id="restart" class="ghost">'+icon('play')+'من البداية</button></section>',fromHome?prologue:()=>afterword(true))
 document.querySelectorAll('.packet').forEach((p,i)=>p.onclick=()=>{hush('paper');p.classList.add('opened');later(()=>change(()=>openLater(i)),330)})
 $('#souvenir').onclick=()=>change(card)
 $('#guard').onclick=()=>change(meet)
 $('#restart').onclick=()=>change(prologue)
}
function openLater(i){
 const l=lettersForLater[i]
 page('later','<div class="center"><article class="sheet littleNote"><div class="mast">'+icon(l.icon)+'</div><h2>'+l.name+'</h2>'+l.lines.map(s=>'<p>'+s+'</p>').join('')+(i===2?'<span class="extraRose"></span>':'')+'<span class="script">أحمد</span></article>'+btn('باقي الرسائل','returnPost','envelope')+'</div>',()=>inbox())
 if(i===1)for(let n=0;n<5;n++){later(()=>burst((n%2?.87:.13)*W,H*(.18+Math.random()*.35)),n*355+160)}
 if(i===2)later(()=>shower(W/2,.72*H),680)
 $('#returnPost').onclick=()=>change(()=>inbox())
}
function meet(){
 page('meet','<div class="meetHead"><h2>آني حارسة البريد</h2><p id="catText">أستاذة زينب، ممكن أوكّلج بقضيّة تونة؟</p></div><button class="pat" aria-label="دلّلي البزونة"></button><button class="stamp" aria-label="افتحي طلب البزونة"></button><div class="hint">'+btn('موافقة، جيبوا التونة','tuna','paw','secondary')+'</div>',()=>inbox())
 later(meow,420)
 let n=0
 $('.pat').onclick=e=>{sprinkle(e.clientX,e.clientY,38,120,'#ffabbd');meow();$('#catText').textContent=['إي هيچ… بس لا ننسى موضوع التونة.','أحمد وعدني بيها، وإنتِ شاهدة!','تره صارلي ثلاث رسائل أنتظر.'][n++%3]}
 $('.stamp').onclick=$('#tuna').onclick=()=>{hush('stamp');change(end)}
}
function end(){
 page('end','<div class="meetHead"><h2>كسبنا القضيّة!</h2><p id="catText">عاشت إيدج يا أحسن محامية، وكلّ عام وإنتِ بخير.</p></div><button class="pat" aria-label="دلّلي البزونة"></button><div class="hint">'+btn('نرجع للبريد','returnPost','envelope')+'</div>',()=>inbox())
 later(meow,260)
 $('.pat').onclick=e=>{sprinkle(e.clientX,e.clientY,51,130,'#ffadbc');meow();$('#catText').textContent='مياو! الباقي من أتعابج أدفعه خرخرة.'}
 $('#returnPost').onclick=()=>change(()=>inbox())
}
function card(){
 const src=portrait(),url=new URL(src,document.baseURI).href
 page('card','<div class="center printPage"><h2>ورداتج، حتى تظلّ يمّج</h2><a class="frame" id="fullImage" href="'+src+'" target="_blank" rel="noopener"><img class="cardImg" src="'+src+'" alt="خلفيّة زينب بالورد اللي اختارته"></a><div class="row"><a id="save" class="cta" href="'+src+'" download="Zainab-'+picked.join('')+'.jpg">'+icon('down')+'تنزيل الصورة</a><a id="view" class="secondary" href="'+src+'" target="_blank" rel="noopener">'+icon('picture')+'فتح الصورة</a></div><div id="saveHint" role="status">إذا ما بدأ التنزيل داخل التطبيق، افتحي الصورة واضغطي مطوّل عليها، أو انسخي رابطها وافتحيه بالمتصفّح.</div><div class="row tools">'+btn('نسخ رابط الصورة','copy','link','ghost')+btn('مشاركة','share','share','ghost')+'</div><input aria-label="رابط الصورة" id="imageLink" readonly dir="ltr" hidden><div>'+btn('باقي الرسائل','returnPost','envelope','secondary')+'</div></div>',()=>inbox())
 const id=version,help=$('#saveHint'),copy=$('#copy'),share=$('#share'),input=$('#imageLink')
 $('#returnPost').onclick=()=>change(()=>inbox())
 input.value=url;input.onclick=()=>input.select()
 function manual(){input.hidden=false;input.focus();input.select();help.textContent='حدّدي الرابط وانسخيه، وافتحيه بمتصفّح التلفون.'}
 copy.onclick=async()=>{
 try{await navigator.clipboard.writeText(url);copy.innerHTML=icon('check')+'تمّ النسخ';help.textContent='افتحي الرابط بمتصفّح التلفون واضغطي مطوّل على الصورة حتى تحفظيها.'}
 catch{manual()}
 }
 share.hidden=true
 if(navigator.share&&navigator.canShare&&typeof File==='function'){
 fetch(url).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(b=>{
 if(version!==id||!b.type.startsWith('image/'))return
 const payload={files:[new File([b],'Zainab.jpg',{type:'image/jpeg'})]}
 if(navigator.canShare(payload)){
 share.hidden=false;share.onclick=async()=>{try{await navigator.share(payload)}catch(e){if(e.name!=='AbortError')help.textContent='المشاركة ما اشتغلت. اختاري فتح الصورة أو انسخي رابطها.'}}
 }
 }).catch(()=>{})
 }
}
window.addEventListener('pagehide',stopMic)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(stream||ctx){stopMic();if($('#mic')){$('#mic').disabled=false;$('#micStatus').textContent='إذا تحبّين، شغّلي المايك مرّة ثانية.'}}setSound(false)}
 else if(!muted)setSound(true)
})
prologue()
displayAudio(false);if(!muted)setSound(true)
window.addEventListener('load',()=>{for(let src of ['paper','cake2','happy','sunrise']){let img=new Image;img.src=src+'.webp'}})
