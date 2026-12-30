const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const url='http://127.0.0.1:8974'
const safari=process.argv.includes('--webkit')
const launchBrowser=()=>safari?webkit.launch():chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
const errors=[]
async function run(browser,width,lang){
 const phone=width<600
 const p=await browser.newPage({viewport:{width,height:phone?844:940},isMobile:phone,hasTouch:phone,reducedMotion:'reduce'})
 p.setDefaultTimeout(5000)
 p.on('pageerror',err=>errors.push(err.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const click=q=>p.locator(q).first().click()
 const snap=async tag=>{if(!safari)await p.screenshot({path:`private/qa/room-${lang}-${width}-${tag}.jpg`,quality:94})}
 const pose=async()=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('elevated.cabPose')))
 const signature=async selector=>p.locator(selector).evaluate(c=>{
   const src=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   let h=0
   for(let j=0;j<src.length;j+=508)h=(h*31+src[j])|0
   return h
 })
 const art='.cab-art canvas'
 try{
   await p.goto(url+(lang==='fr'?'/fr':'')+'/interiors/#studio')
   await p.waitForSelector('.spatial .markers:visible')
   await p.evaluate(async()=>{await document.fonts.ready;document.querySelector('#studio').scrollIntoView()})
   assert.ok(await p.isHidden('[data-close-room]'))
   const hashes=new Set([await signature(art)])
   for(const id of ['corner','doors','top','bottom']){
     await click('[data-pose='+id+']')
     hashes.add(await signature(art))
     if(id==='corner'||id==='doors')await snap(id)
   }
   assert.equal(hashes.size,5)
   await click('[data-pose=home]')
   await click('[data-pins]')
   assert.equal(await p.locator('[data-pin]:visible').count(),0)
   const box=await p.locator(art).boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2
   if(phone&&!safari){
     const cdp=await p.context().newCDPSession(p)
     const dispatch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
     await dispatch('touchStart',[{x,y}])
     await dispatch('touchMove',[{x:x-65,y:y+29}])
     await dispatch('touchEnd',[])
     await p.waitForFunction(()=>Math.abs(JSON.parse(sessionStorage.getItem('elevated.cabPose')).yaw)>12)
     await dispatch('touchStart',[{x:x-32,y},{x:x+32,y}])
     await dispatch('touchMove',[{x:x-40,y},{x:x+40,y}])
     await dispatch('touchEnd',[])
     await p.waitForFunction(()=>JSON.parse(sessionStorage.getItem('elevated.cabPose')).zoom>1)
   }else{
     await p.mouse.move(x,y)
     await p.mouse.down()
     await p.mouse.move(x-box.width*.21,y+box.height*.09,{steps:8})
     await p.mouse.up()
   }
   const rotated=await pose()
   assert.ok(rotated.yaw>15&&rotated.pitch>6,JSON.stringify(rotated))
   await click('[data-closer]')
   assert.ok((await pose()).zoom>rotated.zoom)
   await p.locator(art).press('ArrowLeft')
   assert.ok((await pose()).yaw<rotated.yaw)
   await p.locator(art).press('Home')
   await click('[data-right]')
   await click('[data-category=rail]')
   await click('[data-sample=black]')
   await p.waitForTimeout(150)
   await snap('angled')
   await click('[data-expand]')
   await p.waitForSelector('dialog .cab-art')
   await click('[data-left]')
   await click('[data-right]')
   await click('[data-close-room]')
   await p.waitForSelector('.cab-stage canvas')
   const last=await pose()
   const actual=await signature(art)
   await click('[data-design]')
   await p.waitForSelector('#quoted-cab:visible')
   assert.deepEqual(await pose(),last)
   assert.equal(await signature('#quoted-cab'),actual)
   await click('#design-fields a')
   await p.waitForSelector('.spatial .markers:visible')
   assert.deepEqual(await pose(),last)
   await click('header .lang')
   await p.waitForSelector('.spatial .markers:visible')
   assert.deepEqual(await pose(),last)
   console.log('OK',lang,width,'5 views, gestures, zoom, keyboard, dialog, quote & language')
 }finally{await p.close()}
}
;(async()=>{
 const b=await launchBrowser()
 try{
   for(const width of [1440,390])for(const lang of ['en','fr'])await run(b,width,lang)
   const p=await b.newPage()
   await p.addInitScript(()=>{
     const old=HTMLCanvasElement.prototype.getContext
     HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:old.call(this,type,...args)}
   })
   await p.goto(url+'/interiors/#studio')
   await p.waitForSelector('.markers:visible',{timeout:5000})
   assert.ok(await p.isHidden('.cab-views'))
   assert.ok(await p.isHidden('[data-ride]'))
   await p.click('[data-sample=marble]')
   await p.click('[data-design]')
   await p.waitForSelector('#quoted-cab:visible')
   console.log('OK non-WebGL preview')
   assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
