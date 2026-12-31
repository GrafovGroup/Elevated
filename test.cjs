const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('fs')
const origin=process.env.ORIGIN||'http://127.0.0.1:8974'
const webkitTest=process.argv.includes('--webkit')
const sizes=[320,390,581,640,768,1040,1041,1140,1191,1280,1366,1440,1920,2560,3440]
const errors=[]
async function setup(browser,width){
 const mobile=width<=420
 const p=await browser.newPage({viewport:{width,height:mobile?844:920},hasTouch:mobile,isMobile:mobile,locale:'en-CA',reducedMotion:'reduce',acceptDownloads:true})
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>errors.push([p.url(),e.message]))
 p.on('request',r=>{if(r.method()!=='GET'||!(r.url().startsWith(origin)||r.url().startsWith('blob:')))errors.push(['external',r.url()])})
 p.on('response',r=>{if(r.status()>=400)errors.push(['http',r.url()])})
 return p
}
async function allRoutes(browser){
 const paths=fs.readdirSync(process.env.OUTPUT||'dist',{recursive:true}).filter(f=>f.endsWith('index.html')).map(f=>'/'+f.replace('index.html',''))
 const p=await setup(browser,1366)
 const labelsByLevel=new Map([2,3,4,5,6].map(level=>[level,new Map()]))
 const h6Counts=new Map()
 let visited=new Set(),allLinks=new Set()
 for(const path of paths){
  await p.goto(origin+path)
  const check=await p.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.images].filter(o=>o.src).map(o=>{o.loading='eager';return o.decode()}))
    return [document.querySelectorAll('h1').length,document.querySelector('link[rel=canonical]').href,[...document.querySelectorAll('link[rel=alternate]')].map(a=>[a.hreflang,a.href]),[...document.links].filter(a=>a.origin===location.origin).map(a=>a.pathname+a.hash),[...document.querySelectorAll('[id]')].map(e=>e.id),document.documentElement.lang]
  })
  assert.equal(check[0],1)
  const mainHeading=p.getByRole('heading',{level:1})
  assert.equal(await mainHeading.count(),1,path+' must have a single accessible H1')
  if(!/\/(jobs|request)\/$/.test(path)){
    // Reveal all optional planner topics before measuring them at every width.
    for(const box of await p.locator('.planner [data-issue]').all())await box.check()
    const levels=await p.locator('main :is(h1,h2,h3,h4,h5,h6)').evaluateAll(nodes=>nodes.map(n=>Number(n.tagName[1])))
    assert.ok(levels.every((n,i)=>n<=(levels[i-1]||0)+1),path+' skips a rendered heading level')
    for(const [level,registry] of labelsByLevel){
      const labels=await p.locator('main h'+level).evaluateAll(nodes=>nodes.map(node=>{
        const copy=node.cloneNode(true)
        // Only calculator step numbers are decorative. Directory counts are meaningful.
        if(copy.tagName==='H2')copy.querySelector('small')?.remove()
        return copy.textContent.normalize('NFC').trim().replace(/\s+/g,' ')
      }))
      if(level<4)assert.ok(labels.length,path+' missing H'+level)
      if(level===6){
        const pair=check[2].map(([,href])=>href).sort().join(' ')
        if(h6Counts.has(pair))assert.equal(labels.length,h6Counts.get(pair),path+' H6 count differs from its translation')
        h6Counts.set(pair,labels.length)
      }
      if(level===4||level===5){
        const counts={'compare-contracts':{4:3,5:1},'repair-or-modernize':{4:2,5:2},switch:{4:1,5:0}}[path.split('/').at(-2)]
        if(counts)assert.equal(await p.locator('[data-live] h'+level).count(),counts[level],path+' missing result H'+level)
      }
      assert.equal(await p.getByRole('heading',{level}).count(),labels.length,path+' hidden or misplaced H'+level)
      for(const label of labels){
        const size=Array.from(label).length,key=label.normalize('NFKC').toLowerCase()
        assert.ok(size>=15&&size<=65,path+' rendered H'+level+' length '+size+': '+label)
        assert.ok(!registry.has(key),path+' repeats H'+level+' on '+registry.get(key)+': '+label)
        registry.set(key,path)
      }
    }
    const footerMenus=p.locator('footer').getByRole('navigation',{name:/\S/})
    assert.deepEqual(await footerMenus.evaluateAll(menus=>menus.map(menu=>menu.querySelectorAll('a').length)),[5,6,8,8],path+' footer links by group')
  }
  assert.equal(check[1],'https://elevated.ca'+path)
  assert.equal(await p.locator('head link[rel=canonical]').count(),1,path)
  const other=check[5]==='fr-CA'?'en-CA':'fr-CA'
  const switches=await p.locator('a[data-language]').evaluateAll(links=>links.map(a=>[a.hreflang,a.pathname]))
  assert.equal(switches.length,2,path)
  assert.deepEqual(switches[0],switches[1],path)
  assert.equal(switches[0][0],other,path)
  const peer='https://elevated.ca'+switches[0][1]
  const [en,fr]=other==='en-CA'?[peer,check[1]]:[check[1],peer]
  assert.deepEqual(check[2],/\/(jobs|request)\/$/.test(path)?[]:[['en-CA',en],['fr-CA',fr],['x-default',en]],path)
  assert.equal(check[5],path.startsWith('/fr/')?'fr-CA':'en-CA')
  for(const link of check[3])allLinks.add(link)
  for(const id of check[4])visited.add(path+'#'+id)
  visited.add(path)
  for(const width of sizes){
    await p.setViewportSize({width,height:width<581?844:Math.max(768,Math.round(width*.6))})
    assert.ok(await mainHeading.isVisible(),path+' H1 hidden at '+width+'px')
    const issues=await p.evaluate(()=>{
      const a=[]
      if(document.documentElement.scrollWidth>innerWidth+1)a.push('width '+document.documentElement.scrollWidth)
      for(const el of document.querySelectorAll('h1,h2,h3,h4,h5,h6,.ledger-value,a,button,label,summary,p,nav,.heading,.controls,.pair,.items span,.tools')){
        if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)a.push(el.className+' '+el.textContent.slice(0,30))
      }
      const box=q=>document.querySelector(q).getBoundingClientRect()
      // Standalone actions need room to tap. Inline links in prose use the text line.
      for(const el of document.querySelectorAll('.button,.under,.tools a,.back,.work-back,.filters button,.stepper button,.site-fields button,.plan-reset,.sw-select label,.cab-actions button,.scene-tools button,.cab-history button')){
        if(!el.offsetHeight||el.closest('details:not([open])'))continue
        const primary=el.matches('main .button')
        if(el.offsetWidth<44||el.offsetHeight<(primary?56:44))a.push('small target '+(el.innerText||el.ariaLabel||el.className).slice(0,32))
      }
      if(innerWidth<=580){
        for(const el of document.querySelectorAll('.story .actions .button,.cab-actions .button,.plan-output .button,.project-actions .button,.decision-finish .button,.short-contact .button,#edit .button')){
          const group=el.parentElement,style=getComputedStyle(group)
          const available=group.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)
          if(el.offsetWidth&&Math.abs(el.offsetWidth-available)>1)a.push('uneven mobile CTA '+el.innerText)
        }
      }
      // Check actual rendered sizes after the font loads, including translated text.
      for(const el of document.querySelectorAll('main p,footer p,footer a,.tools .button,.intro .actions .button')){
        if(!el.clientHeight||!el.textContent.trim())continue
        const style=getComputedStyle(el),px=parseFloat(style.fontSize)
        const prose=el.matches('p')
        if(px<(prose?16:14))a.push('small text '+px+'px '+el.textContent.slice(0,30))
        if(prose&&el.textContent.trim().length>55){
          if(parseFloat(style.lineHeight)<px*1.45-.1)a.push('tight line height '+el.textContent.slice(0,30))
          const line=el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)
          if(line>px*37)a.push('long line '+el.textContent.slice(0,30))
        }
      }
      if(innerWidth<=580&&new Set([...document.querySelectorAll('.intro .actions .button')].map(el=>el.offsetHeight)).size>1)a.push('uneven mobile hero buttons')
      if(box('nav').height>box('header').height+1)a.push('nav height')
      if(box('nav').width&&(box('nav').right>=box('.tools').left||box('.logo').right>=box('nav').left))a.push('nav overlap')
      if(document.querySelector('.hero')&&box('.actions').bottom>box('.slidebar').top)a.push('hero overlap')
      const gutter=box('header .logo').left
      if(innerWidth<=920&&document.querySelector('#studio')&&Math.abs(box('.studio-intro').left-gutter)>1)a.push('designer gutter')
      const dates=document.querySelector('.d-fields:has([type=date])')
      if(dates&&new Set(Array.from(dates.querySelectorAll('input'),field=>field.offsetHeight)).size>1)a.push('date and text input heights')
      for(const el of document.querySelectorAll('.footmain,.footbase,.story>.crumb,.service-actions,.related>#related-title,.directory,.market-grid,.area-groups,.resource-title')){
        if(el.clientWidth&&Math.abs(el.getBoundingClientRect().left-gutter)>1)a.push('gutter '+el.className)
      }
      // Columns sharing a row must stay aligned when translated labels wrap.
      for(const [cards,content] of [['.footmain>[role]','a'],['.market-grid article','p,.under'],['.area-group','summary'],['.family','.family-topic:first-child a:first-of-type'],['.industry a','p']]){
        const rows=new Map()
        for(const card of document.querySelectorAll(cards)){
          const {top,width}=card.getBoundingClientRect()
          if(!width)continue
          const items=Array.from(card.querySelectorAll(content),el=>el.getBoundingClientRect().top)
          const previous=rows.get(top)
          if(previous&&items.some((y,i)=>i<previous.length&&Math.abs(y-previous[i])>1))a.push('uneven '+cards)
          if(!previous||items.length>previous.length)rows.set(top,items)
        }
      }
      return a
    })
    if(issues.length)errors.push([path,width,...issues])
  }
 }
 for(const l of allLinks)if(!visited.has(l))errors.push(['unresolved',l])
 console.log(paths.length,'routes',allLinks.size,'link destinations',sizes.length,'widths',...Array.from(labelsByLevel,([level,labels])=>labels.size+' H'+level+'s'),'on sitemap pages')
 await p.close()
}
async function journey(browser,width,fr){
 const p=await setup(browser,width),base=origin+(fr?'/fr/':'/')
 try{
 const check=async(q,v)=>assert.equal(await p.inputValue(q),v)
 const click=async q=>{await p.locator(q).first().click()}
 await p.goto(base)
 if(width<1041){
   await click('#burger')
   assert.ok(await p.locator('.menu-actions .gold:focus').count())
   assert.deepEqual(await p.locator('.menu-actions a').evaluateAll(links=>links.map(a=>a.offsetWidth>=44&&a.offsetHeight>=44)),[true,true])
 }
 await click('.menu summary')
 await click('nav a[href$="/stairlifts/"]')
 await p.waitForURL('**/stairlifts/')
 await click('.scope [data-opt="1"]')
 await p.waitForURL('**/request/')
 await check('[name=service]','stairlifts')
 await check('[name=stairlifts]','1')
 await click('button[type=submit]')
 assert.ok(await p.isVisible('#edit'))
 await p.fill('[name=city]','Québec')
 await p.selectOption('[name=province]','QC')
 await p.fill('[name=details]','Private draft / <em>text</em>')
 await p.fill('[name=person]','Preview Only')
 await p.fill('[name=email]','test@example.invalid')
 await click('button[type=submit]')
 await p.waitForSelector('#review:visible')
 assert.equal(await p.locator('dd em').count(),0)
 await click('header .lang')
 await p.waitForSelector('html[lang="'+(fr?'en':'fr')+'-CA"] #review:visible')
 await click('#correct')
 await check('[name=city]','Québec')
 await check('[name=stairlifts]','1')
 await p.selectOption('[name=service]','maintenance')
 await p.selectOption('[name=maintenance]','2')
 await click('button[type=submit]')
 const dl=p.waitForEvent('download')
 await click('#save')
 assert.match(fs.readFileSync(await (await dl).path(),'utf8'),/Private draft/)
 await click('#clear')
 await p.waitForSelector('#edit:visible')
 await check('[name=person]','')
 await p.goto(base)
 await click('[data-shift="1"]')
 assert.equal(await p.innerText('.count'),'02')
 await click('[data-filter=a]')
 assert.equal(await p.locator('.family-topic:visible').count(),2)
 assert.ok(await p.locator('.family-topic:visible').evaluateAll(groups=>groups.every(g=>g.querySelector('h4')&&g.querySelector('a:not([hidden])'))))
 assert.deepEqual((await p.locator('a[data-group]:visible').evaluateAll(els=>els.map(e=>e.pathname.split('/').at(-2)))).sort(),
 ['accessibility','automatic-doors','communications','lula-elevators','stairlifts','through-floor-lifts'])
 await click('a[data-group][href$="/accessibility/"]')
 await p.waitForURL('**/accessibility/')
 await p.goBack()
 await p.waitForSelector('[data-filter=a][aria-pressed=true]')
 await click('[data-finish=pacific]')
 await click('[data-design]')
 await p.waitForURL('**/request/')
 await check('[name=finish]','pacific')
 await p.goto(base+'modernization/')
 assert.equal(await p.locator('.plan-output h4:visible').count(),1)
 await click('.planner [name=plan-doors]')
 await p.waitForSelector('[data-step=doors]:visible')
 assert.equal(await p.locator('.plan-output h4:visible').count(),2)
 await click('.planner [data-service=modernization]')
 await p.waitForURL('**/request/')
 assert.equal(await p.isChecked('form [name=plan-doors]'),true)
 await p.goto(base+'jobs/')
 assert.equal(await p.locator('[data-role],[data-prov]').count(),0)
 await click('#board [data-service=jobs]')
 await p.waitForURL('**/request/')
 await check('[name=jobs]','2')
 await p.goto(base+'advertising/')
 await p.setInputFiles('#art','assets/images/elevator-cab-pacific.webp')
 await p.waitForSelector('#poster:visible')
 assert.equal(await p.getByRole('img',{name:fr?/Aperçu de votre publicité/:/Preview of your ad/}).count(),1)
 await click('#reset-ad')
 assert.equal(await p.isVisible('#poster'),false)
 await p.goto(base)
 if(width<1041)await click('#burger')
 await click('nav .menu summary')
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('nav details[open]').count(),0)
 if(width<1041)await p.keyboard.press('Escape')
 await click('.intro [data-service="repairs"]')
 await p.waitForURL('**/request/')
 await check('[name=service]','repairs')
 assert.ok(!p.url().includes('?'))
 console.log('OK journey',width,fr?'French':'English')
 }finally{await p.close()}
}
;(async()=>{
 const browser=webkitTest?await webkit.launch():await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--disable-background-networking']})
 try{
 if(!process.argv.includes('--short'))await allRoutes(browser)
 if(!process.argv.includes('--layout'))for(let width of [390,1366])for(let fr of [false,true])await journey(browser,width,fr)
 }finally{await browser.close();if(errors.length){console.log(errors.slice(0,22),errors.length,'total issues');process.exitCode=1}}
})().catch(e=>{console.error(e);process.exitCode=1})
