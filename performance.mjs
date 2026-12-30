import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {additions} from './decisions.mjs'
import {tools} from './commercial.mjs'
import {picture} from './pictures.mjs'
import {config} from './studio.mjs'

// Group assets by how they are used. Only fingerprinted files get immutable caching.
// Keep the sources and their relative image/font URLs in the same directory.
export function pageAssets(root){
 const written=new Map()
 function bundle(name,ext,...files){
   const key=name+'.'+ext
   if(written.has(key))return written.get(key)
   const body=files.map(file=>readFileSync('assets/'+file+'.'+ext,'utf8')).join(ext==='js'?'\n;\n':'\n').trimEnd()+'\n'
   const hash=createHash('sha256').update(body).digest('hex').slice(0,12)
   const url=`/assets/${name}-${hash}.${ext}`
   writeFileSync(root+url,body)
   written.set(key,url)
   return url
 }
 const style=(name,...files)=>`<link rel="stylesheet" href="${bundle(name,'css',...files)}">`
 const script=(name,files,props='')=>`<script defer src="${bundle(name,'js',...files)}"${props}></script>`
 const common=style('base','areas','style','launch','concepts','emblem')
 return (id,content,fr)=>{
   const studio=['','interiors','request'].includes(id)
   const work=content.includes('data-work=')||id==='request'
   const interactive=content.includes('data-decision=')
   const scripts=[]
   if(!id)scripts.push(script('lobby',['atrium']))
   if(studio){
     const engine=bundle('renderer','js','cabin','room','ride','look')
     scripts.push(script('finishes',['designer'],` data-config="${config}" data-renderer="${engine}"`))
   }
   if(id==='request')scripts.push('<script defer src="/assets/vendor/formspree-ajax-1.1.5.js"></script>',script('submit',['delivery']))
   scripts.push(script('navigation',['identity','site']))
   if(interactive||content.includes('data-kit='))scripts.push(script('exports',['library']))
   if(work||interactive)scripts.push(script('comparisons',['decisions']))
   if(work)scripts.push(script('planning',['commercial']))
   return [
     common,
     '<link rel="preload" as="font" type="font/woff2" crossorigin fetchpriority="high" href="/assets/geist.woff2">',
     !id&&`<link rel="preload" as="image" fetchpriority="high" href="/assets/images/${picture(id,fr).file}.webp">`,
     studio&&style('cab','studio'),
     (!id||work||tools[id])&&style('tools','commercial'),
     additions[id]&&style('choices','decisions'),
     '<noscript>'+style('fallback','noscript')+'</noscript>',
     ...scripts
   ].filter(Boolean).join('\n')
 }
}
