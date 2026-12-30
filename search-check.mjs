import {readFileSync,readdirSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {checkPhotos} from './photo-check.mjs'
import {checkDelivery} from './performance-check.mjs'
import {checkLinks} from './link-check.mjs'
import {cities,regions,briefs,displayCity} from './markets.mjs'
const read=path=>readFileSync(path,'utf8')
const escape=text=>text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const {metro,agglomerations,municipal}=JSON.parse(read('geography.json'))
const targets=Object.entries(cities).flatMap(([k,v])=>v.map(city=>[k,city]))
for(const [group,count] of [[metro,41],[agglomerations,111],[municipal,198]])assert.equal(Object.keys(group).length,count)
for(const pair of [...Object.values(metro).flat(),...Object.values(agglomerations).flat(),...Object.values(municipal)]){
 const [code,city]=pair
 assert.ok(cities[code].includes(city),code+' '+city)
}
for(const [code,city] of Object.values(metro).flat())assert.ok(briefs[code].some(([name])=>name.split(' / ').includes(city)),city)
for(const [code,key] of Object.entries({BC:'Victoria',AB:'Edmonton',SK:'Regina',MB:'Winnipeg',ON:'Toronto',QC:'Québec',NB:'Fredericton',NS:'Halifax',PE:'Charlottetown',NL:"St. John's",YT:'Whitehorse',NT:'Yellowknife',NU:'Iqaluit'}))assert.ok(cities[code].includes(key))
const live=process.argv.includes('--release')
const root=live?'release':'dist'
const sitemap=read(root+'/sitemap.xml')
const locs=new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]))
const titles=new Set(),descs=new Set(),routes=new Map()
const headings=new Map(),h6Counts=new Map()
const labelsByTag=new Map(['h2','h3','h4','h5','h6'].map(tag=>[tag,new Map()]))
// Headings can include line breaks, inline emphasis and encoded punctuation.
const headingText=html=>html.replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'')
 .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&')
 .normalize('NFC').trim().replace(/\s+/g,' ')
function checkHeading(src,file){
 const tags=[...src.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
 assert.equal(tags.length,1,file+' must have one H1')
 const text=headingText(tags[0][1])
 const length=Array.from(text).length
 assert.ok(length>=25&&length<=60,file+' H1 length: '+length+' for '+text)
 const key=text.normalize('NFKC').toLowerCase()
 assert.ok(!headings.has(key),file+' repeats the H1 on '+headings.get(key))
 headings.set(key,file)
 const main=src.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)[1]
 const subheads=[...main.matchAll(/<(h[2-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)]
 assert.ok(subheads.some(m=>m[1]==='h2'),file+' missing H2')
 assert.ok(subheads.some(m=>m[1]==='h3'),file+' missing H3')
 assert.doesNotMatch(src.slice(src.indexOf('</main>')),/<h[2-6]\b/i,file+' heading outside main')
 // Only templates with nested groups need an H4. Short sections can end at H3.
 const expected={'index.html':9,'modernization/index.html':5,'design-resources/index.html':4}[file.replace(/^fr\//,'')]
 if(expected)assert.equal(subheads.filter(m=>m[1]==='h4').length,expected,file+' missing subsection labels')
 const h6Count=subheads.filter(m=>m[1].toLowerCase()==='h6').length
 assert.equal(h6Count,(src.match(/<h6\b/gi)||[]).length,file+' unclosed or misplaced H6')
 const page=new Set([key])
 let previous=1
 for(const [,tag,html] of subheads){
   const level=Number(tag[1])
   assert.ok(level<=previous+1,file+' skips a heading level before '+tag)
   previous=level
   const label=headingText(html),size=Array.from(label).length
   const normalized=label.normalize('NFKC').toLowerCase()
   const registry=labelsByTag.get(tag.toLowerCase())
   assert.ok(size>=15&&size<=65,file+' '+tag+' length: '+size+' for '+label)
   assert.ok(!page.has(normalized),file+' repeats a heading: '+label)
   assert.ok(!registry.has(normalized),file+' repeats '+tag+' on '+registry.get(normalized)+': '+label)
   page.add(normalized)
   registry.set(normalized,file)
 }
 return h6Count
}
let answers=0
for(const file of readdirSync(root,{recursive:true}).filter(f=>f.endsWith('index.html'))){
 const src=read(root+'/'+file)
 const url='https://elevated.ca/'+file.replace(/index.html$/,'')
 const fr=file.startsWith('fr/')
 assert.ok(src.includes('<link rel="canonical" href="'+url+'">'),file)
 assert.ok(src.includes('name="robots" content="'+(live&&!/\/(jobs|request)\/$/.test(url)?'index,follow':'noindex,nofollow')+'"'))
 assert.doesNotMatch(src,/AI[- ]generated|image[s]? for illustration|images? à titre illustratif|images? générées? par|Sample listings|Exemples pour cet aperçu|layout-finder|[?&](design|motion|logo)=/i)
 if(!live)assert.ok(!src.includes('https://formspree.io/f/'),file)
 if(live&&/\/(contact|request)\/$/.test(url))assert.ok(src.includes('action="https://formspree.io/f/mgaydgrp"'),file)
 const head=src.split('</head>')[0]
 const titleTags=[...head.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)]
 assert.equal(titleTags.length,1,file+' must have exactly one title')
 const name=titleTags[0][1],description=src.match(/<meta name="description" content="(.*?)"/)[1]
 assert.ok(!descs.has(description)&&!src.includes('undefined'),file)
 descs.add(description)
 const entries=[...src.matchAll(/<link rel="alternate" hreflang="(.*?)" href="(.*?)"/g)]
 const links=Object.fromEntries(entries.map(([,lang,href])=>[lang,href]))
 assert.equal(links[fr?'fr-CA':'en-CA'],url)
 routes.set(url,links)
 const eligible=!/\/(jobs|request)\/$/.test(url)
 assert.equal(locs.has(url),eligible,url)
 const graph=JSON.parse(src.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph']
 const page=graph.find(o=>o['@id']===url+'#page')
 assert.equal(name,escape(page.name),file+' title and structured data must agree')
 assert.equal(src.match(/property="og:title" content="(.*?)"/)[1],name,file+' Open Graph title')
 const key=page.name.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()
 assert.ok(!titles.has(key),file+' duplicate title: '+page.name)
 titles.add(key)
 if(eligible){
   h6Counts.set(url,checkHeading(src,file))
   const titleLength=Array.from(page.name.trim()).length
   assert.ok(titleLength>=30&&titleLength<=60,file+' title length: '+titleLength)
   assert.ok(page.name.endsWith(' — Elevated')&&key.split('elevated').length===2,file+' brand suffix')
   // Count the decoded text, so an HTML entity such as &amp; counts as one character.
   const text=page.description
   const length=Array.from(text.trim()).length
   assert.ok(length>=25&&length<=160,file+' description length: '+length)
   assert.equal(src.match(/<meta name="description"/g).length,1,file)
   assert.equal(description,escape(text),file)
   assert.equal(src.match(/property="og:description" content="(.*?)"/)[1],description,file)
   const service=graph.find(o=>o['@type']==='Service')
   if(service)assert.equal(service.description,text,file)
 }
 assert.equal(page.inLanguage,fr?'fr-CA':'en-CA')
 assert.equal(page.url,url)
 if(eligible&&file.replace(/^fr\//,'')!=='index.html')assert.ok(graph.some(o=>o['@type']==='BreadcrumbList'&&o.itemListElement.at(-1).item===url))
 assert.ok(!graph.some(o=>['LocalBusiness','JobPosting','Offer','AggregateRating'].includes(o['@type'])))
 assert.ok(existsSync(root+new URL(src.match(/property="og:image" content="(.*?)"/)[1]).pathname))
 if(src.includes('guide answers'))answers+=src.split('guide answers')[1].split('</section>')[0].split('<summary>').length-1
}
for(const [url,links] of routes){
 for(const other of Object.values(links)){
   assert.deepEqual(routes.get(other),links,url)
   assert.equal(h6Counts.get(url),h6Counts.get(other),url+' H6 count differs from '+other)
 }
}
assert.equal(locs.size,routes.size-4)
assert.equal(headings.size,locs.size)
checkPhotos(root)
checkDelivery(root)
checkLinks(root,routes,locs)
for(const lang of ['en','fr']){
 const file=lang==='en'?'locations/':'fr/regions/'
 const hub=read(root+'/'+file+'index.html')
 const t=s=>s.split('|')[lang==='fr'?1:0]||s
 for(const code of Object.keys(regions)){
   const path=hub.split('data-region="'+code+'"')[1].match(/href="(.*?)"/)[1]
   const src=read(root+path+'index.html')
   assert.ok(regions[code][5]&&src.includes(t(regions[code][5])),code+' missing authority link in '+lang)
   assert.ok(src.includes(t(regions[code][6])))
   for(const name of cities[code]){
     const token='data-place="'+code+'" data-city="'+displayCity(name,t)+'"'
     assert.ok(hub.includes(token)&&src.includes(token),code+' '+name)
   }
 }
}
console.log('Verified',routes.size,'pages,',locs.size,'sitemap URLs,',answers,'localized answers,',targets.length,'locations per language, 41 metros, 111 agglomerations, 198 municipal records, 13 capitals')

