// Audit editorial photographs, including deferred slides and fallbacks.
// A card's responsive sizes and the page's sharing metadata belong to one placement.
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const attr=(tag,name)=>tag.match(new RegExp('\\s'+name+'="([^"]*)"'))?.[1]
export function checkPhotos(root){
 const sources=new Map(),digests=new Map(),descriptions=new Map()
 let count=0
 const pages=readdirSync(root,{recursive:true}).filter(p=>/(^|\/)(index|404)\.html$/.test(p))
 for(const path of pages){
   const html=readFileSync(root+'/'+path,'utf8')
   const tags=html.match(/<img\b[^>]*>/gi)||[]
   const photos=tags.filter(tag=>attr(tag,'id')!=='poster')
   assert.ok(photos.length,path+' missing photo')
   for(const tag of photos){
     const src=attr(tag,'src')||attr(tag,'data-slide-src')
     const alt=attr(tag,'alt')?.trim()
     assert.match(src||'',/^\/assets\/images\/(?:pages\/)?[a-z0-9-]+\.webp$/,path+' invalid image')
     assert.ok(alt&&!alt.includes('undefined')&&!alt.includes('|'),path+' missing localized alt text')
     const key=alt.normalize('NFKC').toLowerCase()
     assert.ok(!descriptions.has(key),path+' repeats a description from '+descriptions.get(key))
     descriptions.set(key,path)
     const variants=new Set([src])
     for(const option of (attr(tag,'srcset')||'').split(',').filter(Boolean))variants.add(option.trim().split(' ')[0])
     for(const variant of variants){
       assert.equal(variant.replace(/-720\.webp$/,'.webp'),src.replace(/-720\.webp$/,'.webp'),path+' inconsistent responsive photograph')
       assert.ok(!sources.has(variant),path+' repeats '+variant+' on '+sources.get(variant))
       const data=readFileSync(root+variant)
       assert.equal(data.toString('ascii',8,12),'WEBP',variant)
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
   for(const node of graph.filter(n=>n['@id'].endsWith('#page')||n['@type']==='Service'))assert.equal(node.image,primary,path+' mismatched structured image')
 }
 console.log('Verified',count,'distinct photographs on',pages.length,'pages including error pages')
}
