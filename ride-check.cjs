const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const origin='http://127.0.0.1:8974'
const safari=process.argv.includes('--webkit')
const errors=[]
async function ride(browser,width,lang){
 const phone=width<600
 const p=await browser.newPage({viewport:{width,height:phone?844:940},isMobile:phone,hasTouch:phone,reducedMotion:'reduce'})
 p.setDefaultTimeout(6500)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('request',r=>{if(!r.url().startsWith(origin))errors.push(r.url())})
 const click=q=>phone?p.tap(q):p.click(q)
 const wait=state=>p.waitForSelector('.ride-panel[data-state='+state+']')
 const floor=async n=>{
   await wait('open')
   assert.equal(Number(await p.textContent('[data-level]')),n)
   assert.equal(await p.getAttribute(`[data-stop="${n}"]`,'aria-current'),'true')
 }
 const snap=async id=>{
   if(!safari)await p.screenshot({path:`private/qa/ride-${lang}-${width}-${id}.jpg`,quality:94})
 }
 const pixels=()=>p.locator('.cab-art canvas').evaluate(c=>{
   const data=c.getContext('2d').getImageData(525,350,240,400).data
   let h=0
   for(let i=0;i<data.length;i+=148)h=(h*31+data[i])|0
   return h
 })
 // Positions measured on the 3D panel in the close-up preset.
 const physical=async (x,y)=>{
   const b=await p.locator('.cab-art canvas').boundingBox()
   const at=[b.x+x*b.width,b.y+y*b.height]
   if(phone)await p.touchscreen.tap(...at)
   else await p.mouse.click(...at)
 }
 try{
   await p.goto(origin+(lang==='fr'?'/fr':'')+'/interiors/#studio')
   await p.waitForSelector('.spatial [data-ride]:visible')
   await p.evaluate(async()=>{await document.fonts.ready;document.querySelector('#studio').scrollIntoView()})
   assert.equal(await p.locator('[data-sound]').isVisible(),false)
   await click('[data-category=rail]')
   await click('[data-sample=copper]')
   await click('[data-pose=corner]')
   const before=await pixels()
   const draft=await p.evaluate(()=>JSON.stringify(sessionStorage))
   if(lang==='fr')await click('[data-expand]')
   await click('[data-ride]')
   await wait('closed')
   assert.equal(await p.getAttribute('[data-sound]','aria-pressed'),'false')
   await click('[data-sound]')
   assert.equal(await p.getAttribute('[data-sound]','aria-pressed'),'true')
   await click('[data-aim=panel]')
   await snap('panel')
   await physical(.466,.75)
   await floor(1)
   await physical(.545,.75)
   await wait('closed')
   await physical(.545,.385)
   await wait('moving')
   assert.equal(await p.getAttribute('[data-door=open]','aria-disabled'),'true')
   await floor(10)
   assert.equal(await p.getAttribute('[data-aim=doors]','aria-pressed'),'true')
   await snap('rooftop')
   const scenes=new Set([await pixels()])
   const visit=async n=>{
     await click(`[data-stop="${n}"]`)
     await floor(n)
     scenes.add(await pixels())
   }
   if(!phone&&lang==='en'){
     for(let n=9;n>=1;n--)await visit(n)
     assert.equal(scenes.size,10)
   }else await visit(1)
   await snap('lobby')
   await click('[data-door=close]')
   await wait('closed')
   await click('[data-door=open]')
   await floor(1)
   await click('[data-stop="3"]')
   await wait('moving')
   await click('[data-stop="7"]')
   await floor(3)
   await p.waitForSelector('[data-stop="7"][aria-current=true]')
   await floor(7)
   if(!phone)await p.keyboard.press('Escape')
   else await click('[data-back-design]')
   await p.waitForSelector('.cab-stage .spatial')
   assert.equal(await pixels(),before)
   assert.equal(await p.evaluate(()=>JSON.stringify(sessionStorage)),draft)
   await click('[data-ride]')
   await wait('closed')
   assert.equal(await p.getAttribute('[data-sound]','aria-pressed'),'false')
   await p.keyboard.press('0')
   await floor(10)
   if(phone){
     for(const [x,y] of [[320,568],[375,667],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1440,900]]){
       await p.setViewportSize({width:x,height:y})
       const layout=await p.locator('#cab-large').evaluate(d=>{
         const a=d.querySelector('.ride-angles').getBoundingClientRect(),z=d.querySelector('.cab-zoom').getBoundingClientRect()
         return [d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight,a.right-z.left]
       })
       assert.ok(layout.every(diff=>diff<2),JSON.stringify({x,y,layout,lang}))
     }
   }
   await click('[data-close-room]')
   await p.waitForSelector('.cab-stage .spatial')
   console.log('OK',lang,width,'physical and accessible controls, destinations, queue, sound toggle, return to design')
 }finally{await p.close()}
}
async function realTime(browser){
 const p=await browser.newPage({reducedMotion:'no-preference'})
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(7500)
 try{
   await p.goto(origin+'/#studio')
   await p.click('[data-ride]')
   await p.waitForSelector('[data-state=closed]')
   await p.click('[data-door=open]')
   await p.waitForSelector('[data-state=open]')
   await p.click('[data-door=close]')
   await p.waitForTimeout(250)
   await p.click('[data-door=open]')
   await p.waitForSelector('[data-state=open]')
   await p.click('[data-stop="5"]')
   await p.waitForSelector('[data-state=closing]')
   await p.waitForSelector('[data-state=moving]')
   await p.locator('[data-door=open]').evaluate(el=>el.click())
   await p.waitForFunction(()=>document.querySelector('[data-level]').textContent==='03')
   assert.equal(await p.getAttribute('.ride-panel','data-state'),'moving')
   await p.waitForSelector('[data-state=open]')
   assert.equal(await p.textContent('[data-level]'),'05')
   await p.click('[data-stop="1"]')
   await p.waitForSelector('[data-state=moving]')
   await p.keyboard.press('Escape')
   await p.waitForSelector('.cab-stage .spatial')
   await p.click('[data-ride]')
   await p.waitForSelector('[data-state=closed]')
   assert.equal(await p.textContent('[data-level]'),'01')
   console.log('OK animated reversal, interlock, intermediate indicator, close mid-ride and restart')
 }finally{await p.close()}
}
;(async()=>{
 const browser=safari?await webkit.launch():await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
 try{
   for(const width of [1440,390])for(const lang of ['en','fr'])await ride(browser,width,lang)
   await realTime(browser)
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
