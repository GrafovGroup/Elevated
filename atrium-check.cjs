const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const origin='http://127.0.0.1:8974'
const control='[data-lift-motion]'
const errors=[]
async function run(browser,phone){
 const viewport=phone?{width:390,height:844}:{width:1440,height:960}
 const p=await browser.newPage({viewport,hasTouch:phone,isMobile:phone,reducedMotion:'no-preference'})
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(7000)
 const press=selector=>phone?p.tap(selector):p.click(selector)
 const running=on=>p.waitForSelector(control+'[data-running="'+on+'"]')
 // Sample each shaft independently, excluding text, the camera and the logo.
 const pixels=()=>p.locator('.lift-stage canvas').evaluate(el=>{
   const ctx=el.getContext('2d')
   return [65,389].map(x=>Array.from(ctx.getImageData(x,0,1,910).data))
 })
 async function motion(expected){
   const start=await pixels()
   await p.waitForTimeout(460)
   const end=await pixels()
   // Compare visible changes, ignoring rounding when a GPU surface is read back.
   const deltas=end.map((samples,n)=>samples.filter((v,i)=>Math.abs(v-start[n][i])>8).length)
   assert.deepEqual(deltas.map(amount=>amount>30),[expected,expected],JSON.stringify(deltas))
 }
 try{
   await p.goto(origin+'/?design=commercial')
   await running(true)
   await motion(true)
   for(const width of [320,390,580,581,768,1040,1366,1920,2560,3440]){
     await p.setViewportSize({width,height:width<580?844:900})
     assert.ok(await p.evaluate(()=>{
       const rect=q=>document.querySelector(q).getBoundingClientRect()
       const a=rect('.lift-stage img'),b=rect('.lift-stage canvas')
       return Math.abs(a.height-b.height)<1&&Math.abs(a.left+752/1536*a.width-b.left)<1&&
         rect('.controls').right<=rect('.captions').left+1&&document.documentElement.scrollWidth<=innerWidth+1
     }),String(width))
   }
   await p.setViewportSize(viewport)
   if(phone)await press(control)
   else{await p.focus(control);await p.keyboard.press('Space')}
   await running(false)
   await motion(false)
   await press('header .lang')
   await p.waitForURL(origin+'/fr/')
   await running(false)
   await motion(false)
   await press(control)
   await running(true)
   await motion(true)
   await press('[data-shift="1"]')
   await p.waitForSelector(control,{state:'hidden'})
   await motion(false)
   await press('[data-shift="-1"]')
   await running(true)
   await p.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}))
   await p.waitForTimeout(240)
   await motion(false)
   await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
   await p.waitForTimeout(240)
   await motion(true)
   await p.emulateMedia({reducedMotion:'reduce'})
   await running(false)
   await motion(false)
   await p.reload()
   await running(false)
   await motion(false)
   console.log('OK',phone?'phone':'desktop','two shafts, alignment, pause, language, carousel, offscreen and reduced motion')
 }finally{await p.close()}
}
;(async()=>{
 const b=process.argv.includes('--webkit')?await webkit.launch():await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
 try{
   for(const phone of [false,true])await run(b,phone)
   assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
