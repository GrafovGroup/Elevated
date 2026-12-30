'use strict'
// Prefer the perspective scene. Leave the photographic designer available
// when the device, graphics driver or browser cannot start a WebGL context.
async function cabScene(canvas,loadFlat,read){
 const scene=document.createElement('canvas')
 scene.width=scene.height=1254
 let paint,flat,latest
 const destination=canvas.getContext('2d',{alpha:false})
 try{paint=await cabRoom.load(scene)}
 catch{return {is3D:false,draw:await loadFlat()}}
 const api={is3D:true,prepare:paint.prepare,draw(design,pose=cabRoom.pose(read('cabPose')),ride){
   latest=design
   if(flat)return flat(design)
   const cam=paint(design,pose,ride)
   destination.drawImage(scene,0,0)
   return cam
 }}
 scene.addEventListener('webglcontextlost',async()=>{
   flat=await loadFlat()
   api.is3D=false
   api.onLoss?.()
   if(latest)flat(latest)
 })
 return api
}

function roomControls(root,canvas,scene,read,write,fr,draw){
 const one=q=>root.querySelector(q)
 const art=one('.cab-art'),large=one('#cab-large')
 const pins=[...root.querySelectorAll('[data-pin]')]
 const views=[...root.querySelectorAll('[data-pose]')]
 const saved=cabRoom.pose(read('cabPose'))
 const presets={home:[0,0],corner:[53,0],doors:[180,0],bottom:[0,-76],top:[0,76]}
 const tip=one('.look-tip'),toggle=one('[data-pins]')
 const enabled=new AbortController()
 const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:enabled.signal})
 let pose=saved,frame,animation,visible=read('cabPins')!=='off'
 const limit=(x,a,b)=>Math.max(a,Math.min(x,b))
 const normalize=a=>((a+180)%360+360)%360-180
 const pointers=new Map()
 let start,dragging=false,suppressClick=false
 function refresh(){
   cancelAnimationFrame(frame)
   frame=requestAnimationFrame(draw)
 }
 let beforeRide,camera
 const ridePoses={doors:[174,0,1.16],panel:[110,4,2.65],home:[0,0,1]}
 const ride=cabRide({root,fr,prepare:scene.prepare,listen,draw,
   aim:key=>move(...ridePoses[key]),
   // Reveal the stop after selecting from the close-up, unless the
   // visitor has moved the camera in the meantime.
   reveal(){
     if(pose.yaw!==ridePoses.panel[0]||dragging)return
     const initial=pose
     return ()=>{if(pose===initial&&!pointers.size)move(...ridePoses.doors)}
   },
   enter(){
     beforeRide=pose
     if(!large.open)one('[data-expand]').click()
     move(...ridePoses.doors)
   },
   leave(){
     interact()
     pose=beforeRide
     beforeRide=null
     draw()
     one('[data-ride]').focus({preventScroll:true})
   }
 })
 const maxZoom=()=>beforeRide?3:1.7
 function save(){if(!beforeRide)write('cabPose',JSON.stringify(pose))}
 function interact(){
   cancelAnimationFrame(animation)
   art.classList.remove('turning')
   tip.hidden=true
 }
 function move(yaw,pitch,zoom){
   interact()
   const from=pose
   const delta=normalize(yaw-from.yaw)
   const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.min(540,225+Math.abs(delta)*2)
   const now=performance.now()
   art.classList.add('turning')
   function animate(time){
     const v=duration?limit((time-now)/duration,0,1):1
     const t=v*v*(3-2*v)
     pose={yaw:normalize(from.yaw+delta*t),pitch:from.pitch+(pitch-from.pitch)*t,zoom:from.zoom+(zoom-from.zoom)*t}
     draw()
     if(v<1)animation=requestAnimationFrame(animate)
     else {art.classList.remove('turning');save()}
   }
   animate(now)
 }
 function step(key){
   const {yaw,pitch,zoom}=pose
   const turns={left:-30,right:30}
   if(key in presets)move(...presets[key],1)
   else if(key in turns)move(yaw+turns[key],pitch,zoom)
   else if(key==='up'||key==='down')move(yaw,limit(pitch+(key==='up'?22:-22),-90,90),zoom)
   else move(yaw,pitch,limit(zoom+(key==='closer'?.15:-.15),.82,maxZoom()))
 }
 function showPins(){
   toggle.setAttribute('aria-pressed',String(visible))
   art.classList.toggle('hide-pins',!visible)
 }
 function project(cam){
   if(!cam)return
   const w=art.clientWidth
   const used=[],rideButton=one('[data-ride]')
   for(const b of pins){
     b.hidden=true
     for(const anchor of cabRoom.pins[b.dataset.pin]){
       const [x,y]=cam.project(anchor)
       const hitControl=(x*w>w-112&&y*w<83)||(x*w>w-68&&y*w>w-140)||
         (!tip.hidden&&x*w<tip.offsetWidth+32&&y*w<tip.offsetTop+tip.offsetHeight+20)||
         (x*w<rideButton.offsetWidth+36&&y*w>w-82)
       const nearby=used.some(([a,c])=>Math.hypot(x-a,y-c)*w<44)
       if(hitControl||nearby||Math.min(x,y,1-x,1-y)*w<22)continue
       used.push([x,y])
       b.style.left=x*100+'%'
       b.style.top=y*100+'%'
       b.hidden=false
       break
     }
   }
   views.forEach(b=>{
     const [yaw,pitch]=presets[b.dataset.pose]
     b.setAttribute('aria-pressed',Math.abs(normalize(yaw-pose.yaw))<.1&&Math.abs(pitch-pose.pitch)<.1&&Math.abs(pose.zoom-1)<.001)
   })
 }
 // Project the real button centres with the same camera used by the shader.
 // Hit slop is shared by the nearest button and never follows a drag.
 function keyAt(e){
   if(!camera)return
   const rect=canvas.getBoundingClientRect()
   let closest,dist=Math.max(10,rect.width*.016*pose.zoom)
   for(const {key,point} of cabRoom.buttons){
     const [x,y]=camera.project(point)
     if(x<0||y<0||x>1||y>1)continue
     const d=Math.hypot(x*rect.width+rect.left-e.clientX,y*rect.height+rect.top-e.clientY)
     if(d<dist){dist=d;closest=key}
   }
   return closest
 }
 listen(canvas,'pointermove',e=>{
   canvas.classList.toggle('over-button',!dragging&&!!keyAt(e))
 })
 listen(canvas,'click',e=>{
   const key=keyAt(e)
   if(key)ride.press(key)
 })
 function gesture(){
   const [a,b]=pointers.values()
   if(!a)return null
   if(!b)return {...a,d:0}
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 function anchor(){start={pos:gesture(),pose}}
 const controls='.scene-tools,.cab-zoom,[data-ride],.ride-angles'
 listen(art,'pointerdown',e=>{
   if(e.button!==0||e.target.closest(controls)||pointers.size>=2)return
   interact()
   suppressClick=false
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   e.target.closest('button,canvas')?.setPointerCapture(e.pointerId)
   anchor()
 })
 listen(art,'pointermove',e=>{
   if(!pointers.has(e.pointerId))return
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   const pos=gesture(),from=start.pos
   const dx=pos.x-from.x,dy=pos.y-from.y
   if(!dragging&&Math.hypot(dx,dy)<4&&!pos.d)return
   dragging=true
   art.classList.add('looking')
   const scale=147/(canvas.clientWidth*start.pose.zoom)
   pose={yaw:normalize(start.pose.yaw-dx*scale),pitch:limit(start.pose.pitch+dy*scale,-90,90),
     zoom:limit(start.pose.zoom*(from.d>2?pos.d/from.d:1),.82,maxZoom())}
   refresh()
 })
 function stop(e){
   if(!pointers.delete(e.pointerId))return
   if(dragging)suppressClick=true
   if(pointers.size){anchor();return}
   dragging=false
   art.classList.remove('looking')
   save()
   refresh()
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(art,name,stop)
 art.addEventListener('click',e=>{
   if(suppressClick&&e.detail&&!e.target.closest(controls)){
     e.preventDefault();e.stopImmediatePropagation()
   }
   suppressClick=false
 },{capture:true,signal:enabled.signal})
 listen(canvas,'keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return
   const cmd={ArrowRight:'right',ArrowLeft:'left',ArrowUp:'up',ArrowDown:'down',Home:'home','+':'closer','=':'closer','-':'farther'}[e.key]
   if(cmd){e.preventDefault();step(cmd)}
 })
 listen(toggle,'click',()=>{
   visible=!visible
   write('cabPins',visible?'on':'off')
   showPins()
 })
 for(const key of ['left','right','closer','farther'])listen(one('[data-'+key+']'),'click',()=>step(key))
 views.forEach(b=>listen(b,'click',()=>step(b.dataset.pose)))
 listen(window,'pagehide',()=>{if(beforeRide){large.close();ride.stop()}interact();save()})
 listen(window,'pageshow',()=>{pose=cabRoom.pose(read('cabPose'));refresh()})
 const resize=new ResizeObserver(refresh)
 resize.observe(canvas)
 canvas.tabIndex=0
 canvas.setAttribute('aria-describedby','look-help')
 canvas.setAttribute('aria-roledescription',fr?'Vue 3D interactive':'Interactive 3D view')
 art.classList.add('spatial')
 tip.hidden=Boolean(read('cabPose'))
 one('.cab-views').hidden=one('.cab-zoom').hidden=false
 showPins()
 scene.onLoss=()=>{
   if(beforeRide){large.close();ride.stop()}
   enabled.abort()
   resize.disconnect()
   cancelAnimationFrame(animation)
   cancelAnimationFrame(frame)
   art.classList.remove('spatial','hide-pins','looking','turning')
   canvas.removeAttribute('tabindex')
   canvas.removeAttribute('aria-describedby')
   canvas.removeAttribute('aria-roledescription')
   tip.hidden=one('.cab-views').hidden=one('.cab-zoom').hidden=true
   pins.forEach(b=>{b.hidden=false;b.removeAttribute('style')})
 }
 return design=>{
   if(!scene.is3D)return scene.draw(design)
   camera=scene.draw(design,pose,ride.state)
   one('[data-closer]').disabled=pose.zoom>=maxZoom()-.0001
   one('[data-farther]').disabled=pose.zoom<=.8201
   for(const b of root.querySelectorAll('[data-aim]')){
     const [yaw,pitch]=ridePoses[b.dataset.aim]
     const active=Math.abs(normalize(yaw-pose.yaw))<.1&&Math.abs(pitch-pose.pitch)<.1
     if(active!==(b.getAttribute('aria-pressed')==='true'))b.setAttribute('aria-pressed',String(active))
   }
   if(!dragging&&!large.open)project(camera)
 }
}

