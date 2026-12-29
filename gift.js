'use strict'
const $=s=>document.querySelector(s),main=$('#main'),back=$('#back'),sound=$('#sound'),homeTheme=$('#score'),trainAudio=$('#trainAudio'),purr=$('#purr'),post=$('#post')
let score=homeTheme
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
trainAudio.volume=.43;score.volume=.51;purr.volume=.72
function displayAudio(on){
 playing=on
 const enabled=!muted
 sound.title=enabled?(on?'إيقاف الصوت':'كتم الصوت قبل البدء'):'تشغيل الصوت'
 sound.setAttribute('aria-label',sound.title)
 sound.setAttribute('aria-pressed',String(enabled))
 sound.dataset.enabled=String(enabled)
 $('.soundLabel').textContent=enabled?(on?'الصوت شغّال':'يبدأ باللمس'):'الصوت مكتوم'
 $('.bars').classList.toggle('playing',on)
}
function setSound(on){
 const attempt=++soundAttempt
 if(!on||muted){homeTheme.pause();trainAudio.pause();purr.pause();midnightTrack.pause();displayAudio(false);return}
 if(document.body.dataset.screen==='eve' && openingInProgress && !midnightTrack.ended)midnightTrack.play().catch(()=>{})
 displayAudio(!score.paused)
 score.play().then(()=>{if(attempt===soundAttempt&&!muted)displayAudio(true)}).catch(()=>{if(attempt===soundAttempt)displayAudio(false)})
 // Most browsers require an actual user gesture before a Web Audio context.
 if(fx||navigator.userActivation?.isActive){try{fx??=new (window.AudioContext||window.webkitAudioContext)();fx.resume().catch(()=>{})}catch{}}
}
function unlockSound(e){
 if(!muted&&!document.hidden&&(!playing||score.paused||!fx)&&!e.target.closest?.('#sound'))setSound(true)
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
for(const ev of ['pointerdown','pointerup','touchend','keydown','click'])document.addEventListener(ev,unlockSound,{capture:true,passive:true})
window.addEventListener('pageshow',()=>{if(!muted&&!document.hidden&&score.paused)setSound(true)})
function theme(next){
 if(score===next)return
 const last=score;last.pause()
 score=next;score.volume=next===homeTheme?.51:.43
 if(!muted&&!document.hidden)setSound(true)
}

function later(fn,ms){delays.push(setTimeout(fn,reduce?Math.min(70,ms):ms))}
function leave(){
 version++;busy=false;main.inert=false;stopMic();delays.forEach(clearTimeout);delays=[];cancelAnimationFrame(gardenFrame)
 leaveCelebration();travel.stop()
 // Direct back navigation and animated transitions share the same cleanup.
 // Finish the outgoing scene's compositor/filled animations before replacing it.
 // Do not cancel the separate curtain or backdrop transitions.
 if(typeof main.getAnimations==='function')main.getAnimations({subtree:true}).forEach(a=>a.cancel())
 main.style.removeProperty('transform');main.style.removeProperty('opacity')
 $('#floating').replaceChildren()
}
function page(name,html,prev){
 leave();main.replaceChildren();document.body.dataset.screen=name;travel.screen(name);main.innerHTML=html;main.scrollTop=0;main.scrollLeft=0;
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
 travel.reset()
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
 if(reset){travel.reset();picked=[];growing=[];angle=0;groveOpened.clear();groveActive=null;groveSecretOpened=false}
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
 msg.insertAdjacentHTML('beforeend','<div class="row">'+btn('تذكرة بين الورد','next','star')+btn('أغيّر الورد','redo','flower','ghost')+'</div>')
 travel.warm();$('#next').onclick=()=>{theme(trainAudio);change(travel.station)};$('#redo').onclick=()=>garden(true)
 let img=new Image();img.src=portrait()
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
// A slower, self-paced walk after the personalised bouquet. Each flower
// is an independent little discovery, and the cake is never locked.
const groveWishes=[
 {title:'راحة البال',icon:'moon',color:'#e4c8ff',tile:2,text:'أتمنّالج صبح تفتحين بيه عيونج قبل المنبّه، تتذكّرين ما عندج شي مستعجل، وتردّين تنامين من طيب خاطر.'},
 {title:'أوّل مرّة',icon:'star',color:'#95dcea',tile:4,text:'يا رب تجرّبين شغلة من زمان بخاطرج، وتطلع حلوة لدرجة تسألين نفسج «آني وين چنت عنها؟»'},
 {title:'حقّ الاعتراض',icon:'sun',color:'#ffc58c',tile:0,text:'حضرة المحامية، إذا يوم گلتِ لنفسج «ما أگدر»، آني من هسّه مقدّم اعتراض. خلّينا نشوف شراح تسوّين من تجرّبين.'},
 {title:'نجاح يشبهج',icon:'scales',color:'#ff9fbc',tile:1,text:'أتمنّالج لحظة يصفّگولج بيها هواي ناس، وإنتِ بعينج تدوّرين على وجه واحد، وتلگينه أفرح منج.'},
 {title:'أعترف لج بشغلة',icon:'flower',color:'#ffe5b0',tile:3,text:'من جرّبت هالموقع ضحكت وفرحت، وهو أصلاً مو عيد ميلادي. چنت أتخيّلج تفتحينه. يا رب هسّه ضحكتج أكبر من ضحكتي.'}
]
const groveOpened=new Set()
let groveActive=null,groveSecretOpened=false
const groveDigits=n=>String(n).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[Number(c)])
function groveBud(){
 return '<svg class="groveBud" viewBox="0 0 64 64" aria-hidden="true"><path class="budStem" d="M32 55V39M32 49Q18 52 15 41Q26 39 32 49M32 44Q43 46 50 33Q38 33 32 44"/><path class="budShell" d="M32 40C11 32 14 20 17 18Q29 18 32 32Q35 18 47 18C51 29 45 37 32 40Z"/><path class="budHeart" d="M32 37C21 24 24 15 32 9C40 15 43 24 32 37Z"/><path class="budGlint" d="M32 9L32 4M12 17L8 14M52 17L56 14"/></svg>'
}
function grove(){
 const goBack=travel.resume
 const bloomButtons=groveWishes.map((w,i)=>'<button class="groveBloom" type="button" data-bloom="'+i+'" style="--bloom:'+w.color+';--bx:'+((w.tile%3)*50)+'%;--by:'+(w.tile>2?100:0)+'%" aria-label="افتحي وردة '+w.title+'" aria-controls="groveWish" aria-pressed="false"><span class="groveDisc" aria-hidden="true">'+groveBud()+'<span class="grovePetals"></span><span class="groveMark">'+icon('check')+'</span></span><span class="groveTag">'+w.title+'</span></button>').join('')
 page('grove','<section class="groveScene"><header class="groveHead"><div class="groveEyebrow">'+icon('flower')+' ممشى الأمنيات '+icon('flower')+'</div><h2>من وردة لوردة</h2><p>كل وردة إلها حچي، افتحي اللي يناديج.</p></header><div class="groveMap" id="groveMap"><svg class="groveVines" viewBox="0 0 400 270" preserveAspectRatio="none" aria-hidden="true"><g class="groveThreads"><path data-vine="0" d="M200 143C117 147 100 123 72 65"/><path data-vine="1" d="M200 143C198 107 209 85 200 54"/><path data-vine="2" d="M200 143C281 147 300 123 328 65"/><path data-vine="3" d="M200 143C168 151 159 183 116 194"/><path data-vine="4" d="M200 143C231 151 242 183 284 194"/></g><g class="groveLeaves"><path d="M111 113Q79 99 92 91Q110 94 111 113M146 140Q126 119 137 115Q153 123 146 140M195 100Q176 85 185 79Q200 85 195 100M289 113Q321 99 308 91Q290 94 289 113M254 140Q274 119 263 115Q247 123 254 140M164 171Q143 158 140 168Q148 181 164 171M236 171Q257 158 260 168Q252 181 236 171"/></g><g class="groveVineStars"><circle cx="101" cy="130" r="2"/><circle cx="153" cy="82" r="1.5"/><circle cx="247" cy="82" r="1.5"/><circle cx="299" cy="130" r="2"/><circle cx="199" cy="223" r="2"/></g></svg>'+bloomButtons+'<div class="groveProgress" id="groveProgress" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="0" aria-label="الوردات المفتوحة"><svg viewBox="0 0 58 58" aria-hidden="true"><circle class="groveRingTrack" cx="29" cy="29" r="25"/><circle class="groveRingFill" id="groveRingFill" pathLength="100" cx="29" cy="29" r="25" stroke-dasharray="0 100"/></svg><span id="groveCount" aria-hidden="true">٠/٥</span></div><button class="groveSecret" id="groveSecret" type="button" aria-label="افتحي آخر أمنية" aria-controls="groveWish" aria-pressed="false" hidden>'+icon('star')+'</button></div><article class="groveWish" id="groveWish" aria-live="polite" aria-atomic="true"><div class="groveWishIcon" id="groveWishIcon">'+icon('flower')+'</div><h3 id="groveWishTitle">خلي الورد يحچي</h3><p id="groveWishText">خذي وقتج. كلّهن يتفتّحن بلمسة، وكل وحدة تخبّي إلج شي حلو.</p><button id="groveReturnMap" class="groveReturnMap" type="button" aria-label="الرجوع إلى الوردات" hidden>'+icon('flower')+'أرجع للورد</button></article><footer class="groveFoot">'+btn('نروح للمرصد','groveContinue','star')+'<p id="groveFootnote">براحتج، تكدرين تكمّلين بأي وقت.</p></footer></section>',goBack)
 const flowers=[...main.querySelectorAll('.groveBloom')],panel=$('#groveWish'),map=$('#groveMap')
 const progress=$('#groveProgress'),ring=$('#groveRingFill'),secret=$('#groveSecret'),returnMap=$('#groveReturnMap')
 const vines=[...map.querySelectorAll('[data-vine]')]
 // Scroll only the stage, and only when the selected wish would be clipped.
 // Do not move focus away from the bloom the visitor just opened.
 function showWishWhenNeeded(){
  const screen=main.getBoundingClientRect()
  if(panel.getBoundingClientRect().bottom<=screen.bottom-8)return
  returnMap.hidden=false
  const bottom=panel.getBoundingClientRect().bottom
  main.scrollBy({top:Math.max(0,bottom-screen.bottom+12),behavior:reduce?'auto':'smooth'})
 }
 returnMap.onclick=()=>{
  returnMap.hidden=true
  const screen=main.getBoundingClientRect(),r=map.getBoundingClientRect()
  main.scrollTo({top:Math.max(0,main.scrollTop+r.top-screen.top-52),behavior:reduce?'auto':'smooth'})
 }
 function updateProgress(){
  const n=groveOpened.size
  ring.setAttribute('stroke-dasharray',(n*20)+' 100')
  progress.setAttribute('aria-valuenow',String(n))
  $('#groveCount').textContent=groveDigits(n)+'/٥'
  const all=n===groveWishes.length
  map.classList.toggle('groveComplete',all)
  map.classList.toggle('groveBlessed',groveSecretOpened)
  secret.hidden=!all
  secret.setAttribute('aria-pressed',String(groveActive==='secret'))
  vines.forEach((v,i)=>v.classList.toggle('litVine',groveOpened.has(i)))
  $('#groveFootnote').textContent=all?(groveSecretOpened?'هاي كلّ أمنياتج. نرجع للمرصد؟':'تفتّحت الحديقة كلها! المسِي النجمة بالنص.'):'براحتج، تكدرين تكمّلين بأي وقت.'
 }
 function refreshBlooms(){
  flowers.forEach((item,k)=>{
   const seen=groveOpened.has(k),selected=k===groveActive
   item.classList.toggle('isBlooming',seen)
   item.classList.toggle('isCurrent',selected)
   item.setAttribute('aria-pressed',String(selected))
   item.setAttribute('aria-label',(seen?'وردة ':'افتحي وردة ')+groveWishes[k].title+(seen?'، مفتوحة':''))
  })
 }
 function reveal(i,animate=true){
  if(busy)return
  const w=groveWishes[i],b=flowers[i],fresh=!groveOpened.has(i)
  groveOpened.add(i);groveActive=i
  refreshBlooms()
  panel.style.setProperty('--wishColor',w.color)
  $('#groveWishIcon').innerHTML=icon(w.icon)
  $('#groveWishTitle').textContent=w.title
  $('#groveWishText').textContent=w.text
  updateProgress()
  if(animate){
   showWishWhenNeeded()
   hush('paper')
   if(!reduce){
    panel.getAnimations().forEach(a=>a.cancel())
    panel.animate([{opacity:.53,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
    if(fresh){
     const r=b.querySelector('.groveDisc').getBoundingClientRect()
     sprinkle(r.x+r.width/2,r.y+r.height/2,27,72,w.color)
     b.querySelector('.grovePetals').animate([{opacity:0,scale:.42,rotate:'-12deg'},{opacity:1,scale:1.12,rotate:'3deg',offset:.78},{opacity:1,scale:1,rotate:'0deg'}],{duration:650,easing:'cubic-bezier(.19,.72,.32,1)'})
     if(groveOpened.size===groveWishes.length){
      const r=map.getBoundingClientRect()
      later(()=>shower(r.x+r.width/2,r.y+r.height*.67),120)
     }
    }
   }
  }
 }
 function revealSecret(animate=true){
  if(busy||groveOpened.size!==groveWishes.length)return
  const fresh=!groveSecretOpened
  groveSecretOpened=true;groveActive='secret'
  refreshBlooms()
  panel.style.setProperty('--wishColor','#ffe3aa')
  $('#groveWishIcon').innerHTML=icon('heart')
  $('#groveWishTitle').textContent='وأمنية أخيرة'
  $('#groveWishText').textContent='خلصت الوردات، بس بقت وحدة ما إلها لون. يا رب باليوم اللي تحتاجين بيه أحد يتذكّرج من نفسه، يدگ تلفونج قبل لا تطلبين.'
  updateProgress()
  if(animate){
   showWishWhenNeeded()
   hush('paper')
   if(!reduce){
    const r=secret.getBoundingClientRect()
    if(fresh){sprinkle(r.x+r.width/2,r.y+r.height/2,70,155,'#ffdf9e');shower(r.x+r.width/2,r.y+r.height/2)}
    panel.getAnimations().forEach(a=>a.cancel())
    panel.animate([{opacity:.45,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:510,easing:'ease-out'})
   }
  }
 }
 flowers.forEach((b,i)=>{b.onclick=()=>reveal(i)})
 secret.onclick=()=>revealSecret()
 refreshBlooms();updateProgress()
 if(groveActive==='secret')revealSecret(false)
 else if(groveActive!==null)reveal(groveActive,false)
 $('#groveContinue').onclick=()=>change(travel.dome)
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
 page('cake','<section class="scene"><div><h2>غمّضي عيونج وتمنّي</h2><p>ما راح أسألج شنو هي. بس يا رب تصير.</p></div><button class="cakeBox" aria-label="إطفاء الشموع باللمس"><img src="cake2.webp" alt="كيكة ورد وتوت بثلاث شمعات">'+[38.8,50,60.9].map((x,i)=>'<span class="flame" style="left:'+x+'%;top:'+(i===1?2.35:3.1)+'%;animation-delay:-'+(i*.29)+'s"></span>').join('')+'</button><div><div class="row">'+btn('أنفخ بالمايك','mic','mic')+btn('أطفيها بلمسة','touch',null,'secondary')+'</div><div id="micStatus" role="status">الصوت يبقى بجهازج وما ينحفظ.</div></div></section>',travel.postcard)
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
 page('inbox','<section class="postRoom"><div class="postTitle"><h2>إلج، لباقي السنة</h2><p>عيد ميلادج يوم واحد، وحبّيت أفرّحج بأكثر من يوم.</p></div><div class="mailStack">'+lettersForLater.map((a,i)=>'<button class="packet p'+i+'" aria-label="'+a.subject+'"><span class="lip"></span><span class="tag">'+a.subject+'</span>'+wax(a.icon)+'</button>').join('')+'</div><div class="postActions">'+btn('خلفيّة ورداتي','souvenir','picture')+btn('منو حَرَس البريد؟','guard','paw','secondary')+'</div><div id="rideAgain"></div><button id="restart" class="ghost">'+icon('play')+'من البداية</button></section>',fromHome?prologue:()=>afterword(true))
 document.querySelectorAll('.packet').forEach((p,i)=>p.onclick=()=>{hush('paper');p.classList.add('opened');later(()=>change(()=>openLater(i)),330)})
 $('#souvenir').onclick=()=>change(card)
 $('#guard').onclick=()=>change(meet)
 $('#restart').onclick=()=>{travel.reset();change(prologue)};travel.mail()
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
window.addEventListener('pagehide',()=>{stopMic();setSound(false)})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(stream||ctx){stopMic();if($('#mic')){$('#mic').disabled=false;$('#micStatus').textContent='إذا تحبّين، شغّلي المايك مرّة ثانية.'}}setSound(false)}
 else if(!muted)setSound(true)
})
prologue()
displayAudio(false);if(!muted&&!document.hidden)setSound(true)
window.addEventListener('load',()=>{for(let src of ['paper','cake2','happy','sunrise']){let img=new Image;img.src=src+'.webp'}})
