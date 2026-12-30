import assert from 'node:assert/strict'
import {services} from './catalogue.mjs'

const home='https://elevated.ca/'
const org=home+'#organization'
const site=home+'#website'
const servicePaths=new Set(services.filter(s=>s.id!=='jobs').map(s=>s.id))
const planning=['maintenance-cost','capital-plan','national-contracts','design-resources','compare-contracts','repair-or-modernize','switch']
const normalize=s=>s.replace(/\s+/g,' ').trim()
const text=s=>normalize(s.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g,'').replace(/<[^>]*>/g,' ')
 .replaceAll('&lt;','<').replaceAll('&quot;','"').replaceAll('&amp;','&'))
const forbidden=['LocalBusiness','PostalAddress','Offer','AggregateOffer','PriceSpecification','JobPosting','Review','AggregateRating','FAQPage','QAPage']
function* objects(value){
 if(!value||typeof value!=='object')return
 if(!Array.isArray(value))yield value
 for(const child of Object.values(value))yield* objects(child)
}

export function checkSchema(src,url,locs){
 const blocks=[...src.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
 assert.equal(blocks.length,1,url+' expects one JSON-LD graph')
 assert.ok(blocks[0].index<src.indexOf('</head>'),url)
 const data=JSON.parse(blocks[0][1])
 assert.equal(data['@context'],'https://schema.org',url)
 const all=[...objects(data['@graph'])],ids=new Map()
 const lang=src.match(/<html lang="([^"]+)"/)[1]
 for(const node of all){
   if(!node['@type'])continue
   assert.ok(!forbidden.includes(node['@type'])&&!('areaServed' in node),url+' unsupported claim')
   if(node.inLanguage&&node['@type']!=='WebSite')assert.equal(node.inLanguage,lang,url)
   if(node['@id']){
     const id=node['@id']
     assert.ok([site,org].includes(id)||id.startsWith(url+'#'),url+' foreign ID '+id)
     assert.ok(!ids.has(id),url+' duplicate ID '+id)
     ids.set(id,node)
   }
 }
 for(const node of all.filter(n=>!n['@type'])){
   assert.deepEqual(Object.keys(node),['@id'],url)
   assert.ok(ids.has(node['@id']),url+' unresolved '+node['@id'])
 }
 const web=ids.get(url+'#page')
 assert.equal(ids.get(org)?.['@type'],'Organization',url)
 assert.equal(ids.get(site)?.['@type'],'WebSite',url)
 assert.deepEqual(ids.get(site).publisher,{'@id':org},url)
 assert.deepEqual(ids.get(site).inLanguage,['en-CA','fr-CA'],url)
 assert.deepEqual(web.isPartOf,{'@id':site},url)
 if(!locs.has(url))return data['@graph']
 const base=lang==='fr-CA'?home+'fr/':home
 const key=url.slice(base.length).replace(/\/$/,'')
 const region=/^(locations|regions)\//.test(key)
 const directory=['locations','regions'].includes(key)
 const main=src.split('<main id="main">')[1].split('</main>')[0],body=text(main)
 const expected=key==='about'?'AboutPage':key==='contact'?'ContactPage':
   directory||['case-studies','learning','property-managers','technical-library'].includes(key)?'CollectionPage':'WebPage'
 assert.equal(web['@type'],expected,url)
 assert.deepEqual(web.publisher,{'@id':org},url)
 assert.equal(web.headline,text(main.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1]),url)
 const entity=ids.get(web.mainEntity?.['@id'])
 const type=servicePaths.has(key)?'Service':!key||key==='about'?'Organization':
   directory?'ItemList':planning.includes(key)?'WebPageElement':undefined
 assert.equal(entity?.['@type'],type,url+' main entity')
 if(type==='Service'){
   assert.deepEqual(entity.provider,web.publisher,url)
   assert.deepEqual(entity.mainEntityOfPage,{'@id':web['@id']},url)
   assert.equal(entity.url,url,url)
   assert.ok(entity.name&&entity.serviceType&&body.includes(entity.serviceType),url)
 }
 const trail=ids.get(web.breadcrumb?.['@id'])?.itemListElement||[]
 const expectedUrls=!key?[]:[base,...(region?[base+key.split('/')[0]+'/']:[]),url]
 assert.deepEqual(trail.map(b=>b.item),expectedUrls,url)
 for(const [i,b] of trail.entries())assert.ok(locs.has(b.item)&&b.position===i+1&&b.name.trim(),url)
 assert.equal(Boolean(web.contentLocation),region,url)
 if(region){
   assert.equal(web.contentLocation['@type'],'AdministrativeArea',url)
   assert.equal(web.contentLocation.name,trail.at(-1).name,url)
   assert.ok(body.includes(web.contentLocation.name),url)
 }
 if(directory){
   const links=[...main.matchAll(/data-region="[^"]+"[^>]*>\s*<h3><a href="([^"]+)"><span>([^<]+)<small>/g)]
   assert.equal(links.length,13,url)
   assert.equal(entity.numberOfItems,links.length,url)
   assert.deepEqual(entity.itemListElement,links.map(([,path,label],i)=>({
     '@type':'ListItem',position:i+1,name:text(label),url:new URL(path,url).href
   })),url)
 }
 const parts=web.hasPart||[]
 const qs=parts.filter(p=>p['@type']==='Question')
 const summaries=(main.split('guide answers')[1]?.split('</section>')[0].match(/<summary>/g)||[]).length
 const methods=(main.split('method decision-notes')[1]?.split('</section>')[0].match(/<h2>[^<]*\?<\/h2>/g)||[]).length
 assert.equal(qs.length,summaries+methods,url+' question count')
 for(const q of qs){
   assert.equal(q.acceptedAnswer['@type'],'Answer',url)
   assert.ok(q.name&&q.acceptedAnswer.text&&body.includes(normalize(q.name))&&body.includes(normalize(q.acceptedAnswer.text)),url+' missing visible answer')
 }
 const sections=all.filter(n=>n['@type']==='WebPageElement')
 assert.equal(sections.length,Number(planning.includes(key))+Number(main.includes('id="studio"')),url)
 for(const part of sections){
   assert.equal(part.url,part['@id'],url)
   assert.ok(main.includes('id="'+new URL(part.url).hash.slice(1)+'"')&&body.includes(part.name),url)
 }
 const links=[...main.matchAll(/<a\b[^>]*\shref="(https:\/\/[^"]+)"/g)].map(m=>text(m[1]))
 const references=[...(web.relatedLink||[]),...(web.citation||[]).map(c=>c.url)]
 assert.deepEqual(references.sort(),links.sort(),url+' source links')
 return data['@graph']
}
