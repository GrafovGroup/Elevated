const releaseCheck=process.argv.includes('--release')
if(!releaseCheck)await import('./build.mjs')
import {requestEndpoint} from './formspree.mjs'
import {imageMoves} from './image-redirects.mjs'
import http from 'node:http'
import {readFile} from 'node:fs/promises'
const types={txt:'text/plain; charset=utf-8',html:'text/html; charset=utf-8',xml:'application/xml; charset=utf-8',woff2:'font/woff2',css:'text/css',js:'text/javascript',webp:'image/webp',avif:'image/avif',svg:'image/svg+xml'}
const port=Number(process.env.PORT||8974)
const host='127.0.0.1'
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Robots-Tag','noindex')
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
 if(![host+':'+port,'localhost:'+port].includes(req.headers.host)){res.writeHead(403);return res.end()}
 try{
 const {pathname:path,search}=new URL(req.url,'http://localhost')
 if(imageMoves.has(path)){
   res.writeHead(301,{Location:imageMoves.get(path)+search})
   return res.end()
 }
 const connect=releaseCheck&&/^\/(?:fr\/)?request(?:\/index\.html|\/)?$/.test(path)?requestEndpoint:"'none'"
 res.setHeader('Content-Security-Policy',`default-src 'self'; img-src 'self' blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; connect-src ${connect}`)
 if(!/^\/[a-z0-9\/._-]*$/i.test(path)||path.includes('..'))throw Error()
 const file=(releaseCheck?'release':'dist')+path+(path.includes('.')?'': '/index.html')
 const ext=file.split('.').pop()
 if(!types[ext])throw Error()
 const data=await readFile(file)
 res.writeHead(200,{'Content-Type':types[ext]})
 res.end(data)
 }catch{res.writeHead(404);res.end(await readFile((releaseCheck?'release':'dist')+(req.url.startsWith('/fr/')?'/fr':'')+'/404.html').catch(()=> 'Not found'))}
}).listen(port,host,()=>console.log('http://'+host+':'+port))
