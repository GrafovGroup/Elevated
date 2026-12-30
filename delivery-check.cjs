// Each test intercepts all off-site traffic before opening the first page.
// Only loopback GET requests reach a server. No test submits to Formspree.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const origin='http://127.0.0.1:8984'
const target='https://formspree.io/f/mgaydgrp'

async function check(browser,fr,mobile){
  const base=origin+(fr?'/fr/':'/'),alt=origin+(fr?'/':'/fr/')
  const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1366,height:960},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',serviceWorkers:'block'})
  const posts=[],errors=[]
  const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Formspree-Client, Formspree-Session-Data, Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'}
  let response='invalid',finish
  await ctx.route('**/*',async route=>{
    const r=route.request(),url=r.url()
    if(url.startsWith(origin+'/')&&r.method()==='GET')return route.continue()
    if(url!==target||!['OPTIONS','POST'].includes(r.method())){
      errors.push(r.method()+' '+url)
      return route.abort()
    }
    if(r.method()==='OPTIONS')return route.fulfill({status:204,headers})
    const send=(status,body)=>route.fulfill({status,headers,json:body})
    posts.push(r)
    if(response==='invalid')return send(422,{errors:[{field:'email',code:'TYPE_EMAIL',message:'Invalid email'}]})
    if(response==='offline')return route.abort()
    if(response==='refused')return send(403,{errors:[{code:'INACTIVE',message:'<script>refused</script>'}]})
    if(response==='pending')await new Promise(resolve=>{finish=resolve})
    return send(200,{ok:true,next:'https://formspree.io/thanks'})
  })
  const p=await ctx.newPage()
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>document.addEventListener('securitypolicyviolation',e=>console.error('CSP '+e.violatedDirective)))
  p.on('console',m=>{if(m.text().startsWith('CSP '))errors.push(m.text())})
  const click=q=>mobile?p.tap(q):p.click(q)
  const fill=(name,value)=>p.fill('[name="'+name+'"]',value)
  const review=async()=>{
    await click('#inquiry [type=submit]')
    await p.waitForSelector('#review:visible')
    assert.ok(await p.isEnabled('#send'))
  }
  const payload=async req=>{
    assert.match(req.headers().accept,/application\/json/)
    const data=await new Response(req.postDataBuffer(),{headers:{'Content-Type':req.headers()['content-type']}}).formData()
    assert.deepEqual([...data.keys()].sort(),['city','email','language','message','name','province','service','subject'])
    return Object.fromEntries(data)
  }
  const attempt=async mode=>{
    response=mode
    const count=posts.length
    const tracked=p.waitForRequest(r=>r.url()===target&&r.method()==='POST')
    await click('#send')
    await tracked
    if(mode==='pending'){
      await p.waitForSelector('#send:disabled')
      await p.evaluate(()=>document.querySelector('#send').click())
      assert.ok(await p.isDisabled('#correct')&&await p.isDisabled('#clear'))
      assert.equal(posts.length,count+1)
      finish()
    }
    await p.waitForSelector(mode==='pending'||mode==='ok'?'#send-success:visible':'#send-error:visible')
    assert.equal(posts.length,count+1)
  }
  const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  const screenshot=async id=>{
    if(!process.argv.includes('--capture'))return
    await p.evaluate(async()=>{await document.fonts.ready})
    await p.locator('#review').screenshot({path:'private/qa/delivery-'+id+'-'+(fr?'fr':'en')+'-'+(mobile?'phone':'desktop')+'.jpg',quality:90})
  }
  try{
    const remote=await p.goto(base+'compare-contracts/')
    assert.match(remote.headers()['content-security-policy'],/connect-src 'none'/)
    await click('[data-example]')
    await click('[data-proposal]')
    await p.waitForURL(base+'request/')
    assert.equal(await p.locator('#review').getAttribute('action'),target)
    await click('#inquiry [type=submit]')
    assert.ok(await p.isVisible('#inquiry'))
    await p.selectOption('[name=service]','repairs')
    await fill('repairs-equipment','unrelated prior draft')
    await p.selectOption('[name=service]','maintenance')
    await fill('city','Montréal')
    await fill('person','Test Manager')
    await fill('email','test@example.invalid')
    await fill('details','Plan A & B\nText <only> · à confirmer')
    await review()
    const dl=p.waitForEvent('download')
    await click('#save')
    assert.match(fs.readFileSync(await (await dl).path(),'utf8'),/Plan A & B/)
    await click('#correct')
    await fill('details','Updated plan A & B\nText <only> · à confirmer')
    await review()
    assert.equal(posts.length,0)
    await attempt('invalid')
    await click('#correct')
    assert.equal(await p.getAttribute('[name=email]','aria-invalid'),'true')
    assert.equal(await p.inputValue('[name=city]'),'Montréal')
    await fill('email','corrected@example.invalid')
    await review()
    await attempt('offline')
    assert.ok(await p.isEnabled('#send'))
    await attempt('refused')
    assert.equal(await p.locator('#send-error script').count(),0)
    await fits()
    const summary=await p.locator('#review dl dt').evaluateAll(rows=>rows.map(dt=>dt.textContent+'\n'+dt.nextElementSibling.textContent).join('\n\n'))
    await attempt('pending')
    const data=await payload(posts.at(-1))
    assert.equal(data.email,'corrected@example.invalid')
    assert.equal(data.name,'Test Manager')
    assert.equal(data.city,'Montréal')
    assert.equal(data.province,'QC')
    assert.equal(data.language,fr?'fr-CA':'en-CA')
    assert.ok(data.subject.includes(data.service))
    assert.equal(data.message.replaceAll('\r\n','\n'),summary)
    assert.doesNotMatch(data.message,/unrelated prior draft/)
    assert.match(data.message,/31.200/)
    assert.ok(await p.isHidden('#send'))
    await p.reload()
    await p.waitForSelector('#send-success:visible')
    await click('header .lang')
    await p.waitForURL(alt+'request/')
    await p.waitForSelector('#send-success:visible')
    assert.equal(posts.length,4)
    await click('#clear')
    await p.waitForSelector('#edit:visible')
    assert.equal(await p.inputValue('[name=email]'),'')
    await p.goto(base+'request/')
    await p.selectOption('[name=service]','modernization')
    await p.check('[name=plan-doors]')
    await p.check('[name=plan-parts]')
    await fill('city','Toronto')
    await fill('person','Test Manager')
    await fill('email','test@example.invalid')
    await review()
    await fits()
    await screenshot('review')
    await attempt('ok')
    await screenshot('success')
    const follow=await payload(posts.at(-1))
    assert.match(follow.message,fr?/Pannes de portes/:/Door faults/)
    assert.match(follow.message,fr?/Pièces désuètes/:/Obsolete parts/)
    assert.doesNotMatch(follow.message,/31.200|corrected@example/)
    await fits()
    assert.deepEqual(errors,[])
    console.log('OK',fr?'FR':'EN',mobile?'mobile':'desktop','review, download, validation, connection failure, retry, duplicate prevention, language, reset, planning and modernization payloads')
  }catch(e){
    console.error(p.url(),errors)
    throw e
  }finally{await ctx.close()}
}
;(async()=>{
 const browser=process.argv.includes('--webkit')?await webkit.launch():await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
 try{
   for(const fr of [false,true])for(const mobile of [false,true])await check(browser,fr,mobile)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

