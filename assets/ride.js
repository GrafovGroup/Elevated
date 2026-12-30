'use strict'
// Short local sound effects. Create an audio context only on explicit opt-in.
function cabSounds(toggle,listen){
 let audio,motor
 if(!window.AudioContext)toggle.hidden=true
 function sound(frequency,end,peak,seconds,type='sine'){
   if(!audio||document.hidden)return
   const source=audio.createOscillator(),volume=audio.createGain(),time=audio.currentTime
   source.type=type
   source.frequency.setValueAtTime(frequency,time)
   source.frequency.linearRampToValueAtTime(end,time+seconds*.65)
   volume.gain.setValueAtTime(0,time)
   volume.gain.linearRampToValueAtTime(peak,time+Math.min(.22,seconds*.08))
   volume.gain.setValueAtTime(peak,time+seconds*(seconds>1.1?.78:.08))
   volume.gain.exponentialRampToValueAtTime(.00001,time+seconds)
   source.connect(volume).connect(audio.destination)
   source.start()
   source.stop(time+seconds)
   return {volume,source}
 }
 function quiet(){
   if(!motor)return
   const {source,volume}=motor
   volume.gain.cancelScheduledValues(audio.currentTime)
   volume.gain.setTargetAtTime(0,audio.currentTime,.035)
   source.stop(audio.currentTime+.15)
   motor=null
 }
 function off(){
   motor=null
   audio?.close()
   audio=null
   toggle.setAttribute('aria-pressed','false')
 }
 const click=()=>sound(510,122,.064,.085,'triangle')
 listen(toggle,'click',()=>{
   if(audio){off();return}
   try{
     audio=new AudioContext()
     audio.resume().catch(off)
     toggle.setAttribute('aria-pressed','true')
     click()
   }catch{off();toggle.hidden=true}
 })
 listen(document,'visibilitychange',()=>{if(document.hidden)quiet()})
 return {click,off,
   move(dir,duration){quiet();motor=sound(dir>0?64:81,dir>0?81:64,.048,duration/1000,'triangle')},
   arrive(){quiet();sound(1030,1030,.085,1);sound(2620,2620,.018,.42)}
 }
}

// Both the buttons in the model and their keyboard-accessible counterparts
// dispatch to one controller. A stop stays in the queue until arrival.
function cabRide({root,fr,prepare,draw,enter,leave,aim,reveal,listen}){
 const one=q=>root.querySelector(q)
 const modal=one('#cab-large'),panel=one('.ride-panel')
 const floors=[...panel.querySelectorAll('[data-stop]')]
 const doors=[...panel.querySelectorAll('[data-door]')]
 const level=one('[data-level]'),place=one('[data-place]'),direction=one('[data-direction]')
 const phase=one('[data-phase]'),track=one('.ride-track span'),announce=one('[data-announce]')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const sounds=cabSounds(one('[data-sound]'),listen)
 const labels=fr?{
   loading:'Chargement…',failed:'Appuyez pour réessayer',closed:'Portes fermées',opening:'Ouverture des portes',open:'Portes ouvertes',closing:'Fermeture des portes',
   up:'Montée vers le ',down:'Descente vers le ',floor:'Étage '
 }:{
   loading:'Loading…',failed:'Press to retry',closed:'Doors closed',opening:'Opening doors',open:'Doors open',closing:'Closing doors',
   up:'Going up to ',down:'Going down to ',floor:'Floor '
 }
 const name=n=>floors.find(b=>+b.dataset.stop===n).querySelector('span').textContent
 let ride,queue,stage,raf,dwell,release,pending
 const ease=t=>t*t*(3-2*t)
 const text=(el,s)=>{if(el.textContent!==s)el.textContent=s}
 function update(next=stage){
   stage=next
   const {level:n,dir}=ride
   const moving=stage==='moving'
   const caption=moving?labels[dir===1?'up':'down']+queue[0]:labels[stage]
   panel.dataset.state=stage
   text(level,String(n).padStart(2,'0'))
   direction.dataset.direction=dir===1?'up':dir===-1?'down':''
   text(place,name(n))
   text(phase,caption)
   text(announce,moving?caption:labels.floor+n+', '+name(n)+'. '+caption)
   ride.lit=0
   for(const [i,{key}] of cabRoom.buttons.entries()){
     const activeDoor=(key==='open'&&(stage==='open'||stage==='opening'))||(key==='close'&&stage==='closing')
     if(queue.includes(key)||(!moving&&key===n)||activeDoor||i===ride.pressed)ride.lit|=1<<i
   }
   for(const b of floors){
     const k=+b.dataset.stop
     b.setAttribute('aria-pressed',String(queue.includes(k)))
     b.setAttribute('aria-current',String(!moving&&k===n))
   }
   for(const b of doors){
     const open=b.dataset.door==='open'
     const locked=moving||(open?stage==='opening'||stage==='open':stage==='closing'||stage==='closed')
     b.setAttribute('aria-disabled',String(locked))
   }
   track.style.transform='scaleX('+((n-1)/9)+')'
   draw()
 }
 function animate(duration,tick,done){
   cancelAnimationFrame(raf)
   const start=performance.now()
   function frame(time){
     const t=Math.max(0,Math.min(1,(time-start)/duration))
     if(t<1){
       if(!reduced.matches)tick(ease(t))
       raf=requestAnimationFrame(frame)
     }else done()
   }
   raf=requestAnimationFrame(frame)
 }
 function travel(){
   if(ride.opening!==0||!queue.length||stage==='moving')return
   const from=ride.level,to=queue[0],delta=to-from
   const showLanding=reveal()
   ride.dir=Math.sign(delta)
   update('moving')
   const duration=reduced.matches?450:1200+Math.abs(delta)*540
   sounds.move(ride.dir,duration)
   animate(duration,t=>{
     const next=Math.round(from+t*delta)
     // A slight change in eye height at acceleration and braking.
     ride.lift=-.018*ride.dir*Math.sin(2*Math.PI*t)
     if(ride.level!==next){ride.level=next;update()}
     else draw()
   },()=>{
     ride.level=queue.shift()
     ride.dir=ride.lift=0
     sounds.arrive()
     showLanding?.()
     slide(true)
   })
 }
 function slide(open){
   clearTimeout(dwell)
   const from=ride.opening,to=Number(open)
   update(open?'opening':'closing')
   animate(reduced.matches?100:Math.max(140,1100*Math.abs(to-from)),t=>{
     ride.opening=from+(to-from)*t
     draw()
   },()=>{
     ride.opening=to
     update(open?'open':'closed')
     if(!queue.length)return
     if(open)dwell=setTimeout(()=>slide(false),1800)
     else travel()
   })
 }
 function press(key){
   if(!ride){start(key);return}
   if(stage==='loading'){pending.push(key);return}
   if(stage==='failed'){load(key);return}
   if(typeof key==='string'&&doors.find(b=>b.dataset.door===key).getAttribute('aria-disabled')==='true')return
   if(queue.includes(key))return
   sounds.click()
   clearTimeout(release)
   ride.pressed=cabRoom.buttons.findIndex(b=>b.key===key)
   release=setTimeout(()=>{ride.pressed=-1;update()},210)
   if(key==='close')slide(false)
   else if(key==='open'||(stage!=='moving'&&key===ride.level)){
     if(stage!=='open'&&stage!=='opening')slide(true)
     else update()
   }else{
     queue.push(key)
     if(stage==='closed')travel()
     else if(stage==='open'&&queue.length===1)slide(false)
     else update()
   }
 }
 async function load(key){
   const session=ride
   pending=key?[key]:[]
   update('loading')
   try{await prepare()}
   catch{if(session===ride)update('failed');return}
   if(session!==ride)return
   update('closed')
   pending.forEach(press)
 }
 function start(key){
   if(ride)return
   ride={level:1,opening:0,lift:0,dir:0,pressed:-1}
   queue=[]
   modal.classList.add('riding')
   panel.hidden=false
   enter()
   floors[0].focus({preventScroll:true})
   load(key)
 }
 function stop(){
   if(!ride)return
   cancelAnimationFrame(raf)
   clearTimeout(dwell)
   clearTimeout(release)
   ride=undefined
   sounds.off()
   panel.hidden=true
   modal.classList.remove('riding')
   leave()
 }
 listen(one('[data-ride]'),'click',()=>start())
 listen(one('[data-back-design]'),'click',()=>modal.close())
 listen(modal,'close',stop)
 for(const b of floors)listen(b,'click',()=>press(+b.dataset.stop))
 for(const b of doors)listen(b,'click',()=>press(b.dataset.door))
 for(const b of root.querySelectorAll('[data-aim]'))listen(b,'click',()=>aim(b.dataset.aim))
 listen(modal,'keydown',e=>{
   if(!ride||e.altKey||e.ctrlKey||e.metaKey||!/^\d$/.test(e.key)||e.repeat)return
   e.preventDefault()
   press(+e.key||10)
 })
 return {press,stop,get state(){return ride}}
}
