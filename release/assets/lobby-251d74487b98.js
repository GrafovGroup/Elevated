'use strict'
// The still and the two cars share the atrium's 1536 × 1024 camera frame.
// Only the two shafts need a drawing surface (x = 752 ... 1296).
document.addEventListener('DOMContentLoaded',async()=>{
 const scene=document.querySelector('.commercial .atrium')
 if(!scene||!CSS.supports('width','1cqh'))return
 const photo=scene.querySelector('img')
 const canvas=scene.querySelector('canvas')
 const control=document.querySelector('[data-lift-motion]')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 try{await photo.decode()}catch{return}
 if(photo.naturalWidth!==1536||photo.naturalHeight!==1024)return
 ctx.translate(-752,0)

 // Back wall behind the foreground cab. Extend the guide rails, cables
 // and glass from the exposed portion immediately below the car.
 const well=document.createElement('canvas')
 well.width=189
 well.height=500
 const wall=well.getContext('2d')
 wall.drawImage(photo,1077,580,189,124,0,0,189,500)
 const shade=wall.createLinearGradient(0,0,0,500)
 shade.addColorStop(0,'#06070b4d')
 shade.addColorStop(.46,'#06070bb0')
 shade.addColorStop(1,'#06070b24')
 wall.fillStyle=shade
 wall.fillRect(0,0,189,500)
 // The floor plane recedes towards the lobby horizon. A fixed vertical
 // translation has less apparent travel at the rear corners of the car.
 const horizon=886
 const center=[1200,499],left=[1086,557],right=[1257,515],back=[1149,568]
 const depth=([,y])=>(horizon-y)/(horizon-center[1])
 function polygon(points){
   ctx.beginPath()
   for(const [x,y] of points)ctx.lineTo(x,y)
   ctx.closePath()
 }
 function railBackground(){
   ctx.save()
   polygon([[1079,226],[1196,111],[1259,135],[1262,519],[1149,573],[1082,561]])
   ctx.clip()
   ctx.drawImage(well,1077,100)
   ctx.restore()
 }
 // Project a rigid, textured glass face from its bottom edge and upright.
 // u is the horizontal run along that face; v is the vertical rail.
 function glass(end,top,corner,x,y,scale){
   const u=end[0]-center[0]
   const a=(x-corner[0])/u
   const b=(y-corner[1]-scale*(end[1]-center[1]))/u
   ctx.save()
   ctx.translate(...corner)
   ctx.transform(a,b,0,scale,0,0)
   ctx.translate(-center[0],-center[1])
   const overlap=end===left?1:-.4
   polygon([[center[0]+overlap,center[1]+1],[end[0],end[1]+1],top,[1198+overlap,116]])
   ctx.clip()
   ctx.drawImage(photo,1078,113,184,451,1078,113,184,451)
   ctx.restore()
 }
 const glint=ctx.createLinearGradient(0,0,0,900)
 for(const k of [0,.32,.65,.98]){
   glint.addColorStop(k,'#ffd79800')
   glint.addColorStop(k+.012,'#ffe4b61e')
   glint.addColorStop(k+.02,'#ffd79800')
 }
 function car(y,far){
   const size=far ? .68 : 1
   const x=far?864:1200+(y-499)*.009
   const l=far?772:x-114,r=far?904:x+57
   const h=(horizon-y)/(horizon-center[1])
   const bottom=p=>horizon-(horizon-y)*depth(p)
   const radius=91*size
   const light=ctx.createRadialGradient(x,y+10,0,x,y+10,radius)
   light.addColorStop(0,far?'#ffc17242':'#ffd29450')
   light.addColorStop(1,'#ffb66600')
   ctx.fillStyle=light
   ctx.fillRect(x-radius,y+10-radius,2*radius,2*radius)
   // Underside foreshortens as the cab approaches eye level.
   ctx.save()
   ctx.translate(x,y)
   ctx.scale((r-l)/171,h)
   ctx.translate(-1200,-499)
   polygon([left,center,right,back])
   ctx.clip()
   ctx.drawImage(photo,1084,497,176,74,1084,497,176,74)
   ctx.restore()
   glass(left,[1082,231],[x,y],l,bottom(left),size)
   glass(right,[1253,136],[x,y],r,bottom(right),size)
   // Stationary light from the landings washes over the glass as it passes.
   ctx.fillStyle=glint
   polygon([[l,bottom(left)],[l-4,bottom(left)-326*size],[x-2,y-383*size],[r-4,bottom(right)-379*size],[r,bottom(right)],[x,y]])
   ctx.fill()
 }
 // Constant cruising speed between cosine acceleration and braking,
 // with a brief dwell at each end. The two motors have independent cycles.
 function travel(time,seconds,rest){
   const half=seconds+rest
   const phase=time%(2*half)
   const u=Math.min(1,(phase%half)/seconds)
   const ramp=.18
   const ease=v=>(v-ramp*Math.sin(Math.PI*v/ramp)/Math.PI)/2
   const d=u<ramp?ease(u):u>1-ramp?1-ramp-ease(1-u):u-ramp/2
   return phase<half?d/(1-ramp):1-d/(1-ramp)
 }
 // The second atrium is photographed square to the tracks. Use one
 // unobstructed stretch of each shaft to expose rails behind the car.
 function montreal(t){
   function lift(x,top,width,height,wallTop,travelBy){
     const y=top+travelBy
     ctx.drawImage(photo,x,wallTop,width,height,x,top,width,height)
     ctx.drawImage(photo,x,top,width,height,x,y,width,height)
   }
   lift(817,91,217,389,498,421*travel(t+2.7,15.7,1.7))
   lift(1080,458,200,377,30,-390*travel(t+3.1,12.8,1.35))
 }
 const secondAtrium=document.documentElement.lang.startsWith('fr')
 function render(t){
   ctx.clearRect(752,0,544,1024)
   if(secondAtrium)return montreal(t)
   railBackground()
   ctx.save()
   ctx.beginPath()
   ctx.rect(771,0,134,902)
   ctx.clip()
   car(809-421*travel(t+2.7,15.7,1.7),true)
   ctx.restore()
   // Keep the far shaft's structural uprights and landing glass in front.
   for(const [x,y,w,h] of [[770,0,14,906],[889,0,19,906],[785,0,20,906],[807,787,3,119],[811,787,85,3]])
     ctx.drawImage(photo,x,y,w,h,x,y,w,h)
   car(429+357*travel(t+3.1,12.8,1.35),false)
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const remember=value=>{try{sessionStorage.setItem('elevated.liftMotion',value)}catch{}}
 let manualPause=false,visible=true,frame=0,last=0,time=0
 try{manualPause=sessionStorage.getItem('elevated.liftMotion')==='paused'}catch{}
 let paused=reduce.matches||manualPause
 function tick(now){
   // The cars travel slowly. Avoid repainting the glass at high display refresh rates.
   if(last&&now-last<32){frame=requestAnimationFrame(tick);return}
   if(last)time+=Math.min(80,now-last)/1000
   last=now
   render(time)
   frame=requestAnimationFrame(tick)
 }
 function sync(){
   const active=scene.classList.contains('current')
   control.hidden=!active
   control.dataset.running=String(!paused)
   control.title=paused?control.dataset.play:control.dataset.pause
   control.setAttribute('aria-label',control.title)
   const run=active&&visible&&!paused&&!document.hidden
   if(run&&!frame)frame=requestAnimationFrame(tick)
   if(!run&&frame){cancelAnimationFrame(frame);frame=last=0}
 }
 control.onclick=()=>{
   manualPause=paused=!paused
   remember(paused?'paused':'running')
   sync()
 }
 reduce.addEventListener('change',()=>{paused=manualPause||reduce.matches;sync()})
 document.addEventListener('visibilitychange',sync)
 new MutationObserver(sync).observe(scene,{attributes:true,attributeFilter:['class']})
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   sync()
 }).observe(scene)
 render(0)
 sync()
})
