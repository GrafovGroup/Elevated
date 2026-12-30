import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'

// Catch regressions in the initial page load without making a network request.
export function checkDelivery(root){
 const checked=new Map()
 function fileSize(path){
   if(!checked.has(path)){
     const body=readFileSync(root+path)
     const digest=createHash('sha256').update(body).digest('hex').slice(0,12)
     assert.ok(path.includes('-'+digest+'.'),path+' has an outdated fingerprint')
     checked.set(path,gzipSync(body).length)
   }
   return checked.get(path)
 }
 let count=0
 for(const [,url] of readFileSync(root+'/sitemap.xml','utf8').matchAll(/<loc>https:\/\/elevated\.ca(.*?)<\/loc>/g)){
   const html=readFileSync(root+url+'index.html','utf8')
   const initial=html.replace(/<noscript>[\s\S]*?<\/noscript>/gi,'')
   const css=[...initial.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1])
   const js=[...initial.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g)]
   assert.ok(css.length>=1&&css.length<=3,url+' unexpected number of stylesheets')
   assert.ok(js.length>=1&&js.every(([tag])=>/\sdefer\b/.test(tag)),url+' parser-blocking script')
   const styles=css.reduce((sum,path)=>sum+fileSize(path),0)
   const scripts=js.reduce((sum,[,path])=>sum+fileSize(path),0)
   assert.ok(styles<=25000&&scripts<=30000,url+' initial CSS or JS exceeds the compressed budget')
   assert.ok(!initial.includes('src="/assets/renderer-'),url+' eagerly loads the 3D engine')
   const engine=html.match(/data-renderer="([^"]+)"/)?.[1]
   if(engine)fileSize(engine)
   assert.equal(!!engine,html.includes('id="studio"'),url+' wrong studio assets')
   assert.equal(html.includes('src="/assets/comparisons-'),/data-(work|decision)=/.test(html),url+' incorrect calculator scripts')
   assert.ok(initial.includes('rel="preload" as="font"'),url+' missing font preload')
   count++
 }
 console.log('Verified initial CSS, deferred JS and versioned assets on',count,'pages')
}
