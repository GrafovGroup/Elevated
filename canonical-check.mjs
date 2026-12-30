import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const origin='https://elevated.ca'
const read=path=>readFileSync(path,'utf8')
const tags=html=>[...html.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0])
const attr=(tag,key)=>tag.match(new RegExp(`\\s${key}\\s*=\\s*["']([^"']*)["']`,'i'))?.[1]
const rel=(tag,name)=>attr(tag,'rel')?.toLowerCase().split(/\s+/).includes(name)
const languageTag=tag=>rel(tag,'alternate')||attr(tag,'hreflang')!==undefined

function checkAlternates(tags,expected,label){
 const actual={}
 for(const tag of tags){
   const code=attr(tag,'hreflang')
   assert.ok(code&&attr(tag,'rel')==='alternate'&&attr(tag,'href')&&!attr(tag,'media'),label+' malformed alternate')
   assert.ok(!Object.hasOwn(actual,code),label+' duplicate '+code)
   actual[code]=attr(tag,'href')
 }
 assert.deepEqual(actual,expected,label)
}

// Match the province/territory by its directory code, independently of the route builder.
// A return link alone cannot detect two translations swapped in both directions.
function directory(root,path){
 const html=read(root+path+'index.html')
 const rows=[...html.matchAll(/data-region="([A-Z]{2})"[^>]*>\s*<h3><a href="([^"]+)"/g)]
 const paths=new Map(rows.map(([,code,href])=>[code,href]))
 assert.equal(paths.size,13,path)
 assert.equal(new Set(paths.values()).size,paths.size,path)
 return paths
}

export function checkCanonicals(root,xml,locs){
 const en=directory(root,'/locations/'),fr=directory(root,'/fr/regions/')
 const translated=new Map([['/locations/','/fr/regions/']])
 for(const [code,path] of en){
   assert.ok(fr.has(code),code)
   translated.set(path,fr.get(code))
 }
 const english=new Map([...translated].map(([a,b])=>[b,a]))
 assert.ok(xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'))
 const xmlLinks=new Map()
 for(const [,entry] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)){
   const loc=[...entry.matchAll(/<loc>([^<]+)<\/loc>/g)]
   assert.equal(loc.length,1,'One location per sitemap entry')
   const url=loc[0][1]
   assert.ok(!xmlLinks.has(url),'Duplicate sitemap URL '+url)
   xmlLinks.set(url,entry.match(/<xhtml:link\b[^>]*\/>/g)||[])
 }
 assert.equal(xmlLinks.size,locs.size)
 for(const file of ['/404.html','/fr/404.html']){
   const html=read(root+file)
   assert.ok(!tags(html).some(tag=>rel(tag,'canonical')||languageTag(tag)),file+' must not be a search target')
 }
 return (src,url)=>{
   const path=new URL(url).pathname,isFrench=path.startsWith('/fr/')
   const current=isFrench?'fr-CA':'en-CA',other=isFrench?'en-CA':'fr-CA'
   const enPath=isFrench?(english.get(path)??path.slice(3)):path
   const frPath=translated.get(enPath)??('/fr'+enPath)
   const pair={'en-CA':origin+enPath,'fr-CA':origin+frPath}
   assert.equal(pair[current],url,url)
   const eligible=locs.has(url)
   const expected=eligible?{...pair,'x-default':pair['en-CA']}:{}
   const head=src.split('</head>')[0],links=tags(head)
   const canon=links.filter(t=>rel(t,'canonical'))
   assert.equal(canon.length,1,url+' canonical count')
   assert.equal(canon[0],`<link rel="canonical" href="${url}">`,url)
   assert.ok(!tags(src.slice(head.length)).some(t=>rel(t,'canonical')||languageTag(t)),url+' search tags outside head')
   assert.ok(!/<base\b/i.test(head),url)
   assert.ok(src.includes(`<html lang="${current}"`),url)
   assert.deepEqual([...head.matchAll(/<meta property="og:url" content="([^"]+)"/g)].map(m=>m[1]),[url],url)
   assert.ok(head.includes(`property="og:locale" content="${current.replace('-','_')}"`),url)
   assert.ok(head.includes(`property="og:locale:alternate" content="${other.replace('-','_')}"`),url)
   checkAlternates(links.filter(languageTag),expected,url+' HTML')
   if(eligible){
     assert.ok(locs.has(pair[other]),url+' missing indexable counterpart')
     checkAlternates(xmlLinks.get(url),expected,url+' XML')
   }
   const switches=src.match(/<a\b[^>]*\sdata-language\b[^>]*>/g)||[]
   assert.equal(switches.length,2,url+' header and footer language links')
   for(const tag of switches){
     assert.equal(attr(tag,'hreflang'),other,url)
     assert.equal(attr(tag,'lang'),other,url)
     assert.equal(origin+attr(tag,'href'),pair[other],url)
   }
   return pair
 }
}
