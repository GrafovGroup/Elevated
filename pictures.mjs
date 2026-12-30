// Each key represents a single editorial placement. Page IDs are shared by
// both locales, including translated region paths. Controls use separate textures.
import {existsSync,readFileSync} from 'node:fs'
import {photography} from './photography.mjs'
const dimensions=new Map()
function size(file){
 if(!dimensions.has(file)){
   const b=readFileSync('assets/images/'+file+'.webp')
   const format=b.toString('ascii',12,16)
   let width,height
   if(format==='VP8 '){
     width=b.readUInt16LE(26)&16383
     height=b.readUInt16LE(28)&16383
   }else if(format==='VP8X'){
     width=b.readUIntLE(24,3)+1
     height=b.readUIntLE(27,3)+1
   }else if(format==='VP8L'){
     width=(b.readUInt32LE(21)&16383)+1
     height=((b.readUInt32LE(21)>>>14)&16383)+1
   }else throw Error('Unknown WebP header for '+file)
   dimensions.set(file,{width,height})
 }
 return dimensions.get(file)
}
export function picture(id,fr){
 const key=(fr?'fr-':'en-')+(id||'homepage').replaceAll('/','-')
 const entry=photography[key]
 if(!entry?.[1]?.trim())throw Error('Missing photograph or description for '+key)
 const [file,alt]=entry
 return {file,alt,...size(file)}
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
// Viewport ranges account for object-fit:cover and the image's pixel density.
// Only include reviewed files. If no range matches, serve the original dimensions.
function responsiveSources(base,mode,width,height){
 const small=(px,density=1)=>`(max-width:${px}px) and (max-resolution:${density}dppx)`
 const desktop=(from,to,density=1)=>`(min-width:${from}px) and `+small(to,density)
 const rules=[
   [480,small(500),desktop(761,1090),desktop(1191,1600)],
   [576,small(610),desktop(981,1440)],
   [816,small(408,2),small(540,1.5),small(850),desktop(width===height?761:981,1600),
     ...(width===height?[]:[desktop(981,1020,2),desktop(981,1366,1.5)])],
   [960,small(320,3),small(480,2),small(640,1.5),small(1440)],
   [1056,small(mode==='fallback'?580:445,2),small(595,1.5),small(mode==='lazy'?760:1440)],
   [1440,small(400,2),small(530,1.5),small(1440)],
   [1536]
 ]
 return rules.map(([pixels,...media])=>{
   const file=base+'-'+pixels+'.avif'
   if(!existsSync('.'+file))return ''
   const match=media.length?` media="${media.join(', ')}"`:''
   return `<source type="image/avif"${match} srcset="${file}">`
 }).join('')
}
export function photoTag(id,fr,mode='hero'){
 const {file,alt,width,height}=picture(id,fr)
 const base='/assets/images/'+file
 const src=mode==='tile'?base+'-720.webp':base+'.webp'
 const attr=mode==='tile'?` srcset="${src} 720w, ${base}.webp ${width}w" sizes="(max-width:760px) min(92.3vw, 100vw - 32px), (max-width:1190px) 46vw, 31vw"`:''
 const loading=mode==='hero'?'fetchpriority="high"':'loading="lazy" decoding="async" fetchpriority="low"'
 const intrinsic=mode==='tile'?size(file+'-720'):{width,height}
 const cls=mode==='fallback'?' class="cab-fallback"':''
 const img=`<img${cls} ${mode==='slide'?'data-slide-src':'src'}="${src}"${attr} width="${intrinsic.width}" height="${intrinsic.height}" alt="${escape(alt)}" ${loading}>`
 const sources=mode==='slide'||!id?'':responsiveSources(base,mode,width,height)
 return sources?`<picture class="responsive">${sources}${img}</picture>`:img
}
