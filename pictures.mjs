// Each key represents a single editorial placement. Page IDs are shared by
// both locales, including translated region paths. Controls use separate textures.
import {readFileSync} from 'node:fs'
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
export function photoTag(id,fr,mode='hero'){
 const {file,alt,width,height}=picture(id,fr)
 const base='/assets/images/'+file
 const src=mode==='tile'?base+'-720.webp':base+'.webp'
 const attr=mode==='tile'?` srcset="${src} 720w, ${base}.webp ${width}w" sizes="(max-width:760px) 94vw, (max-width:1120px) 46vw, 31vw"`:''
 const loading=mode==='hero'?'fetchpriority="high"':'loading="lazy" decoding="async"'
 const intrinsic=mode==='tile'?size(file+'-720'):{width,height}
 const cls=mode==='fallback'?' class="cab-fallback"':''
 return `<img${cls} ${mode==='slide'?'data-slide-src':'src'}="${src}"${attr} width="${intrinsic.width}" height="${intrinsic.height}" alt="${escape(alt)}" ${loading}>`
}
