'use strict'
// Project data is held in the current tab. A snapshot enters the request only on explicit handoff.
;(()=>{
const t=v=>v.split('|')[+fr]??v
const lang=fr?'fr-CA':'en-CA'
const money=n=>new Intl.NumberFormat(lang,{style:'currency',currency:'CAD',maximumFractionDigits:0}).format(n)
const exact=n=>Number.isInteger(+n)?money(n):new Intl.NumberFormat(lang,{style:'currency',currency:'CAD'}).format(n)
const fmt=n=>Number(n).toLocaleString(lang,{maximumFractionDigits:2})
const load=k=>JSON.parse(read('work.'+k)||'null')
const keep=(k,d)=>write('work.'+k,d?JSON.stringify(d):'')
const path=id=>(fr?'/fr/':'/')+id+'/'
const attachments={'quoted-repairs':'repair-or-modernize','elevator-replacement':'repair-or-modernize',maintenance:'maintenance-cost',modernization:'capital-plan',consulting:'design-resources',monitoring:'monitoring'}
const scopes=['Controls|Commandes','Doors|Portes','Full system|Système complet']
const projectUse=['Passenger|Passagers','Freight|Marchandises','Mixed use|Usage mixte']
const reporting=['Equipment alerts|Alertes des appareils','Condition-based service|Entretien selon l’état','Portfolio reporting|Rapports multi-immeubles']
const deliverables=['Coordinated elevator drawings|Plans coordonnés de l’ascenseur','CAD / BIM package|Dossier DAO et BIM','Tender specification|Devis d’appel d’offres','Elevator traffic study|Étude de circulation des ascenseurs']
const siteTotal=sites=>sites.reduce((sum,row)=>sum+Number(row.units),0)
const keySite='national-contracts',keyEstimate='maintenance-cost'
const count=(n,word)=>n+' '+t(word)+((fr?n>1:n!==1)?'s':'')
const years=n=>Array.from({length:n},(_,i)=>i)
const dollars=n=>Math.round((n+Number.EPSILON)*100)/100
const annual=i=>t('Year |Année ')+(i+1)
const sum=list=>dollars(list.reduce((a,b)=>a+b,0))
function calculate(d,cap){
 const n=+d.units,rate=+d.rate
 const parts=cap?[]:[rate*n*12,d.parts*n,d.calls*d.callRate,12*d.travel,+(d.other||0)].map(dollars)
 const timeline=cap&&d.sequence?window.ElevatedPlans.fleet(d.sequence):null
 const span=cap?Math.min(+d.phase,n):+d.term
 const rows=years(cap?5:span).map(j=>{
   if(cap&&d.sequence){
     const units=d.sequence.cars.filter(c=>(+c.pick?+c.start:1)===j+1)
     const base=dollars(sum(units.map(c=>+c.options[c.pick][0]+ +c.finish))*(1+d.increase/100)**j)
     const buffer=dollars(base*d.buffer/100)
     return {cars:units.length,base,buffer,amount:dollars(base+buffer),weeks:sum(timeline.down.slice(j*52,(j+1)*52))}
   }
   const cars=cap?(j<span?Math.floor(n/span)+Number(j<n%span):0):n
   const base=dollars((cap?rate*cars:sum(parts))*(1+d.increase/100)**j)
   const buffer=cap?dollars(base*d.buffer/100):0
   return {cars,base,buffer,amount:dollars(base+buffer),weeks:cap?cars*d.weeks:0}
 })
 const total=sum(rows.map(r=>r.amount)),funding=dollars(total-(cap?d.reserve:0))
 return {parts,rows,total,funding,headline:cap?total:rows[0].amount/(12/+d.period)}
}
const titles={...window.ElevatedPlans.titles,
 'maintenance-cost':'Maintenance estimate|Budget d’entretien','capital-plan':'Capital plan|Plan d’investissement','national-contracts':'National contract|Contrat national','design-resources':'Elevator schedule|Tableau des ascenseurs',monitoring:'Reporting request|Demande de rapports'
}
function brief(id,d){
 if(window.ElevatedPlans.titles[id])return window.ElevatedPlans.rows(id,d)
 const out=[]
 const row=(label,value)=>out.push([t(label),String(value)])
 if(id===keyEstimate||id==='capital-plan'){
   const cap=id==='capital-plan'
   const {parts,rows,total,funding}=calculate(d,cap)
   row('Planning example · CAD before tax|Simulation · CAD avant taxes',t('Subject to quote|Sous réserve de soumission'))
   row('Elevators|Ascenseurs',d.units)
   if(cap){
     if(d.sequence){
       row('Scope|Travaux',t('One-time work including cab finishes. Recurring repairs excluded.|Travaux ponctuels, finitions comprises. Réparations annuelles exclues.'))
       const list=window.ElevatedPlans.rows('repair-or-modernize',d.sequence)
       out.push(list[1])
       d.sequence.cars.forEach((c,j)=>{
         const item=list.find(([k])=>k===t('Car |Appareil ')+(j+1))
         row(item[0],item[1]+' · '+money(+c.options[c.pick][0]+ +c.finish))
       })
     }else{
     row('Scope|Travaux',t(scopes[d.scope]))
     row('Per car|Par appareil',exact(d.rate))
     row('Phasing (years requested)|Échelonnement (années visées)',d.phase)
     }
     row('Contingency|Imprévus',fmt(d.buffer)+'%')
     if(!d.sequence)row('Weeks offline per car|Semaines d’arrêt par appareil',d.weeks)
     row('Opening reserve|Réserve initiale',money(d.reserve))
   }else{
     row('Monthly rate per car|Tarif mensuel par appareil',exact(d.rate))
     row('Annual parts per car|Pièces par appareil par an',exact(d.parts))
     row('Extra calls per year|Appels hors contrat par an',d.calls+' × '+exact(d.callRate))
     if(+d.other)row('Other annual extras|Autres frais annuels',exact(d.other))
     if(d.comparison)out.push(...window.ElevatedPlans.rows('compare-contracts',{...d.comparison,portfolio:null}))
     row('Monthly travel|Déplacements mensuels',exact(d.travel))
     row('Average month · year 1|Moyenne par mois · an 1',money(sum(parts)/12))
   }
   row('Annual increase|Hausse annuelle',fmt(d.increase)+'%')
   rows.forEach((r,j)=>row(annual(j),money(r.amount)+(cap?' · '+count(r.cars,'car|appareil')+' · '+count(r.weeks,'week|semaine'):'')))
   row(cap?'Five-year total|Total sur cinq ans':'Full term|Contrat entier',money(total))
   if(cap)row(funding>=0?'Funding needed|À financer':'Reserve left|Réserve restante',money(Math.abs(funding)))
   if(cap&&rows.some(r=>r.weeks>52))row('Schedule|Calendrier',t('Over 52 weeks in one year. Review phasing.|Plus de 52 semaines par an. Revoir les étapes.'))
   if(d.portfolio)out.push(...brief(keySite,d.portfolio))
 }else if(id===keySite){
   row('Coverage requested|Couverture souhaitée',t(['','Preventive visits|Visites préventives','Visits and labour|Visites et main-d’œuvre','Visits, labour and parts|Visites, main-d’œuvre et pièces'][d.coverage]))
   row('Reporting|Rapports',t(['','By building|Par immeuble','One portfolio report|Rapport consolidé','Both|Les deux'][d.report]))
   d.sites.forEach((s,j)=>row('Site '+(j+1),[s.city,s.province,count(+s.units,'elevator|ascenseur'),s.make,s.date].filter(Boolean).join(' · ')))
 }else if(id==='design-resources'){
   row('Use|Usage',t(projectUse[d.use]))
   row('Elevators|Ascenseurs',d.units)
   row('Stops|Arrêts',d.stops)
   row('Target load|Charge visée',d.load+' kg')
   row('Openings|Ouvertures',t(['','Front|Avant','Front and rear|Avant et arrière','To confirm|À confirmer'][d.entrance]))
   row('Stage|Étape',t(({design:'Design|Conception',bid:'Tender|Appel d’offres',build:'Construction'})[d.stage]))
   if(d.items.length)row('Documents|Documents',d.items.map(n=>t(deliverables[n-1])).join(', '))
 }else{
   row('Service',t(reporting[d.report]))
   row('Frequency|Fréquence',t(d.cadence==='1'?'Monthly|Chaque mois':'Quarterly|Chaque trimestre'))
 }
 return out
}
const lines=(id,data)=>[t(titles[id]),...brief(id,data).map(pair=>pair.join(' — '))].join('\n')
if(form){
 const current=()=>form.elements.service.value
 function sync(review){
   all('[data-attachment]').forEach(box=>{
     const service=box.dataset.attachment, snapshot=load('attach.'+service)
     box.hidden=!snapshot||current()!==service
     if(box.hidden)return
     const {id,data}=snapshot
     const text=lines(id,data)
     const changed=Object.entries(snapshot.fields).some(([k,v])=>form.elements.namedItem(k)?.value!==String(v))
     const msg=changed?t('Your request differs from this saved plan. Edit the plan or remove it to reconcile the figures.|La demande diffère du plan enregistré. Modifiez ou retirez le plan pour harmoniser les données.')+'\n':''
     $('p',box).textContent=msg+text
     const edit=$('[data-edit-brief]',box)
     edit.href=path(id)+(id==='monitoring'?'#report':'')
     edit.onclick=()=>keep(id,data)
     const sites=$('[data-edit-sites]',box)
     sites.hidden=!data.portfolio
     sites.onclick=()=>keep(keySite,data.portfolio)
     $('[data-unlink]',box).onclick=()=>{keep('attach.'+service,null);sync()}
     if(review){
       const dt=document.createElement('dt'),dd=document.createElement('dd')
       dt.textContent=$('h3',box).textContent
       dd.textContent=msg+text
       review.append(dt,dd)
     }
   })
 }
 document.addEventListener('elevated-fields',()=>sync())
 document.addEventListener('elevated-review',e=>sync(e.detail))
 form.addEventListener('reset',()=>{
   for(const service in attachments)keep('attach.'+service,null)

   sync()
 })
 return
}
const root=$('[data-work]')
if(!root)return
const id=root.dataset.work,cap=id==='capital-plan',calc=cap||id===keyEstimate
const el=q=>$(q,root),els=q=>all(q,root)
const inputs=els('[data-key]'), error=el('[data-error]')
const field=k=>inputs.find(input=>input.dataset.key===k)
const initial=Object.fromEntries(inputs.filter(x=>x.type!=='radio'||x.checked).map(x=>[x.dataset.key,x.value]))
let sequence=null,comparison=null,portfolio=null,selected=0
function readData(){
 const d=Object.fromEntries(inputs.filter(x=>x.type!=='radio'||x.checked).map(x=>[x.dataset.key,x.value]))
 if(id===keySite)d.sites=els('.site-row').map(row=>Object.fromEntries(all('[data-site]',row).map(x=>[x.dataset.site,x.value.trim()])))
 if(id==='design-resources')d.items=els('[data-item]:checked').map(x=>x.dataset.item)
 if(sequence)d.sequence=sequence
 if(comparison&&+d.units===+comparison.units)d.comparison=comparison
 if(portfolio&&siteTotal(portfolio.sites)===+d.units)d.portfolio=portfolio
 return d
}
function addRow(data={}){
 const row=el('#site-row').content.firstElementChild.cloneNode(true)
 all('[data-site]',row).forEach(x=>{if(data[x.dataset.site]!=null)x.value=data[x.dataset.site]})
 el('[data-sites]').append(row)
 $('[data-delete]',row).onclick=()=>{
   const j=els('.site-row').indexOf(row)
   row.remove()
   update()
   $('[data-site]',els('.site-row')[Math.max(0,j-1)]).focus()
 }
 return row
}
function restore(data){
 const d={...initial,...data}
 inputs.forEach(input=>{
   const val=d[input.dataset.key]
   if(input.type==='radio')input.checked=input.value===String(val)
   else input.value=val
 })
 sequence=d.sequence||null
 if(cap){
   const box=el('[data-sequence]')
   box.hidden=!sequence
   for(const section of [field('units').closest('.dial'),field('scope').closest('fieldset'),field('rate').closest('.work-pair'),field('weeks').closest('label')])section.hidden=!!sequence
   if(sequence){
     $('p',box).textContent=count(sequence.cars.length,'car|appareil')+' · '+t('Project costs and finishes by car and year. Annual repairs excluded. Adjust reserve, contingency and escalation below. Reset for a uniform budget.|Travaux et finitions par appareil et par année. Réparations annuelles exclues. Modifiez la réserve, les imprévus et la hausse. Réinitialisez pour un budget uniforme.')
     $('a',box).onclick=()=>keep('repair-or-modernize',{...sequence,increase:field('increase').value})
   }
 }
 comparison=d.comparison||null
 portfolio=d.portfolio||null
 if(id===keySite){
   el('[data-sites]').replaceChildren()
   const {city,province,units}=draft()
   for(const s of d.sites||[{city,province,units:units||'1'},{}])addRow(s)
 }
 if(id==='design-resources')els('[data-item]').forEach(x=>x.checked=d.items?d.items.includes(x.dataset.item):x.defaultChecked)
 if(error)error.hidden=true
 update(false)
}
const fail=msg=>{error.textContent=msg;error.hidden=false}
function valid(focus=false){
 for(const input of els('input,select')){
   if(input.dataset.site==='city')input.setCustomValidity(input.value.trim()?'':t('Enter a city.|Saisissez une ville.'))
   if(!input.validity.valid){
     if(focus){
       const box=input.closest('details')
       if(box)box.open=true
       input.reportValidity()
     }
     return false
   }
 }
 if(id===keySite&&siteTotal(readData().sites)>9999){
   fail(t('Split this request into groups of up to 9,999 cars.|Divisez le parc en groupes de 9 999 appareils au maximum.'))
   return false
 }
 return true
}
function update(save=true){
 const d=readData()
 if(save)keep(id,d)
 if(error)error.hidden=true
 if(id===keySite){
   const n=d.sites.length
   els('.site-row').forEach((r,j)=>{
     const title=t('Building |Immeuble ')+(j+1)
     $('legend',r).textContent=title
     const remove=$('[data-delete]',r)
     remove.disabled=n===1
     remove.setAttribute('aria-label',t('Remove |Retirer ')+title)
   })
   el('[data-count]').textContent=count(n,'building|immeuble')+'  ·  '+count(siteTotal(d.sites),'elevator|ascenseur')
 }else if(calc){
   for(const range of els('[data-range]')){
     const current=+d[range.dataset.range]
     range.max=Math.max(+range.dataset.start,current)
     range.value=current
     range.style.setProperty('--level',100*(+range.value-range.min)/(range.max-range.min)+'%')
   }
   if(!valid()){
     el('.projection').hidden=true
     el('.mobile-budget').hidden=true
     fail(t('Check each amount and the allowed range to see the estimate.|Vérifiez les montants et les limites pour voir le budget.'))
     return
   }
   el('.projection').hidden=false
   el('.mobile-budget').hidden=false
   project(d)
 }else if(id==='monitoring')monitor(d)
}
function file(name,content,type='text/plain'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}))
 a.download='Elevated-'+id+(fr?'-fr':'-en')+name
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2500)
}
function csv(rows){
 const quote=value=>{
   let s=String(value)
   if(/^[\s]*[=+@\-]/.test(s))s="'"+s
   return '"'+s.replaceAll('"','""')+'"'
 }
 file('.csv','\uFEFF'+rows.map(r=>r.map(quote).join(',')).join('\r\n'),'text/csv')
}
function send(){
 if(!valid(true))return
 const data=readData()
 const service=id===keySite?'maintenance':Object.keys(attachments).find(k=>attachments[k]===id)
 const fields={}
 if(id===keySite||data.portfolio){
   const sites=(data.portfolio||data).sites
   Object.assign(fields,{maintenance:sites.length>1?'1':'0',buildings:sites.length>1?sites.length:'',units:siteTotal(sites),city:sites[0].city,province:sites[0].province,'maintenance-date':sites[0].date,'maintenance-equipment':sites[0].make})
 }else if(id===keyEstimate)Object.assign(fields,{maintenance:'0',units:data.units})
 else if(cap)Object.assign(fields,{modernization:data.sequence?'':data.scope,units:data.units})
 else if(id==='design-resources')Object.assign(fields,{units:data.units,stage:data.stage,stops:data.stops,consulting:data.items.includes('3')?'5':data.items.length===1&&data.items[0]==='4'?'3':data.items.length?'4':'','consulting-docs':data.items.length===1?data.items[0]:''})
 else fields.monitoring=data.report
 keep('attach.'+service,{id,data,fields})
 store({...draft(),service,...fields})
 write('review','')
 location.assign(path('request'))
}
el('[data-attach]').onclick=send
el('[data-export]').onclick=()=>{
 if(id==='monitoring')return csv(events(readData()))
 if(!valid(true))return
 const d=readData()
 if(id===keySite)return csv([[t('City|Ville'),t('Province / territory|Province / territoire'),t('Units|Appareils'),t('Building, make / controller|Immeuble, marque / commande'),t('Renewal|Renouvellement'),...brief(id,d).slice(0,2).map(a=>a[0])],...d.sites.map(s=>[s.city,s.province,s.units,s.make,s.date,...brief(id,d).slice(0,2).map(a=>a[1])])])
 const rows=[[t(titles[id]),t('Value|Valeur')],...brief(id,d)]
 if(calc){
   rows.push([], [t('Year|Année'),t('Cars|Appareils'),t('Cost · CAD|Coût · CAD'),t('Contingency · CAD|Imprévus · CAD'),t('Total · CAD'),t('Car-weeks|Semaines-appareils')])
   calculate(d,cap).rows.forEach((r,i)=>rows.push([i+1,r.cars,r.base,r.buffer,r.amount,r.weeks]))
 }
 csv(rows)
}
if(id===keySite){
 el('[data-add]').onclick=()=>{const row=addRow();update();$('[data-site]',row).focus()}
 el('[data-match]').onclick=()=>{
   if(!valid(true))return
   keep('match-sites',readData())
   location.assign(path('compare-contracts'))
 }
 el('[data-calculate]').onclick=()=>{
   if(!valid(true))return
   const data=readData()
   keep(keyEstimate,{...load(keyEstimate),comparison:null,units:String(siteTotal(data.sites)),portfolio:data})
   location.assign(path(keyEstimate))
 }
}
if(id==='design-resources')el('[data-brief]').onclick=()=>{
 if(!valid(true))return
 file('.txt','Elevated.ca\n'+lines(id,readData())+'\n\n'+els('[data-item]:checked').map(x=>x.nextElementSibling.innerText).join('\n\n')+'\n\n'+t('Confirm targets with the project team before specification.|Confirmez les objectifs avec l’équipe du projet avant le devis.'))
}

// Each bar represents a whole year's spend. No interpolation of car counts.
function project(d){
 const result=calculate(d,cap),{parts,rows,total,headline,funding}=result
 const graph=el('[data-graphic]'),ledger=el('[data-ledger]')
 const month=d.period==='1'
 const value=n=>money(n/(month?12:1))
 const pair=(desc,amount,swatch='')=>`<div>${swatch}<span>${desc}</span><strong>${amount}</strong></div>`
 el('[data-total]').textContent=money(headline)
 el('[data-short]').textContent=money(headline)
 el('[data-short-label]').textContent=t(cap?'Five years · CAD|Cinq ans · CAD':month?'Month · CAD|Mois · CAD':'Year 1 · CAD|An 1 · CAD')
 el('[data-total]').classList.toggle('wide',money(headline).length>12)
 el('[data-total-label]').textContent=cap?t('CAD · including contingency|CAD · imprévus compris'):money(headline/d.units)+t(month?' per elevator / month| par ascenseur par mois':' per elevator / year| par ascenseur par an')
 if(cap){
   const notice=el('[data-sequence-warning]')
   const timeline=d.sequence?window.ElevatedPlans.fleet(d.sequence):null
   notice.hidden=!timeline||!(timeline.conflict>=0||timeline.late)
   notice.textContent=notice.hidden?'':timeline.schedule
   selected=Math.min(selected,rows.length-1)
   const max=Math.max(...rows.map(r=>r.amount))
   if(!graph.childElementCount){
     graph.innerHTML=`<div class="phase-chart">${rows.map((r,j)=>`<button type="button" data-year="${j}"><span></span><i></i><b>${annual(j)}</b></button>`).join('')}</div><p data-year-summary></p>`
     els('[data-year]').forEach(btn=>btn.onclick=()=>{selected=+btn.dataset.year;project(readData())})
   }
   els('[data-year]').forEach((btn,j)=>{
     const r=rows[j]
     btn.setAttribute('aria-pressed',j===selected)
     btn.setAttribute('aria-description',money(r.amount)+' CAD')
     $('i',btn).style.height=(r.amount/(max||1)*78)+'%'
     $('span',btn).textContent=r.amount<1000?money(r.amount):fmt(Math.round(r.amount/1000))+'k'
   })
   const r=rows[selected]
   el('[data-year-summary]').textContent=annual(selected)+' · '+money(r.amount)+'  /  '+count(r.cars,'car|appareil')+' · '+count(r.weeks,'week|semaine')+t(' offline| d’arrêt')
   ledger.innerHTML=pair(t('Escalated project cost|Coût après hausse'),money(sum(rows.map(r=>r.base))))+
    pair(t('Contingency|Imprévus'),money(sum(rows.map(r=>r.buffer))))+
    pair(t(funding>=0?'Funding needed|À financer':'Reserve left|Réserve restante'),money(Math.abs(funding)))
   if(rows.some(r=>r.weeks>52))fail(t('At least one year exceeds 52 weeks of sequential work. Extend the schedule or discuss parallel work before using this budget.|Au moins une année dépasse 52 semaines de travaux en série. Allongez le calendrier ou envisagez des travaux simultanés avant de retenir ce budget.'))
 }else{
   const labels=['Service visits|Entretien','Parts allowance|Provision pour pièces','Extra calls|Appels en sus','Travel|Déplacements','Other extras|Autres frais']
   const origin=el('[data-origin]');origin.hidden=!comparison
   if(comparison)origin.textContent=d.comparison?t('Starting figures from your requested scope. Extras are grouped under other annual extras. Allowances and unknowns are excluded. The original comparison is attached for reference.|Chiffres de départ de la formule demandée. Suppléments regroupés sous autres frais annuels. Provisions et inconnues exclues. Comparaison initiale jointe à titre indicatif.'):t('Restore the original unit count to include the comparison.|Rétablissez le nombre initial pour joindre la comparaison.')
   if(d.comparison){
     const p=window.ElevatedPlans.price(d.comparison,1)
     origin.textContent+=' '+p.open+t(' to verify. Allowances excluded · | à vérifier. Provisions exclues · ')+money(p.allow)
   }
   if(!graph.childElementCount)graph.innerHTML=`<div class="mix-bar" aria-hidden="true">${labels.map((_,j)=>`<i class="slice-${j}"></i>`).join('')}</div>`
   els('.mix-bar i').forEach((segment,j)=>segment.style.width=100*parts[j]/rows[0].amount+'%')
   ledger.innerHTML=parts.map((v,j)=>pair(t(labels[j]),value(v),`<i class="slice-${j}"></i>`)).join('')+pair(t('Total · |Total · ')+count(+d.term,'year|an'),money(total))
   if(portfolio){
     let box=el('[data-inventory]')
     if(!box){
       box=document.createElement('p')
       box.dataset.inventory=''
       box.className='work-note'
       el('.work-title').after(box)
     }
     box.textContent=d.portfolio?count(portfolio.sites.length,'building|immeuble')+t(' in this request.| dans cette demande.'):t('The car count changed. Restore the original count to include your building list.|Le nombre a changé. Rétablissez le total initial pour inclure les immeubles.')
   }else el('[data-inventory]')?.remove()
 }
 const base=load('baseline.'+id),compare=el('[data-compare-row]'),pin=el('[data-pin]')
 compare.hidden=!base
 pin.lastChild.textContent=t(base?' Clear comparison| Effacer la comparaison':' Compare| Comparer')
 if(base){
   const before=calculate(base,cap)
   const diff=dollars(total-before.total)
   const changed=diff!==0||+base.reserve!==+d.reserve&&cap||base.term!==d.term
   const signed=n=>(n>0?'+':n<0?'−':'')+money(Math.abs(n))
   $('p',compare).textContent=t('Original · |Départ · ')+count(cap?5:+base.term,'year|an')+' · '+money(before.total)+'\n'+
     (changed?t('Total change |Écart total ')+signed(diff)+' · '+(cap?t('Funding change |Écart à financer ')+signed(Math.max(0,funding)-Math.max(0,before.funding)):t('Year 1 |An 1 ')+signed(rows[0].amount-before.rows[0].amount)):t('Change an input to compare.|Modifiez une valeur pour comparer.'))
 }
 const lift=el('.wire-art')
 if(lift)lift.style.setProperty('--raise',-(+d.units%14)*5+'px')
}
if(calc){
 el('[data-revert]').onclick=()=>{
   const original=load('baseline.'+id)
   if(original){keep('baseline.'+id,null);restore(original);update()}
 }
 for(const range of els('[data-range]'))range.dataset.start=range.max
 els('[data-inc]').forEach(btn=>btn.onclick=()=>{
   const input=$('input',btn.parentElement)
   const n=Number(btn.dataset.inc)*(input.dataset.key==='reserve'?5000:1)
   input.value=Math.max(+input.min,Math.min(+input.max,+input.value+n))
   update()
 })
 el('[data-reset]').onclick=()=>{
   selected=0
   keep('baseline.'+id,null)
   keep(id,null)
   restore({})
   update()
 }
 el('[data-pin]').onclick=()=>{
   if(!valid(true))return
   keep('baseline.'+id,load('baseline.'+id)?null:readData())
   update()
 }
}
// Build from the saved inputs, independent of the screen layout and expanded panels.
const printButton=el('[data-print]')
if(printButton)printButton.onclick=()=>{
 if(!valid(true))return
 const data=readData()
 const paper=document.createElement('section')
 paper.className='print-brief'
 const append=(parent,tag,text='',cls='')=>{
   const node=document.createElement(tag)
   node.className=cls
   node.textContent=text
   parent.append(node)
   return node
 }
 const brand=append(paper,'div','','paper-brand')
 const logo=$('header .id-1 .ev-logo').cloneNode(true)
 logo.setAttribute('class','ev-logo')
 brand.append(logo)
 append(brand,'span',new Date().toLocaleDateString(lang,{day:'numeric',month:'long',year:'numeric'}))
 append(paper,'h1',t(titles[id]))
 const table=append(paper,'table')
 const row=(a,b)=>{
   const tr=append(table,'tr')
   append(tr,'th',a).scope='row'
   append(tr,'td',b)
 }
 const details=brief(id,data)
 const total=calc?calculate(data,cap):null
 if(calc){
   append(paper,'h2',t('Cost assumptions|Hypothèses de coûts'))
   paper.append(table)
   details.forEach(([key,val])=>{
     if(!key.startsWith(t('Year |Année '))&&!key.startsWith(t('Site |Site ')))row(key,val)
   })
   append(paper,'h2',cap?t('Five-year spending plan|Budget sur cinq ans'):t('Annual service costs|Coûts annuels du service'))
   const expense=append(paper,'table','','paper-cost')
   const heading=append(expense,'tr')
   const labels=cap?['Year|Année','Cars|Appareils','Car-weeks|Semaines-appareils','Project|Projet','Contingency|Imprévus','Total']:['Year|Année','Monthly average|Moyenne mensuelle','Annual total|Total annuel']
   for(const name of labels)append(heading,'th',t(name)).scope='col'
   total.rows.forEach((r,j)=>{
     const tr=append(expense,'tr')
     const results=cap?[j+1,r.cars,r.weeks,money(r.base),money(r.buffer),money(r.amount)]:[j+1,money(r.amount/12),money(r.amount)]
     for(const value of results)append(tr,'td',value)
   })
   const base=load('baseline.'+id)
   if(base)append(paper,'p',el('[data-compare-row] p').textContent)
   append(paper,'p',el('.method p:last-of-type').textContent)
   if(data.portfolio){
      append(paper,'h2',t('Buildings|Immeubles'))
      const sites=append(paper,'table')
      for(const [k,v] of brief(keySite,data.portfolio).slice(2)){
        const tr=append(sites,'tr')
        append(tr,'th',k);append(tr,'td',v)
      }
   }
 }else{
   details.forEach(([k,v])=>row(k,v))
   if(id==='design-resources'){
     append(paper,'h2',t('Coordination checklist|Liste de coordination'))
     for(const box of els('[data-item]:checked')){
       append(paper,'h3',$('h4, strong',box.parentElement).textContent)
       append(paper,'p',$('small',box.parentElement).textContent)
     }
   }
   append(paper,'p',el('.facility-work>p').textContent)
 }
 append(paper,'div','Elevated.ca     /     '+t('For planning only. Confirm scope, availability and pricing in a written proposal.|Planification préliminaire. Confirmez la portée, la disponibilité et les prix dans une offre écrite.'),'paper-footer')
 $('.print-brief')?.remove()
 document.body.append(paper)
 addEventListener('afterprint',()=>paper.remove(),{once:true})
 window.print()
}
const log=[
 ['02','B','Door operator|Mécanisme de porte',145,false],
 ['06','A','Planned service|Entretien planifié',60,true],
 ['12','C','Landing sensor|Capteur au palier',85,false],
 ['16','B','Door operator|Mécanisme de porte',110,false],
 ['20','B','Planned service|Entretien planifié',60,true],
 ['24','C','Planned service|Entretien planifié',60,true],
 ['28','B','Door operator|Mécanisme de porte',75,false]
]
const filterLog=d=>log.filter(e=>d.car==='all'||d.car===e[1])
const events=d=>[[t('Day|Jour'),t('Car|Cabine'),t('Event|Événement'),t('Minutes|Minutes')],...filterLog(d).map(([day,car,label,m])=>[day,car,t(label),m])]
function monitor(d){
 const entries=filterLog(d),hours=720*(d.car==='all'?3:1)
 const minutes=sum(entries.map(e=>e[3]))
 el('[data-stats]').innerHTML=[[t('Availability|Disponibilité'),fmt(100*(1-minutes/60/hours))+'%'],[t('Downtime|Arrêts'),Math.floor(minutes/60)+' h '+minutes%60+' min'],[t('Unplanned calls|Appels imprévus'),entries.filter(e=>!e[4]).length]].map(([label,value])=>`<div>${label}<strong>${value}</strong></div>`).join('')
 el('[data-log]').innerHTML=`<table>${events(d).map((row,j)=>`<tr>${row.map((v,n)=>!j?`<th scope="col">${v}</th>`:`<td>${v}${n===3?`<i style="width:${100*v/145}%"></i>`:''}</td>`).join('')}</tr>`).join('')}</table>`+
 (entries.filter(e=>e[1]==='B'&&!e[4]).length>1?`<p>${t('Car B had three door operator calls. Ask for the repair history before scheduling another visit.|Trois appels concernent le mécanisme de porte de la cabine B. Demandez l’historique avant de prévoir une autre visite.')}</p>`:'')
}
function change(e){
 if(e.target.dataset.site==='city'){
   const matches=els('#contract-cities option').filter(o=>simplify(o.value)===simplify(e.target.value))
   const select=$('[data-site=province]',e.target.closest('.site-row'))
   if(matches.length===1)select.value=matches[0].dataset.province
   else if(matches.length>1&&!matches.some(o=>o.dataset.province===select.value))select.value=''
 }
 if(e.target.dataset.range)field(e.target.dataset.range).value=e.target.value
 if(e.target.dataset.key==='scope'){
   const [cost,weeks]=[[125000,4],[35000,2],[250000,6]][+e.target.value]
   field('rate').value=cost
   field('weeks').value=weeks
 }
 update()
}
root.addEventListener('input',change)
root.addEventListener('change',change)
addEventListener('pageshow',()=>restore(load(id)))
})()
