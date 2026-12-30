import {existsSync} from 'node:fs'
import redirects from './image-redirects.json' with {type:'json'}

// Keep old links and cached social cards working without changing page routing.
export const imageMoves=new Map(Object.entries(redirects).map(([from,to])=>{
 for(const name of [from,to]){
   if(!/^(?:images\/(?:pages\/)?)?[a-z0-9]+(?:-[a-z0-9]+)*\.(webp|svg)$/.test(name))throw Error('Invalid image path '+name)
 }
 if(Object.hasOwn(redirects,to))throw Error('Image redirect chain at '+to)
 return ['/assets/'+from,'/assets/'+to]
}))

export function imageRedirects(root){
 let rules='# Permanent moves for previously published images\n'
 for(const [from,to] of imageMoves){
   if(existsSync(root+from)||!existsSync(root+to))throw Error('Invalid image move '+from+' to '+to)
   rules+='Redirect 301 '+from+' https://elevated.ca'+to+'\n'
 }
 return rules+`
<IfModule mod_mime.c>
 AddType image/avif .avif
</IfModule>
<IfModule mod_headers.c>
 <FilesMatch "\\.avif$">
  Header set Cache-Control "public, max-age=86400"
 </FilesMatch>
 <FilesMatch "-[0-9a-f]{12}\\.(css|js)$">
  Header set Cache-Control "public, max-age=31536000, immutable"
 </FilesMatch>
</IfModule>
`
}
