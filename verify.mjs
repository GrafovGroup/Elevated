import {spawn,spawnSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
mkdirSync('private/qa',{recursive:true})
function run(...args){
 const r=spawnSync(process.execPath,args,{stdio:'inherit'})
 if(r.status!==0)throw new Error('Check failed '+args.join(' '))
}
run('build.mjs','--release')
run('search-check.mjs','--release')
const servers=[]
try{
 for(const port of [8974,8984]){
  const server=spawn(process.execPath,['preview.mjs',...(port===8984?['--release']:[])],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','inherit']})
  servers.push(server)
  await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('exit',()=>reject(new Error('Cannot start test server on '+port)))})
 }
 run('search-check.mjs')
 for(const test of ['test','decisions-check','planning-check','delivery-check','location-check','commercial-check','release-check','atrium-check','ride-check','room-check','studio-check']){
   for(const args of [[],['--webkit']])run(test+'.cjs',...args)
 }
 run('audit.cjs')
}finally{for(const p of servers)p.kill()}

