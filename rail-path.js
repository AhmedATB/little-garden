'use strict'
// The 3-D path and the illustrated scenes share one navigation & audio lifecycle.
const travel=(()=>{
 const $t=s=>document.querySelector(s)
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
 const pathNames=['station','coach','inspect','trial','verdict','bridge','observatory','postcard','grove','printRide']
 const walkNames=['coach','bridge','observatory']
 const pan=$t('#panorama'),scenery=$t('#scenery')
 const q={z:0,pan:0,pitch:0,spin:0,walk:0,doors:0,blooms:[0,0,0,0,0],stars:0}
 let frame=0,drawAt=0,targetZ=0,scene='',positionX=0,positionY=0,spin=0,door=0,active=false,motion=null,camError=false,warmed=false
 let found=new Set(),plea='',ruling='',star=-1,existing=false,side=0,walking=false,place=0
 let ticketImage='',ticketURL='',ticketFile
 const picks=[
  ['سوّيناها!','أتمنّى وإنتِ تقرين هالتذكرة، تضحكين على ذاك اليوم اللي چنتِ خايفة ما تگدرين. يا رب صار عندج خبر من كثر ما فرحج، دزّيتيه فويس وكلّه ضحك، واضطريتي تعيدينه حتى يفهمون شگلتِ.','يوم توصلين، تذكّري شكد چنتِ شجاعة من بديتي.'],
  ['بالنا مرتاح','أتخيّلج بليلة هادية، يمّج شي دافي وورد عالشبّاك. تفتحين هالتذكرة وتنتبهين إنّ الشي اللي چنتِ تفكّرين بيه كل ليلة، صارلج فترة حتّى ما خطر على بالج. يا رب هيچ لگيتج هالسنة.','يا رب كلّ اللي تمنّيتيه سرّ يصير فرحة عالعلن.'],
  ['ضحكنا هواي','أتمنّى هالسنة صارت عندج سالفة، كلّ ما تحاولين تحچينها تگطعينها من الضحك. واللي يمّج يضحكون وياج، ولحد هسّه محد يعرف شنو نهاية السالفة.','أتمنّى تظلّ ضحكتج توصل لعيونج قبل صوتج.']
 ]
 function reset(){
  found.clear();plea=ruling='';star=-1;existing=false;place=side=0;ticketImage=''
  q.spin=q.pan=q.pitch=q.walk=q.doors=q.z=q.stars=0;q.blooms.fill(0)
  spin=positionX=positionY=door=0
  if(ticketURL)URL.revokeObjectURL(ticketURL);ticketURL='';ticketFile=null
  if(typeof trainAudio!=='undefined')trainAudio.currentTime=0
 }
 function stop(){
  cancelAnimationFrame(frame);motion=null;walking=false;active=false
  document.body.classList.remove('walking')
  main.onpointerdown=main.onpointermove=main.onpointercancel=main.onpointerup=main.onwheel=main.onkeydown=null
 }
 function screen(name){
  scene=name
  const inRide=pathNames.includes(name)
  theme(inRide?trainAudio:homeTheme)
  document.body.classList.toggle('onRails',walkNames.includes(name))
  if(inRide)score.volume=.43
  if(!inRide&&name==='cake')score.volume=.4
  if(name==='garden')warm()
  prepareFootage()
 }
 // Sampled Cycles path for WebViews without a GL context. Only the current section is decoded.
 const footage=new Map(),loaded=new Map(),stills={},filmPlane=document.createElement("canvas")
 filmPlane.width=660;filmPlane.height=1056;scenery.append(filmPlane)
 const filmCtx=filmPlane.getContext("2d")
 let basic=false
 setTimeout(()=>{if(!window.zephyr){basic=true;prepareFootage()}},4500)
 const prepare=name=>{
  if(!basic||reduce||navigator.connection?.saveData||loaded.has(name))return
  loaded.set(name,true)
  fetch('rail-'+name+'.bin').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(bytes=>{
   const end=new Uint8Array(bytes).indexOf(10)
   if(end<1||end>3000)throw Error()
   const header=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,0,end)))
   let offset=end+1
   for(const [key,n] of header){
    const url=URL.createObjectURL(new Blob([new Uint8Array(bytes,offset,n)],{type:'image/webp'}))
    footage.set(key,{url,name})
    offset+=n
   }
   decodeAhead()
  }).catch(()=>loaded.delete(name))
 }
 function decodeAhead(){
  for(const item of footage.values()){
   const want=item.name==='coach'?(scene==='garden'||scene==='station'||scene==='coach'&&q.z<6.5):
    item.name==='approach'?(scene==='coach'||scene==='bridge'&&q.z<14):item.name==='garden'?['trial','verdict','bridge'].includes(scene):scene==='bridge'&&q.z>23
   if(want&&!item.img){
    const el=item.img=new Image();el.decoding='async';el.src=item.url
    if(el.decode)el.decode().catch(()=>{})
   }else if(!want)item.img=null
  }
 }
 function prepareFootage(){
  if(!basic)return
  if(['garden','station','coach'].includes(scene))prepare('coach')
  if(scene==='coach')prepare('approach')
  if(['trial','verdict','bridge'].includes(scene))prepare('garden')
  if(scene==='bridge'&&q.z>23)prepare('pavilion')
  decodeAhead()
 }
 function renderer(){
  window.zephyr.warm().then(ok=>{if(!ok){basic=true;prepareFootage()}})
 }
 function sample(){
  const z=q.z
  if(z<6.45)return Math.round(z*20/6.45)
  if(z<12.6)return 20+Math.round((z-6.45)*20/6.15)
  if(z<12.621)return q.doors>.08?'d'+clamp(Math.round(q.doors*5),1,5):40
  if(z<17.12)return 40+Math.round((z-12.62)*17/4.5)
  if(z<30.8)return 57+Math.round((z-17.12)*12/3.42)%12
  return 69+Math.round((z-30.8)*18/4.87)
 }
 function film(){
  const n=sample()
  const base=q.z<3.45?'salon':q.z<9?'halfway':q.z<14.6?'door':q.z<34?'bridge':'stars'
  const cell=footage.get(String(n)),pic=cell?.img?.naturalWidth?cell.img:stills[base]
  if(pic?.naturalWidth&&scenery.dataset.room!==pic.src){
   filmCtx.drawImage(pic,0,0,660,1056)
   scenery.dataset.room=pic.src
  }
  pan.style.setProperty('--step',(1.025+(cell?.img?.naturalWidth?0:q.walk*.065)).toFixed(3))
  pan.style.setProperty('--look',(q.pan*-1.12).toFixed(2)+'%')
  pan.style.setProperty('--tilt',(q.pitch*4.85).toFixed(2)+'%')
  main.style.setProperty('--spin',q.spin.toFixed(3)+'rad')
 }
 function warm(){
  if(warmed)return
  warmed=true
  if(window.zephyr)renderer()
  else window.addEventListener('trainloaded',renderer,{once:true})
  for(let src of ['station','inspector','salon','halfway','bridge','door','stars']){
   const im=stills[src]=new Image();im.decoding='async';im.src='rail-'+src+'.webp'
  }
  trainAudio.preload='auto'
 }
 function readClock(t){
  frame=requestAnimationFrame(readClock)
  if(document.hidden||t-drawAt<(reduce&&!motion?125:23))return
  const dt=clamp((t-drawAt)/1000,0,.08);drawAt=t
  if(motion){
   const m=motion,f=reduce?1:clamp((t-m.start)/m.ms),ease=f*f*(3-2*f)
   q.z=m.from+(targetZ-m.from)*ease
   q.walk=Math.sin(f*Math.PI)
   if(f===1){
    motion=null;walking=false;q.walk=0;document.body.classList.remove('walking')
    m.done?.();if(!active)return
   }
  }
  const k=reduce?1:1-Math.exp(-dt*9)
  q.pan+=(positionX-q.pan)*k;q.pitch+=(positionY-q.pitch)*k;q.spin+=(spin-q.spin)*k
  q.doors+=(door-q.doors)*(reduce?1:1-Math.exp(-dt*3.6))
  q.stars+=((star<0?0:3)-q.stars)*k
  q.blooms.forEach((v,i)=>{q.blooms[i]+=((groveOpened.has(i)?1:0)-v)*k})
  let rendered=false
  if(!camError&&window.zephyr)try{
   const ready=window.zephyr.paint(q,reduce?0:t/1000)
   if(ready){rendered=true;document.body.classList.add('railReady')}else if(!basic&&window.zephyr.failed?.()){basic=true;prepareFootage()}
  }catch(e){camError=basic=true;prepareFootage();document.body.classList.remove('railReady');console.warn('Panoramic mode',e.message)}
  let offset=50+q.pan*5+Math.min(q.z,13)*.94
  pan.style.setProperty('--shift',offset.toFixed(1)+'%')
  if(!rendered)film()
 }
 function stage(z,open=0){
  active=true;warm();q.z=targetZ=z;door=q.doors=open
  positionX=positionY=q.pan=q.pitch=q.walk=0
  prepareFootage();drawAt=0;frame=requestAnimationFrame(readClock)
 }
 function go(z,done){
  if(walking||busy)return
  walking=true;targetZ=z;positionX=positionY=0
  document.body.classList.add('walking')
  motion={from:q.z,start:performance.now(),ms:clamp(Math.abs(z-q.z)*390,1150,3600),done}
  hush('paper')
 }
 function gestures(advance,swivel=false){
  let drag=null
  main.onpointerdown=e=>{
   if(!e.isPrimary||e.target.closest('button,a')||walking)return
   main.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,base:spin}
  }
  main.onpointermove=e=>{
   if(!drag){
    if(e.pointerType==='mouse'&&!walking&&!reduce){
     positionX=clamp((e.clientX/W-.5)*1.15,-.64,.64);positionY=(.5-e.clientY/H)*.22
    }
    return
   }
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   positionX=clamp(dx/W*2,-1,1);positionY=clamp(dy/H*1.6,-.22,.22)
   if(swivel)spin=drag.base+dx/W*6
   if(-dy>Math.max(34,H*.065)&&-dy>Math.abs(dx)*1.16&&advance){
    drag=null;positionX=positionY=0;advance()
   }
  }
  main.onpointerup=main.onpointercancel=()=>{drag=null;positionX=positionY=0}
  let last=0
  main.onwheel=e=>{
   if(main.scrollHeight>main.clientHeight+4)return
   if(e.deltaY>20&&performance.now()-last>900){last=performance.now();advance?.()}
  }
  main.onkeydown=e=>{if(e.key==='ArrowUp'&&advance&&!e.repeat){e.preventDefault();advance()}}
 }
 const top=(title,sub='')=>'<header class="railHead"><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</header>'
 const tag=i=>'<span aria-hidden="true" class="railFlower" style="--tx:'+i%3*50+'%;--ty:'+(i>2?100:0)+'%"></span>'
 const rotateIn=el=>{if(!reduce)el.animate([{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:290,easing:'ease-out'})}
 function station(){
  warm()
  page('station','<section class="platform">'+top('قطار الثلاثين','بين الورد لگيتِ تذكرة باسمج…')+
   '<div class="boarding"><button class="trainPass" aria-label="اقطعي التذكرة واصعدي القطار" id="tear"><span class="passStub">'+icon('star')+'<b>٣٠</b>كانون الأوّل</span><span class="passMain"><span class="passTitle">زينب</span><span>من حديقة الورد إلى المرصد</span><span class="passFlowers">'+picked.map(tag).join('')+'</span></span></button><p>اسحبي طرف التذكرة أو المسيها</p></div></section>',()=>garden())
  const b=$('#tear'),stub=$('.passStub')
  let x=0,y=0,hold=false,cut=false
  function board(){
   if(cut||busy)return
   cut=true;hush('paper')
   const r=stub.getBoundingClientRect();sprinkle(r.left+r.width/2,r.top,36,140)
   if(!reduce)stub.animate([{transform:getComputedStyle(stub).transform},{transform:'translate(-52px,120px) rotate(-32deg)',opacity:0}],{duration:395,fill:'forwards'})
   later(()=>change(()=>coach(0)),230)
  }
  b.onclick=board
  b.onpointerdown=e=>{if(!e.isPrimary)return;x=e.clientX;y=e.clientY;hold=true;b.setPointerCapture(e.pointerId)}
  b.onpointermove=e=>{
   if(!hold||cut)return
   const u=e.clientX-x,v=e.clientY-y,a=clamp(Math.hypot(u,v)/57)
   stub.style.transform='translate('+u*.32+'px,'+v*.48+'px) rotate('+(-16*a)+'deg)'
   if(a>=1)board()
  }
  b.onpointerup=b.onpointercancel=()=>{hold=false;stub.style.transform=''}
 }
 function coach(n){
  page('coach','<section class="railScene" id="walk"></section>',station)
  stage([0,6.45,12.6][n]);coachStop(n)
 }
 function coachStop(i){
  const text=[
   ['عربة الحلو','نداء عاجل لمحامية شركتنا!','اختفت فراولة من كيكة عيد ميلادج، والمفتّش يطلب حضورج فوراً.','أمشي بالممر'],
   ['لحظة…','المفتّش دزّ ملاحظة ثانية.','«جيبي وياج ملعقة… أقصد ورقة وقلم، حتى نحقّق بالموضوع».','ألحق الآثار'],
   ['وصلنا','ورا هالباب آخر واحد شاف الفراولة.','دگّي الباب وشوفي منو يفتحلج.','أدگّ الباب']
  ][i]
  const el=$('#walk')
  el.innerHTML=top(text[0],text[1])+'<div class="railCenter">'+(i===1?'<div class="tracks">'+icon('paw').repeat(4)+'</div>':'')+(i===2?'<button id="knock" aria-label="دگّي باب العربة">'+icon('paw')+'</button>':'')+'</div><footer class="railFoot"><p>'+text[2]+'</p>'+btn(text[3],'walkOn',i===2?'paw':'star')+(i<2?'<small>أو اسحبي لفوگ حتى تمشين</small>':'')+'</footer>'
  rotateIn(el)
  back.onclick=i?()=>coach(i-1):station
  function next(){
   if(busy||walking)return
   if(i<2)go(i?12.6:6.45,()=>coachStop(i+1))
   else{
    walking=true;hush('stamp');later(()=>{hush('stamp');meow();door=1},270)
    later(()=>change(inspect),1550)
   }
  }
  $('#walkOn').onclick=next;if(i===2)$('#knock').onclick=next
  gestures(next)
 }
 const evidence=[
  ['الصحن','المفتّش گال الفراولة هربت من الصحن. زين، ليش خلّت شعرها الأخضر وراها؟',23,68.9,17.9,65.2],
  ['آثار الكفوف','گال «هاي آثاري، چنت ألاحگها». لعد وين آثار الفراولة اللي هربت؟',72,68,78,63.7],
  ['شوارب المفتّش','سألته شنو هالحمرة بشواربك؟ گال «أحمر شفاه». گتله والكريمة؟ سكت.',65.3,43.8,76,46]
 ]
 function inspect(){
  page('inspect','<section class="caseFile"><div class="caseArt"><img src="rail-inspector.webp" alt="المفتّش بشواربه كريمة، يمّه صحن فاضي وآثار كفوف بالفراولة">'+evidence.map((e,i)=>'<button aria-label="تفحّصي '+e[0]+'" data-clue="'+i+'" class="clue" style="left:'+e[4]+'%;top:'+e[5]+'%">'+icon('star')+'</button>').join('')+
    '</div>'+top('قضيّة الفراولة','فتّشي عن الأدلّة')+'<footer class="casePanel"><div class="evidenceInfo" aria-live="polite"></div><div class="caseActions"></div></footer></section>',()=>coach(2))
  const info=$('.evidenceInfo'),actions=$('.caseActions'),clues=[...main.querySelectorAll('.clue')]
  function trace(i){
   if(busy)return
   if(i!=null){
    let e=evidence[i];found.add(i)
    let r=clues[i].getBoundingClientRect();sprinkle(r.left+r.width*.5,r.top+r.height*.5,28,101)
    if(i===2)meow();else hush('paper')
    info.innerHTML='<p>'+e[1]+'</p>';rotateIn(info)
   }else info.innerHTML='<p>«حضرة المحامية، آني فتّشت كلّ العربة. ما بقى غير تفَتّشيني آني». </p>'
   $('.railHead p').textContent=found.size===3?'ثلاث أدلّة… ومتّهم واحد.':'المسي اللمعات وفتّشي عن الأدلّة'
   clues.forEach((c,j)=>{
    c.classList.toggle('found',found.has(j));c.classList.toggle('viewing',i===j)
    c.innerHTML=icon(found.has(j)?'check':'star')
    c.setAttribute('aria-pressed',found.has(j))
   })
   if(found.size===3){
    actions.innerHTML=btn('نسمع دفاعه','defence','scales')
    $('#defence').onclick=()=>change(()=>trial(0))
   }else actions.innerHTML='<div class="pawCount" aria-label="الأدلّة '+groveDigits(found.size)+' من ٣">'+[0,1,2].map(i=>'<span class="'+(i<found.size?'caught':'')+'">'+icon('paw')+'</span>').join('')+'</div>'
  }
  clues.forEach((b,i)=>b.onclick=()=>trace(i));trace(found.size===3?2:null)
 }
 function trial(n){
  const isAnswer=n===1
  const msg=isAnswer?(plea==='why'?'«أحمد گال ذوقوا الكيكة قبل لا توصل لزينب. ذُقت فراولة… وبعدين حبيت أتأكّد من شهادتي».':'«آني بريء. الفراولة چانت راح توگع من الكيكة، فتحت حلگي حتى ألحگها. هذا إنقاذ، أستاذة!»'):'«قبل التحقيق، ممكن أوكّلج محامية عنّي؟ أتعابج نصّ الفراولة… لحظة، خلّيها وردة».'
  page('trial','<section class="caseFile"><div class="caseArt"><img src="rail-inspector.webp" alt="المفتّش ينتظر الحكم"></div>'+top(isAnswer?'الحُكم إلج':'المفتّش يطلب محامية')+
   '<footer class="casePanel"><p>'+msg+'</p><div class="caseActions row">'+
   (isAnswer?btn('أعفو عنه','forgive','heart')+btn('أغرّمه ورد','fine','flower','secondary'):btn('ليش أكلتها؟','why')+btn('تعترف لو لا؟','confess',null,'secondary'))+
   '</div></footer></section>',isAnswer?()=>trial(0):inspect)
  for(const b of main.querySelectorAll('.caseActions button'))b.onclick=()=>{
   if(isAnswer){ruling=b.id;hush('stamp');change(verdict)}
   else{plea=b.id;meow();trial(1)}
  }
 }
 function verdict(){
  const sorry=ruling==='forgive'
  page('verdict','<section class="caseFile"><div class="caseArt"><img src="rail-inspector.webp" alt="المفتّش بعد الحكم"></div>'+top(sorry?'عفو عيد الميلاد':'غرامة خمس وردات')+
    '<footer class="casePanel"><p>'+(sorry?'من الفرحة، راح يجيبلج وردة. بس گال «هي عفت عنّي، شلون أرجعلها بوردة وحدة؟» ورجع بخمسة.':'المفتّش قدّم اعتراض. گال «خمس وردات هواي على فراولة وحدة». من سمع البديل يرجّع الفراولة… وافق فوراً.')+'</p><div class="caseActions">'+btn('نشوف الورد','roses','flower')+'</div></footer></section>',()=>trial(1))
  later(meow,120)
  $('#roses').onclick=()=>change(()=>roses(0,false,true))
 }
 function roses(i=0,show=false,enter=false){
  page('bridge','<section id="walk" class="railScene"></section>',verdict)
  stage(enter?12.62:17.12+i*3.42,1)
  if(enter)go(17.12,()=>roseStop(0,false))
  else roseStop(i,show)
 }
 function roseStop(i,show){
  const w=groveWishes[i];place=i;prepareFootage()
  const el=$('#walk')
  const isOpen=show||groveOpened.has(i)
  if(isOpen){groveOpened.add(i);groveActive=i}
  el.style.setProperty('--bud',w.color)
  el.innerHTML=top('ممشى الأمنيات')+
  '<nav class="petalDots" aria-label="وردات الممشى">'+groveWishes.map((v,j)=>'<button style="--c:'+v.color+'" aria-label="'+v.title+'" aria-current="'+(i===j?'step':'false')+'" class="'+(groveOpened.has(j)?'lit':'')+'" data-rose="'+j+'">'+icon('flower')+'</button>').join('')+'</nav>'+
  '<div class="railCenter"><button id="heartBloom" class="floatObject" aria-label="وردة '+w.title+'" aria-pressed="'+isOpen+'">'+tag(w.tile)+'</button></div>'+
  '<footer class="railFoot">'+(isOpen?'<h3>'+w.title+'</h3><p>'+w.text+'</p>'+btn(i===4?'للمرصد':'للوردة الجاية','advance','star'):'<p>المسي الوردة حتى تتفتّح، ولفّيها بإصبعج.</p>'+btn('أفتّحها','advance','flower'))+
  '<button class="ghost" id="gardenMap">أشوف الورد كلّه</button></footer>'
  back.onclick=i?()=>jump(i-1):verdict
  function jump(j){
   if(walking||busy||j===i)return
   go(17.12+j*3.42,()=>roseStop(j,groveOpened.has(j)))
  }
  function bloom(){
   if(walking||busy)return
   spin+=1.44
   sprinkle(W/2,H*.46,36,130,w.color)
   if(isOpen)return
   hush('paper');roseStop(i,true);rotateIn($('.railFoot'))
   if(groveOpened.size===5)shower(W*.5,H*.46)
  }
  function onward(){
   if(!isOpen){bloom();return}
   if(i===4){go(35.67,()=>dome());return}
   jump(i+1)
  }
  const bud=$('#heartBloom')
  bud.onclick=bloom
  dragTurn(bud)
  $('#advance').onclick=onward
  $('#gardenMap').onclick=()=>{groveActive=isOpen?i:null;change(grove)}
  for(const b of main.querySelectorAll('[data-rose]'))b.onclick=()=>jump(+b.dataset.rose)
  gestures(onward,true)
 }
 function dragTurn(el){
  let start=null
  el.onpointerdown=e=>{start=[e.clientX,spin];el.setPointerCapture(e.pointerId)}
  el.onpointermove=e=>{if(start)spin=start[1]+(e.clientX-start[0])/W*8}
  el.onpointercancel=el.onlostpointercapture=()=>{start=null}
 }
 function dome(){
  page('observatory','<section class="railScene" id="walk"></section>',()=>roses(place))
  stage(35.67,1)
  const el=$('#walk')
  el.innerHTML=top('مرصد زينب','تخيّلي اليوم عيد ميلادج الجاي…')+
   '<div class="railCenter"><div class="floatObject" id="planet" aria-hidden="true"><div class="astrolabe">'+icon('star')+'</div></div></div>'+
   '<footer class="railFoot"><p>لو زينب مال السنة الجاية تگدر تدزّلج جملة وحدة، شتحبّين تگولج؟</p><div id="constellation">'+picks.map(([title],i)=>'<button class="orbitPick" data-star="'+i+'">'+icon('star')+title+'</button>').join('')+'</div></footer>'
  gestures(null,true);dragTurn($('#planet'))
  for(const b of main.querySelectorAll('.orbitPick'))b.onclick=()=>{
   if(busy)return
   star=+b.dataset.star;existing=true;side=0;ticketImage=''
   spin+=2.07
   for(const c of main.querySelectorAll('.orbitPick'))c.disabled=true
   burst(W/2,H*.43);shower(W/2,H*.5)
   hush('paper');later(()=>change(()=>postcard(false),true),490)
  }
 }
 function postcard(fromInbox=false){
  if(star<0){dome();return}
  const fromMail=fromInbox===true
  const turn=()=>{side=1-side;hush('paper');render(true)}
  const msg=picks[star],pardoned=ruling==='forgive'
  const ps=pardoned?'«تذكّرت من عفيتي عنّي. هالسنة رجّعتلج الفراولة، وخليت يمّها وحدة زيادة. بس لا تعدّيهن».':'«تمّ تسديد الغرامة. خمس وردات كاملة. أرجو شطب اسمي من سجلّ السوابق… ويفضّل قبل توزيع الكيكة».'
  page('postcard','<section class="postRide"><article class="souvenirNote" id="tomorrow"></article><div id="rideButtons"></div></section>',fromMail?()=>inbox():dome)
  function render(animate){
   const t=$('#tomorrow')
   t.innerHTML='<div class="storyDate">'+icon(side?'paw':'star')+(side?'على ظهر التذكرة':'٣٠ كانون الأوّل، بعد سنة')+'</div>'+
    '<h2>'+(side?'ملاحظة من المفتّش':msg[0])+'</h2><p>'+(side?ps:msg[1])+'</p>'+
    (side?'<p class="dedication">وأني من عندي، يا زينب، '+(groveOpened.size===5?'عندي أمنية سادسة. ':'')+'أتمنّالج تعاملين نفسج بنفس الطيبة اللي تعاملين بيها الناس.</p>':'<p class="dedication">'+msg[2]+'</p>')+
    '<span class="autograph">أحمد</span><span class="cardFlowers">'+picked.map(tag).join('')+'</span>'
   if(animate&&!reduce)t.animate([{transform:'perspective(900px) rotateY(96deg)',opacity:.4},{transform:'perspective(900px) rotateY(0)',opacity:1}],{duration:400,easing:'ease-out'})
   $('#rideButtons').innerHTML='<div class="row">'+btn(side?'وجه التذكرة':'اقلبي التذكرة','flip','play','secondary')+btn('أحفظها','take','down','secondary')+'</div>'+btn(fromMail?'باقي الرسائل':'وين الكيكة؟','goCake',fromMail?'envelope':'gift')
   $('#flip').onclick=turn
   $('#take').onclick=()=>printTicket(fromMail)
   $('#goCake').onclick=()=>{theme(homeTheme);if(fromMail)change(()=>inbox());else change(cake,true)}
   if(side&&animate)meow()
  }
  render(false)
 }
 function mail(){
  if(star<0||!existing){$('#rideAgain').remove();return}
  $('#rideAgain').innerHTML=btn('تذكرة القطار','myTrip','star','ghost')
  $('#myTrip').onclick=()=>{side=0;theme(trainAudio);change(()=>postcard(true))}
 }
 function printTicket(fromMail){
  if(!ticketImage){
   const c=document.createElement('canvas'),b=c.getContext('2d')
   c.width=1080;c.height=1920
   const img=$('#postcardArt')
   b.fillStyle='#081231';b.fillRect(0,0,1080,1920)
   if(img.naturalWidth)b.drawImage(img,0,0,1080,1920)
   let shade=b.createLinearGradient(0,950,0,1910);shade.addColorStop(0,'#070d2900');shade.addColorStop(.31,'#080e2af5');shade.addColorStop(1,'#060920')
   b.fillStyle=shade;b.fillRect(0,950,1080,970)
   b.strokeStyle='#f5d296';b.lineWidth=2;b.strokeRect(36,36,1008,1848)
   b.direction='rtl';b.textAlign='center'
   function label(txt,y,font,color='#ffedc3',w=907){b.font=font;b.fillStyle=color;b.fillText(txt,540,y,w)}
   label('تذكرة إلى عيد ميلادج الجاي',170,'48px Type')
   label('زينب',398,'190px Ink')
   label(picks[star][0],1370,'90px Ink')
   label(picks[star][2],1510,'58px Book','#fff4e6')
   picked.forEach((i,j)=>sprig(b,540+(j-1)*113,1645,j===1?155:122,i,(j-1)*.26))
   label('٣٠ كانون الأوّل    ✦    من أحمد',1803,'46px Book')
   ticketImage=c.toDataURL('image/jpeg',.94)
   if(ticketURL?.startsWith('blob:'))URL.revokeObjectURL(ticketURL)
   ticketURL='';ticketFile=null
   try{
    const b64=atob(ticketImage.split(',')[1])
    const bytes=Uint8Array.from(b64,x=>x.charCodeAt(0))
    ticketFile=new File([bytes],'Zainab-30.jpg',{type:'image/jpeg'})
    ticketURL=URL.createObjectURL(ticketFile)
   }catch{}
  }
  if(!ticketURL)ticketURL=ticketImage
  page('printRide','<div class="center printPage"><h2>تذكرة زينب</h2><img class="cardImg" alt="تذكرة القطار بأمنيتج وورداتج" src="'+ticketImage+'"><div class="row"><a class="cta" id="grab" download="Zainab-30.jpg" href="'+ticketURL+'">'+icon('down')+'تنزيل التذكرة</a><a class="secondary" href="'+ticketURL+'" target="_blank" rel="noopener">'+icon('picture')+'فتح الصورة</a></div><p id="printHelp">تكدرين هم تضغطين مطوّل عالصورة.</p><div class="row">'+btn('مشاركة','shareTicket','share','ghost')+btn('رجوع','returnRide',null,'secondary')+'</div></div>',()=>postcard(fromMail))
  const share=$('#shareTicket')
  share.hidden=true
  if(ticketFile&&navigator.share&&navigator.canShare?.({files:[ticketFile]})){
   share.hidden=false;share.onclick=async()=>{
    try{await navigator.share({files:[ticketFile]})}catch(e){if(e.name!=='AbortError')$('#printHelp').textContent='جرّبي فتح الصورة واضغطي عليها مطوّل.'}
   }
  }
  $('#returnRide').onclick=()=>postcard(fromMail)
 }
 return {reset,screen,stop,warm,station,coach,inspect,roses,resume:()=>roses(place),dome,postcard,mail}
})()

// Keep the whole drawing area aligned with mobile in-app browser chrome.
// Preserve intentional pinch zoom. Never scale the page or lock user zoom.
;(()=>{
 const root=document.documentElement,visual=window.visualViewport
 let pending=false
 function fit(){
  pending=false
  const zoom=visual?.scale||1
  let w=root.clientWidth,h=window.innerHeight
  if(visual&&Math.abs(zoom-1)<.025){w=Math.min(w,visual.width);h=visual.height}
  if(!h||!w)return
  root.style.setProperty('--visibleW',Math.round(w)+'px')
  root.style.setProperty('--visibleH',Math.round(h)+'px')
  scheduleSkyResize()
 }
 function next(){if(!pending){pending=true;requestAnimationFrame(fit)}}
 for(const name of ['resize','pageshow','orientationchange'])addEventListener(name,next)
 visual?.addEventListener('resize',next)
 fit()
})()
