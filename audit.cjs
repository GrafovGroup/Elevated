const {chromium}=require('playwright')
;(async()=>{const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}),p=await b.newPage()
await p.addInitScript({content:require('axe-core').source})
for(const path of ['/','/fr/','/request/','/jobs/','/fr/advertising/','/fr/modernization/','/interiors/#studio','/fr/interiors/#studio']){
await p.goto('http://127.0.0.1:8974'+path)
if(path.includes('#studio'))await p.waitForSelector('.markers:visible')
console.log(path,await p.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>n.target).join('/')])))
if(path.includes('#studio')){
 await p.click('[data-ride]')
 await p.waitForSelector('.ride-panel[data-state=closed]')
 console.log(path,'ride',await p.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>n.target).join('/')])))
}
}
await b.close()})()
