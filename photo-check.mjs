// Audit editorial photographs, including deferred slides and fallbacks.
// A card's responsive sizes and the page's sharing metadata belong to one placement.
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {photography} from './photography.mjs'
import {imageMoves,imageRedirects} from './image-redirects.mjs'
const attr=(tag,name)=>tag.match(new RegExp('\\s'+name+'="([^"]*)"'))?.[1]
const normalize=text=>text.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&lt;','<')
 .normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const locales=new Map(Object.entries(photography).map(([id,[file]])=>['/assets/images/'+file+'.webp',id.slice(0,2)]))
export function checkPhotos(root){
 const sources=new Map(),digests=new Map(),descriptions=new Map()
 const names=new Map()
 const indexed=new Set([...readFileSync(root+'/sitemap.xml','utf8').matchAll(/<loc>https:\/\/elevated\.ca\/([^<]*)<\/loc>/g)].map(m=>m[1]+'index.html'))
 const rules=imageRedirects(root)
 if(root==='release')assert.equal(readFileSync(root+'/assets/.htaccess','utf8'),rules)
 let count=0
 const pages=readdirSync(root,{recursive:true}).filter(p=>/(^|\/)(index|404)\.html$/.test(p))
 for(const path of pages){
   const html=readFileSync(root+'/'+path,'utf8')
   const tags=[...html.matchAll(/((?:<source\b[^>]*>)*)<img\b[^>]*>/gi)]
   const lang=path.startsWith('fr/')?'fr':'en'
   const photos=tags.map(([element,sourcesHTML])=>element.slice(sourcesHTML.length)).filter(tag=>attr(tag,'id')!=='poster')
   assert.equal(tags.length-photos.length,Number(/^(fr\/)?advertising\/index\.html$/.test(path)),path+' ad preview')
   assert.ok(photos.length,path+' missing photo')
   for(const [element,sourcesHTML] of tags){
     const tag=element.slice(sourcesHTML.length)
     const alt=attr(tag,'alt')?.trim()
     assert.ok(alt&&!alt.includes('undefined')&&!alt.includes('|'),path+' missing localized alt text')
     const key=normalize(alt)
     assert.ok(key&&!/^(?:image|photo|picture|illustration|placeholder|test|visuel|ascenseur|elevator)$/.test(key),path+' generic alt text')
     assert.doesNotMatch(alt,/\.(?:webp|png|jpe?g|svg)$|https?:\/\//i,path+' file or URL in alt text')
     assert.ok(!descriptions.has(key),path+' repeats a description from '+descriptions.get(key))
     descriptions.set(key,path)
     // Visitors supply their own ad artwork locally. Only the preview label is in the build.
     if(attr(tag,'id')==='poster')continue
     const src=attr(tag,'src')||attr(tag,'data-slide-src')
     assert.match(src||'',/^\/assets\/images\/(?:pages\/)?[a-z0-9-]+\.webp$/,path+' invalid image')
     const name=src.split('/').pop().replace(/(?:-720)?\.webp$/,'')
     assert.ok(!names.has(name),path+' repeats a filename from '+names.get(name))
     names.set(name,path)
     if(indexed.has(path)){
       assert.match(name,/^[a-z0-9]+(?:-[a-z0-9]+)+$/,path+' needs a descriptive filename')
       assert.doesNotMatch(name,/^(?:(?:en|fr)-)?(?:img|image|photo|pic|dsc|hero|banner|homepage|placeholder|untitled)(?:-|\d|$)|^\d+(?:-\d+)*$/,path+' generic filename')
     }
     assert.equal(locales.get(src.replace(/-720\.webp$/,'.webp')),lang,path+' incorrect photo locale')
     const variants=new Set([src])
     for(const source of sourcesHTML.match(/<source\b[^>]*>/gi)||[]){
       const variant=attr(source,'srcset')
       assert.equal(attr(source,'type'),'image/avif')
       assert.match(variant,/^\/assets\/images\/(?:pages\/)?[a-z0-9-]+-\d+\.avif$/)
       if(!attr(source,'media'))assert.ok(variant.endsWith('-'+attr(tag,'width')+'.avif'),path+' default resolution')
       else assert.match(attr(source,'media'),/max-resolution/)
       assert.ok(!variants.has(variant),path+' repeated source')
       variants.add(variant)
     }
     for(const option of (attr(tag,'srcset')||'').split(',').filter(Boolean))variants.add(option.trim().split(' ')[0])
     for(const variant of variants){
       assert.ok(!imageMoves.has(variant),path+' links to a retired image '+variant)
       assert.equal(variant.replace(/(?:-720\.webp|-\d+\.avif)$/,'.webp'),src.replace(/-720\.webp$/,'.webp'),path+' inconsistent responsive photograph')
       assert.ok(!sources.has(variant),path+' repeats '+variant+' on '+sources.get(variant))
       const data=readFileSync(root+variant)
       if(variant.endsWith('.avif')){
         assert.equal(data.toString('ascii',4,12),'ftypavif',variant)
         const header=data.indexOf('ispe')
         assert.ok(header>0&&data.readUInt32BE(header+8)===Number(variant.match(/-(\d+)\.avif$/)[1]),variant+' width')
         assert.ok(data.length<readFileSync(root+src).length,variant+' exceeds fallback size')
       }else assert.equal(data.toString('ascii',8,12),'WEBP',variant)
       const digest=createHash('sha256').update(data).digest('hex')
       assert.ok(!digests.has(digest),path+' duplicates the contents of '+digests.get(digest))
       sources.set(variant,path)
       digests.set(digest,variant)
     }
     count++
   }
   if(path.endsWith('404.html'))continue
   const meta=name=>attr((html.match(/<meta\b[^>]*>/gi)||[]).find(tag=>attr(tag,'property')===name||attr(tag,'name')===name)||'','content')
   const primary='https://elevated.ca'+attr(photos[0],'src')
   for(const key of ['og:image','twitter:image']){
     assert.equal(meta(key),primary,path+' mismatched '+key)
     assert.equal(meta(key+':alt'),attr(photos[0],'alt'),path+' mismatched social description')
   }
   const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph']
   const icon=attr(html.match(/<link rel="icon"[^>]*>/)?.[0]||'','href')
   assert.equal(icon,'/assets/elevated-logo.svg',path+' incorrect icon')
   assert.equal(graph.find(n=>n['@type']==='Organization')?.logo,'https://elevated.ca'+icon,path+' mismatched logo')
   const image=graph.find(n=>n['@type']==='ImageObject')
   if(indexed.has(path)){
     assert.equal(image?.contentUrl,primary,path+' mismatched main photo')
     assert.equal(image.url,primary,path)
     assert.equal(image.representativeOfPage,true,path)
     assert.equal(image.description.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;'),attr(photos[0],'alt'),path)
     for(const key of ['width','height'])assert.deepEqual(image[key],{'@type':'QuantitativeValue',value:Number(attr(photos[0],key)),unitText:'px'},path)
     assert.deepEqual(graph.find(n=>n['@id'].endsWith('#page')).primaryImageOfPage,{'@id':image['@id']},path)
   }
   for(const node of graph.filter(n=>n['@id'].endsWith('#page')||n['@type']==='Service')){
     assert.deepEqual(node.image,indexed.has(path)?{'@id':image['@id']}:primary,path+' mismatched structured image')
   }
 }
 const responsive=readdirSync(root+'/assets/images',{recursive:true}).filter(p=>p.endsWith('.avif'))
 for(const file of responsive)assert.ok(sources.has('/assets/images/'+file),'Unused AVIF '+file)
 console.log('Verified',count,'distinct photographs and',responsive.length,'responsive AVIFs on',pages.length,'pages including error pages')
}
