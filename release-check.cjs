// Run against the private server started with --release. Block all non-local transfers.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const base='http://127.0.0.1:8984'
const safari=process.argv.includes('--webkit')
async function journey(browser,fr,width){
 const path=fr?'/fr/':'/',root=base+path
 const p=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce',serviceWorkers:'block'})
 p.setDefaultTimeout(4500)
 const errors=[]
 let posts=0
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
  const req=r.request(),url=req.url()
  if(url.startsWith(base+'/')&&req.method()==='GET')return r.continue()
  if(url==='https://formspree.io/f/mgaydgrp'){
   const headers={'Access-Control-Allow-Origin':base,'Access-Control-Allow-Headers':'Formspree-Client, Formspree-Session-Data, Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'}
   if(req.method()==='OPTIONS')return r.fulfill({status:204,headers})
   posts++
   return r.fulfill({status:200,headers,json:{ok:true,next:'/thanks'}})
  }
  errors.push(url);return r.abort()
 })
 const go=q=>p.goto(root+q)
 const bind=k=>'[data-bind="'+k+'"]'
 const field=k=>'[name="'+k+'"]'
 try{
  await go('?design=3&logo=4&motion=doors')
  assert.equal(await p.getAttribute('html','data-layout'),'commercial')
  assert.equal(await p.getAttribute('.intro .gold','href'),path+'compare-contracts/')
  assert.equal(await p.getAttribute('.intro .outline','href'),path+'repair-or-modernize/')
  for(const [q,target] of (fr?[['contrat d’entretien','compare-contracts'],['réparation ou modernisation','repair-or-modernize'],['pièces de rechange','parts']]:[['repair vs modernization','repair-or-modernize'],['breakdown','repairs'],['lift maintenance','maintenance']])){
   await p.fill('#find-product',q)
   assert.ok(await p.locator('#solutions a[href="'+path+target+'/"]:visible').count())
  }
  await p.fill('#find-product',fr?'urgence':'emergency')
  assert.ok(await p.isVisible('[data-outage]'))
  await go('repair-or-modernize/')
  await p.fill(bind('cars.0.start'),'5');await p.fill(bind('cars.0.week'),'52');await p.fill(bind('min'),'1')
  await p.click('[data-act=capital]');await p.waitForURL(root+'capital-plan/')
  await p.click('[data-year="4"]')
  const warning=await p.innerText('[data-sequence-warning]')
  assert.match(warning,/52/);assert.match(warning,/2 (car-weeks|semaines)/)
  assert.match(await p.innerText('[data-year-summary]'),/1 (week|semaine)/)
  const download=p.waitForEvent('download')
  await p.click('[data-export]')
  assert.ok(require('fs').readFileSync(await (await download).path(),'utf8').includes(warning))
  await p.click('[data-attach]')
  await p.waitForURL(root+'request/')
  assert.ok((await p.innerText('[data-attachment=modernization]')).includes(warning))
  await go('compare-contracts/')
  await p.selectOption(bind('want.8.0'),'2')
  await p.fill(bind('want.8.1'),'1500')
  assert.match(await p.textContent('[data-mobile]'),/missing|manquant/)
  await p.click('[data-example]')
  assert.match(await p.textContent('.scope-choices [aria-pressed=true]'),/customized|adaptée/)
  await p.click('[data-proposal]');await p.waitForURL(root+'request/')
  for(const [k,v] of Object.entries({city:'Toronto',person:'Example',email:'demo@example.invalid',details:'Building A'}))await p.fill(field(k),v)
  await p.click('#inquiry [type=submit]');await p.click('#send')
  await p.waitForSelector('#send-success:visible')
  await p.reload();await p.waitForSelector('#send-success:visible')
  await go('repairs/')
  await p.locator('a[data-service=repairs]:visible').first().click()
  await p.waitForURL(root+'request/')
  await p.waitForFunction(()=>document.querySelector('[name=service]').value==='repairs')
  for(const k of ['person','email','details','city','units'])assert.equal(await p.inputValue(field(k)),'',k)
  assert.equal(await p.locator('[data-attachment]:visible').count(),0)
  for(const [k,v] of Object.entries({city:'Ottawa',person:'Example',email:'demo@example.invalid'}))await p.fill(field(k),v)
  await p.click('#inquiry [type=submit]');await p.click('#clear')
  await p.waitForSelector('#edit:visible')
  assert.ok(await p.evaluate(()=>sessionStorage.getItem('elevated.work.capital-plan')&&sessionStorage.getItem('elevated.work.compare-contracts')))
  assert.equal(posts,1)
  assert.deepEqual(errors,[])
  console.log('OK release',fr?'FR':'EN',width)
 }finally{await p.close()}
}
;(async()=>{
 const b=safari?await webkit.launch():await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
 try{for(const fr of [false,true])for(const w of [390,1366])await journey(b,fr,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

