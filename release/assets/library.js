'use strict';
(()=>{
const t=v=>v.split('|')[+fr]||v
window.elevatedFile=(name,ext,data)=>{
 const csv=v=>'"'+String(v).replace(/^\s*(?=[=+@\-\t\r])/,"'").replaceAll('"','""')+'"'
 const body=ext==='csv'?'\ufeff'+data.map(r=>r.map(csv).join(',')).join('\r\n'):data
 const a=document.createElement('a')
 a.download='Elevated-'+name+(fr?'-fr':'-en')+'.'+ext
 a.href=URL.createObjectURL(new Blob([body],{type:({csv:'text/csv',svg:'image/svg+xml',txt:'text/plain'})[ext]+';charset=utf-8'}))
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
all('[data-file]').forEach(b=>b.onclick=()=>{
 const cols=b.dataset.cols.split(',')
 const prompts={
   agreement:[0,'Visit schedule,Service reports,Regular callouts,Repair labour,Parts and allowances,After-hours premiums,Equipment alerts,Capital review,Travel,Test support,Emergency phone answering,Annual increases,Transfer of records|Calendrier des visites,Rapports,Appels réguliers,Main-d’œuvre,Pièces et provisions,Primes hors heures,Alertes techniques,Bilan des investissements,Déplacements,Essais,Réponse aux appels d’urgence,Hausses annuelles,Transfert des registres'],
   board:[2,'Continue repairs,Component upgrade,Full modernization,Replacement|Réparations,Mise à niveau ciblée,Modernisation complète,Remplacement'],
   tender:[0,'Survey,Drawings and BIM,Structure,Power,Doors and entrances,Controls,Communications,Cab finishes,Temporary service,Tests and acceptance,Owner training,Documentation,Warranty|Relevé,Plans et BIM,Structure,Alimentation,Portes et entrées,Commandes,Communications,Finitions,Service temporaire,Essais et réception,Formation,Documentation,Garantie'],
   staff:[1,'Day,Evening,Overnight,Weekend|Jour,Soir,Nuit,Fin de semaine']
 }
 const [col,items]=prompts[b.dataset.file]||[0,'']
 const labels=t(items).split(',')
 const records=Array.from({length:Math.max(10,labels.length)},(_,n)=>cols.map((_,i)=>i===col?labels[n]||'':''))
 window.elevatedFile(b.dataset.file,'csv',[cols,...records])
})
const kit=$('[data-kit]')
if(!kit)return
const inputs=all('[data-kit-field]'),view=$('.kit-preview'),save=$('[data-kit-save]'),tech=kit.dataset.kit==='technical-library',key='work.'+kit.dataset.kit
function update(){
 const values=inputs.map(x=>x.value)
 write(key,JSON.stringify(values))
 if(!tech){
   view.textContent=t('Elevator service notice|Avis de travaux d’ascenseur')+'\n\n'+inputs.map(x=>x.previousElementSibling.textContent+'   —   '+(x.value.trim()||t('[confirm]|[à confirmer]'))).join('\n\n')
   return
 }
 const [w,h,door]=values.map(Number),s=275/Math.max(w,h),x=w*s/2,y=h*s/2,z=door*s/2
 save.disabled=inputs.some(x=>!x.validity.valid)||door>=w
 if(save.disabled){view.textContent=t('Enter positive dimensions with an opening narrower than the shaft.|Entrez des dimensions positives. L’ouverture doit être moins large que la gaine.');return}
 const description=fr
   ? `Gaine d’ascenseur de ${w} mm de largeur et de ${h} mm de profondeur avec une ouverture centrée de ${door} mm`
   : `Elevator shaft ${w} mm wide and ${h} mm deep with a centred ${door} mm door opening`
 view.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 460" role="img" aria-label="${description}"><rect width="480" height="460" fill="#1c1c1a"/><g stroke="#e2c293" fill="none" transform="translate(240 220)"><path stroke-width="7" d="M${-z} ${y}H${-x}V${-y}H${x}V${y}H${z}"/><path d="M${-z} ${y}h${door*s}M${-x} ${-y-24}H${x}M${x+23} ${-y}V${y}" stroke-dasharray="4 3"/><g text-anchor="middle" fill="#f1ddbd" stroke="none" font-size="16" font-family="sans-serif"><text y="${-y-34}">${w} mm</text><text transform="translate(${x+44} 0) rotate(90)">${h} mm</text><text y="${y+29}">${door} mm</text><text y="213" font-size="13">Elevated.ca   /   ${t('Planning targets only|Objectifs de planification')}</text></g></g></svg>`
}
const restore=()=>{
 const data=JSON.parse(read(key)||'[]')
 inputs.forEach((x,j)=>x.value=data[j]??x.defaultValue)
 update()
}
kit.addEventListener('input',update)
restore()
addEventListener('pageshow',e=>{if(e.persisted)restore()})
save.onclick=()=>window.elevatedFile(tech?'shaft':'notice',tech?'svg':'txt',tech?view.innerHTML:view.textContent)
})()

