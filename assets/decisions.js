'use strict';
(()=>{
const t=v=>v.split('|')[+fr]||v, lang=fr?'fr-CA':'en-CA'
const money=n=>new Intl.NumberFormat(lang,{style:'currency',currency:'CAD',maximumFractionDigits:2,minimumFractionDigits:0}).format(n)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const load=k=>JSON.parse(read('work.'+k)||'null'), keep=(k,d)=>write('work.'+k,d?JSON.stringify(d):'')
const path=k=>(fr?'/fr/':'/')+k+'/'
const compare='compare-contracts',life='repair-or-modernize',transition='switch',sites='national-contracts'
const titles={[compare]:'Maintenance comparison|Comparaison de contrats',[life]:'Five-year comparison|Comparaison sur cinq ans',[transition]:'Transition checklist|Fiche de transition'}
const year=j=>t('Year |Année ')+(j+1),car=j=>t('Car |Appareil ')+(j+1)
const check=t('To verify|À vérifier'),yes=t('Ready|Prêt'),sum=arr=>arr.reduce((n,v)=>n+Number(v),0)
const plans=['Essential|Essentielle','Comprehensive|Complète','Premier|Prestige']
const benefits=[
 'Preventive visits|Visites préventives','Service records|Rapports de visite','Regular callouts|Appels réguliers','Repair labour|Main-d’œuvre de réparation','Selected parts|Pièces désignées','After-hours premiums|Primes hors heures','Remote equipment monitoring|Surveillance à distance','Annual capital review|Bilan annuel des investissements','Travel|Déplacements','Tests & inspection support|Essais et soutien aux inspections','Emergency call answering|Réponse aux appels d’urgence'
]
const status=['Check|À vérifier','Included|Inclus','Extra|En sus','Allowance|Provision']
const current=t('Current|Actuel'),request=t('Requested|Demandé')
const preset=j=>benefits.map((_,k)=>[k<[2,5,8][j]?1:0,''])
const coverage=()=>({units:1,plan:1,rates:['',''],now:benefits.map(()=>[0,'']),want:preset(1)})
const sample=()=>{
 const d=coverage()
 d.example=true;d.units=4;d.rates=[600,600]
 d.now=d.now.map((_,k)=>[2,3,4].includes(k)?[2,k===2?1800:k===4?2400:0]:[1,''])
 d.want=d.now.map(([s,a],k)=>k===2?[1,'']:[s,a])
 return d
}
function price(d,index){
 const rows=index?d.want:d.now,rate=d.rates[index]
 let extra=0,allow=0,open=+(rate===''),base=12*rate*d.units,known=rate!==''
 for(const [s,a] of rows){
   if(+s===0||(+s>1&&a===''))open++
   if(+s===2&&a!==''){extra+=+a;known=true}
   if(+s===3)allow+=+a
 }
 return {extra,allow,open,base,total:base+extra,known}
}
const transfer=['Equipment IDs and controller models|Identifiants et modèles de commande','Visit history and test records|Historique des visites et essais','Open quotes and inspection items|Devis et correctifs en attente','Warranties and parts contacts|Garanties et fournisseurs de pièces','Site access arrangements|Accès à l’immeuble','Call routing during transition|Acheminement des appels pendant le transfert','Final and first visits agreed|Dernière et première visites confirmées']
const dates=['Next renewal|Renouvellement','Confirmed notice deadline|Préavis confirmé avant le','Target start|Début souhaité']
const takeOver=()=>({units:1,dates:['','',''],owner:'',history:'',calls:'',ready:transfer.map(()=>false)})
const paths=['Continue repairs|Réparations','Component upgrade|Mise à niveau ciblée','Full modernization|Modernisation complète','Replacement|Remplacement']
const support=['Unknown|Inconnue','Available|Disponibles','Limited|Limitées','Obsolete|Obsolètes']
const parts=['Controller|Commande','Doors|Portes','Drive|Entraînement','Hydraulic system|Système hydraulique']
const newCar=()=>({name:'',age:24,support:2,annual:22000,days:8,part:0,pick:1,start:1,week:1,finish:0,
 options:[[12000,22000,1],[68000,7500,3],[235000,2500,7],[350000,1500,12]]})
const scenario=()=>({cars:[newCar()],min:0,focus:0,increase:3,point:4})
const label=(c,j)=>c.name.trim()||car(j)
const five=fn=>Array.from({length:5},(_,k)=>fn(k))
function model(c,j,inc){
 const [amount,annual,weeks]=c.options[j],start=j?c.start-1:0
 const cost=five(y=>Math.round(((y===start?+amount:0)+(y<start?+c.annual:j?+annual:+c.annual)+(y===start?+c.finish:0))*(1+inc/100)**y))
 return {cost,total:sum(cost),weeks:+weeks,cumulative:cost.map((_,y)=>sum(cost.slice(0,y+1))),first:start*52+(j?+c.week:1)-1}
}
function fleet(d){
 const selected=d.cars.map(c=>model(c,+c.pick,d.increase))
 const yearly=five(y=>sum(selected.map(c=>c.cost[y])))
 const down=Array(260).fill(0)
 for(const {first,weeks} of selected)for(let j=first;j<first+weeks;j++)down[j]=(down[j]||0)+1
 const conflict=down.findIndex(n=>d.cars.length-n<d.min)
 const note=conflict>=0?t('Below minimum in |Minimum non atteint en ')+year(Math.floor(conflict/52))+t(', week |, semaine ')+(conflict%52+1):t('Minimum maintained in planned windows|Minimum respecté pendant les travaux')
 const beyond=sum(down.slice(260))
 const schedule=note+(beyond?t(' · Work extends beyond year 5| · Travaux au-delà de l’an 5')+' · '+beyond+t(' car-weeks beyond plan| semaines-appareils hors plan'):'')
 return {selected,yearly,total:sum(yearly),note,conflict,late:beyond>0,schedule,down}
}
function rows(id,d){
 const out=[],add=(a,b)=>out.push([t(a),String(b)])
 if(id===life){
   const f=fleet(d)
   add('Selected scopes · 5 years|Travaux retenus · 5 ans',money(f.total))
   add('Minimum in service|Minimum en service',d.min+' / '+d.cars.length+' · '+f.schedule)
   add('Annual escalation|Hausse annuelle',d.increase+' %')
   f.yearly.forEach((v,j)=>add(year(j),money(v)))
   d.cars.forEach((c,k)=>{
     const j=+c.pick
     add(car(k),label(c,k)+' · '+t(paths[j])+(j===1?' · '+t(parts[c.part]):'')+' · '+year(j?c.start-1:0)+t(', week |, semaine ')+(j?c.week:1))
     add('Age / parts / lost days last year|Âge / pièces / jours perdus',c.age+' · '+t(support[c.support])+' · '+c.days)
     add('Annual repairs / cab finishes|Réparations annuelles / finitions',money(c.annual)+' / '+money(c.finish))
     if(c.cab)add('Cab design|Finitions choisies',c.cab.map(t).join(' · '))
     paths.forEach((p,n)=>{
       const m=model(c,n,d.increase)
       add(p,money(c.options[n][0])+' + '+money(n?c.options[n][1]:c.annual)+t('/yr · |/an · ')+m.weeks+t(' weeks · | sem. · ')+money(m.total))
     })
   })
   add('Basis|Calcul',''+t('CAD estimates. Work and new allowance start in the project year. Repairs start in year 1. Excludes routine service, taxes and lost income.|Estimations en CAD. Travaux et nouvelle provision dès l’année du projet. Réparations dès l’an 1. Hors entretien courant, taxes et perte de revenus.'))
 }else if(id===compare){
   add('Starting scope|Formule de départ',t(plans[d.plan])+(d.want.some(([v],k)=>+v!==preset(+d.plan)[k][0])?t(' · customized| · adaptée'):'')+(d.example?t(' · example| · exemple'):''))
   add('Elevators|Ascenseurs',d.units)
   for(const [j,head] of [current,request].entries()){
     const p=price(d,j)
     add(head+' · '+t('monthly per car|mensuel par appareil'),d.rates[j]===''?check:money(d.rates[j]))
     add(head+' · '+t('known annual subtotal|sous-total annuel connu'),(p.known?money(p.total):'—')+' · '+t('open items |à vérifier ')+p.open+' · '+t('allowances |provisions ')+money(p.allow))
   }
   const what=([s,a])=>t(status[s])+(s>1?' '+(a===''?check:money(a)):'')
   add('Coverage|Couverture',current+' → '+request)
   benefits.forEach((b,j)=>add(b,what(d.now[j])+' → '+what(d.want[j])))
   add('Annual cost|Coût annuel',t('12 × base × cars + known extras, CAD before tax. Allowances excluded.|12 × tarif × appareils + suppléments connus, CAD avant taxes. Provisions exclues.'))
 }else{
   add('Elevators|Ascenseurs',d.units)
   dates.forEach((v,j)=>add(v,d.dates[j]||check))
   add('Approval role|Responsable',d.owner||check)
   add('Repair history|Historique des réparations',d.history||check)
   add('Interim call responsibility|Responsabilité des appels',d.calls||check)
   transfer.forEach((v,j)=>add(v,d.ready[j]?yes:check))
   if(d.compare)out.push(...rows(compare,d.compare))
 }
 if(d.portfolio&&!d.compare){
   const formats=['','By building|Par immeuble','Consolidated|Consolidé','Both|Les deux']
   if(d.portfolio.report)add('Reporting|Rapports',t(formats[d.portfolio.report]))
   d.portfolio.sites.forEach(({city,province,make,units,date},k)=>add('Site '+(k+1),[city,province,units+' '+t('units|appareils'),make,date].filter(Boolean).join(' · ')))
 }
 return out
}
window.ElevatedPlans={titles,rows,fleet,price}
const root=$('[data-decision]')
if(!root)return
const id=root.dataset.decision,el=q=>$(q,root),els=q=>all(q,root),editor=el('[data-editor]')
const init=id===compare?coverage:id===transition?takeOver:scenario
let d=load(id)||init()
if(id===compare&&load('match-sites')){
 if(d.example)d=load('before-sample')||coverage()
 d.portfolio=load('match-sites');keep('match-sites',null)
 d.units=sum(d.portfolio.sites.map(x=>x.units))
}
const at=key=>key.split('.').reduce((a,k)=>a[k],d)
const field=(key,title,type='number',min=0,max=99999999,step=1,extra='')=>`<label><span>${t(title)}</span><input data-bind="${key}" type="${type}" value="${esc(at(key))}" ${type==='number'?`min="${min}" max="${max}" step="${step}" inputmode="${step===1?'numeric':'decimal'}"`:'maxlength="95"'} ${extra}></label>`
const num=(key,title,min=0,max=99999999,step=1)=>field(key,title,'number',min,max,step,'required')
const fee=(key,title)=>field(key,title,'number',0,99999999,.01,`placeholder="${check}"`)
const select=(key,title,opts)=>`<label><span>${t(title)}</span><select data-bind="${key}">${opts.map((s,k)=>`<option value="${k}" ${+at(key)===k?'selected':''}>${t(s)}</option>`).join('')}</select></label>`
const btn=(act,text,cls='under',more='')=>`<button type="button" class="${cls}" data-act="${act}" ${more}>${t(text)}</button>`
const go=(key,title)=>`<a href="${path(key)}" class="under">${t(title)}</a>`
const tag=(n,text)=>`<h2><small>0${n}</small>${t(text)}</h2>`
const band=(value,max)=>`<div class="gold-band"><span data-width="${max?value/max*100:0}"></span></div>`
function portfolio(){
 const p=load(sites),saved=p?.sites?.length&&p.sites.every(s=>s.city.trim()&&s.province&&+s.units>0)&&sum(p.sites.map(s=>s.units))<=9999
 return `<div class="portfolio-tools">${num('units','Elevators|Appareils',1,9999)}
 <div>${d.portfolio?`<small>${esc(d.portfolio.sites.map(s=>s.city+' · '+s.units).join(' / '))}</small>`:''}
 ${saved?btn('portfolio',d.portfolio?'Refresh building list|Actualiser les immeubles':'Use saved buildings|Utiliser mes immeubles'):''}
 ${go(sites,'Plan several buildings|Planifier plusieurs immeubles')}</div></div>`
}
function matrix(){
 const offers=plans.map((_,n)=>{
   if(+d.plan===n)return d
   const edit=d.choices?.[n]
   return {units:d.units,want:edit?.want||preset(n),rates:['',edit?.rate??'']}
 })
 const moneyRow=offers.map(o=>price(o,1))
 return `<table><thead><tr><th scope="col">${t('Coverage|Couverture')}</th>${plans.map((p,n)=>`<th scope="col" class="${n===+d.plan?'chosen':''}">${t(p)}</th>`).join('')}</tr></thead>
 <tbody>${benefits.map((b,k)=>`<tr><th scope="row">${t(b)}</th>${offers.map((o,n)=>`<td class="${n===+d.plan?'chosen':''}"><span>${t(plans[n])}</span>${+o.want[k][0]===1?'<b class="scope-check" aria-hidden="true">✓</b> ':''}${t(status[o.want[k][0]])}</td>`).join('')}</tr>`).join('')}
 <tr><th scope="row">${t('Known annual subtotal|Sous-total annuel connu')}</th>${moneyRow.map((p,n)=>`<td class="${n===+d.plan?'chosen':''}"><span>${t(plans[n])}</span>${p.known?money(p.total):'—'}<br>${p.open} ${t('to check|à vérifier')}</td>`).join('')}</tr></tbody></table>`
}
function contract(){
 const side=(key,j,name)=>`<div class="fee-side">${select(key+'.'+j+'.0',name,status)}<div ${at(key)[j][0]<2?'hidden':''}>${fee(key+'.'+j+'.1','Annual CAD|CAD par an')}</div></div>`
 return `<div class="scope-choices">${plans.map((p,j)=>btn('plan'+j,`<span>0${j+1} <b>✓</b></span><strong>${t(p)}</strong><small>${t(['Scheduled visits and service records|Visites prévues et registres','Adds regular calls, repair labour and selected parts|Avec appels réguliers, main-d’œuvre et certaines pièces','Adds after-hours premiums, monitoring and capital reviews|Avec primes hors heures, surveillance et bilan annuel'][j])}</small>`,'',`aria-pressed="${j===+d.plan}"`)).join('')}</div>
 <p class="d-hint">${t('Tailor each proposed scope and enter your own prices. Your edits stay with each option in this tab.|Adaptez les formules proposées et inscrivez vos propres prix. Cet onglet conserve vos modifications pour chaque formule.')}</p>
 <details class="all-scopes" ${d.matrix?'open':''}><summary>${t('Compare all three scopes|Comparer les trois formules')}</summary><div data-matrix></div></details>
 <div class="d-split"><div class="d-edit">${tag(1,'Set the base fee|Fixer le tarif de base')}

 ${portfolio()}<div class="d-fields">${fee('rates.0','Current · CAD / car / month|Actuel · CAD / appareil / mois')}${fee('rates.1','Requested · CAD / car / month|Demandé · CAD / appareil / mois')}</div>
 ${tag(2,'Match the coverage|Comparer la couverture')}<p>${t('For extras and allowances, enter one annual amount across all cars.|Pour chaque supplément ou provision, indiquez le total annuel pour tous les appareils.')}</p>
 ${benefits.map((b,j)=>`<fieldset class="match"><legend>${t(b)}</legend>${side('now',j,current)}${side('want',j,request)}</fieldset>`).join('')}
 </div><div class="ledger" data-live aria-live="polite" aria-atomic="false"></div></div>`
}
function coverageResult(){
 const selected=el('.scope-choices [aria-pressed=true]')
 selected.dataset.standard??=selected.querySelector('small').textContent
 const initial=preset(+d.plan)
 const changed=benefits.filter((_,k)=>+d.want[k][0]!==initial[k][0])
 selected.querySelector('strong').textContent=t(plans[d.plan])+(changed.length?t(' · customized| · adaptée'):'')
 selected.querySelector('small').textContent=changed.length?t('Edited coverage · |Couverture modifiée · ')+changed.length+t(' changes| changements'):selected.dataset.standard
 const prices=[0,1].map(j=>price(d,j)),max=Math.max(...prices.map(p=>p.total))
 const [a,b]=prices,diff=b.total-a.total
 const added=benefits.filter((_,j)=>+d.want[j][0]===1&&+d.now[j][0]!==1).map(t)
 return `<h3 class="ledger-label">${t(d.example?'Illustrative example · CAD|Exemple indicatif · CAD':'Known annual subtotal · CAD|Sous-total annuel connu · CAD')}</h3>
 ${prices.map((p,j)=>`<div class="bill"><div><h4>${t(j?'Requested coverage|Couverture demandée':'Current contract|Contrat en cours')}</h4><strong>${p.known?money(p.total):'—'}</strong></div>${band(p.total,max)}
 <small>${t('Base|Base')} ${d.rates[j]===''?'—':money(p.base)} · ${t('Extras|Suppléments')} ${money(p.extra)}<br>${t('Allowances excluded|Provisions exclues')} ${money(p.allow)} · ${t('To check|À vérifier')} ${p.open}</small></div>`).join('')}
 <h4>${t('Comparison summary|Bilan de la comparaison')}</h4>
 <div class="ledger-value">${a.open+b.open?`${a.open+b.open} ${t('to verify|à vérifier')}`:(diff>0?'+':'')+money(diff)+t(' / year difference| d’écart par an')}</div>
 <p>${t('Before tax. Missing amounts stay open.|Avant taxes. Les montants manquants restent à vérifier.')}</p>
 <h5>${t('Requested additions|Ajouts demandés au contrat')}</h5>
 <p>${added.length?added.length+t(added.length===1?' item| élément':' items| éléments')+' · '+esc(added.join(' · ')):t('No additional coverage requested.|Aucun ajout demandé.')}</p>
 ${a.open+b.open?btn('unresolved','Review next open item|Voir le prochain point à vérifier'):''}
 ${btn('switch','Plan a switch|Planifier la transition','button gold')}
 ${+d.rates[1]>=1&&+d.rates[1]<=100000?btn('estimate','Use requested costs in estimator|Estimer avec ces coûts'):''}
 <a class="under" href="#decision-actions">${t('Prepare a quote request|Demander un prix')}</a>`
}
function handover(){
 return `<div class="d-split"><div class="d-edit">${tag(1,'Review your agreement|Vérifier le contrat')}
 ${portfolio()}<div class="actions">${load(compare)?btn('import','Use saved comparison|Joindre la comparaison'):''}
 ${d.compare?btn('detach','Remove comparison|Retirer la comparaison'):''}${go(compare,'Compare coverage|Comparer la couverture')}</div>
 <p>${t('Use contract dates you have verified. Leave the notice deadline blank if unsure.|Inscrivez les dates vérifiées au contrat. Laissez le préavis vide en cas de doute.')}</p>
 <div class="d-fields">${dates.map((s,j)=>field('dates.'+j,s,'date')).join('')}${field('owner','Approval role|Responsable de l’approbation','text')}
 ${field('history','Open work or recurring issues|Travaux ou pannes récurrentes','text')}${field('calls','Who handles calls until handover?|Qui prend les appels avant le transfert?','text')}</div>
 ${tag(2,'Gather the records|Rassembler les documents')}<p>${t('Use roles and references only. Keep keys, codes and personal details off this list.|Indiquez les fonctions et références seulement. Omettez les clés, codes et données personnelles.')}</p>
 ${transfer.map((s,j)=>`<label class="tick"><input type="checkbox" data-bind="ready.${j}" ${d.ready[j]?'checked':''}>${t(s)}</label>`).join('')}</div><div class="ledger" data-live aria-live="polite" aria-atomic="false"></div></div>`
}
function progress(){
 const count=d.ready.filter(Boolean).length
 return `<h3 class="ledger-label">${t('Handover documents|Documents de transfert')}</h3><div class="ledger-value">${count} / ${transfer.length}</div>${band(count,transfer.length)}
 <h4>${t('Key contract dates|Dates clés du contrat')}</h4>
 ${dates.map((s,j)=>`<div class="handover-date">${t(s)} <strong>${esc(d.dates[j]||check)}</strong></div>`).join('')}
 ${d.dates[0]&&d.dates[1]>d.dates[0]?`<p>${t('Notice falls after renewal. Check both dates.|Le préavis suit le renouvellement. Vérifiez les dates.')}</p>`:''}
 <p>${d.compare?t(plans[d.compare.plan])+' · '+t('Comparison attached|Comparaison jointe'):t('No coverage comparison attached|Aucune comparaison jointe')}</p>
 <a class="button gold" href="#decision-actions">${t('Review next steps|Prochaines étapes')}</a>`
}
function finishes(){
 const {presets,finishes}=JSON.parse(editor.dataset.finishes),s=draft()
 const names=finishes.map(([k,values],n)=>values[s['cab-'+k]||presets[s.finish]?.[n]]).filter(Boolean)
 if(names.length&&s['cab-level'])names.push(s['cab-level']+' %')
 return names
}
function slider(key,title,max,step){
 const value=at(key)
 return `<input class="decision-range" type="range" min="0" max="${Math.max(max,value)}" aria-label="${t(title)}" step="${step}" value="${value}" data-slider="${key}">`
}
function lifecycle(){
 const k=+d.focus,c=d.cars[k],key='cars.'+k+'.',j=+c.pick
 const number=(suffix,...args)=>num(key+suffix,...args)
 return `<div class="car-set">${d.cars.map((a,n)=>btn('focus'+n,esc(label(a,n)).replaceAll('|','&#124;'),'',`aria-pressed="${k===n}"`)).join('')}
 ${d.cars.length<24?btn('add','+ Add car|+ Ajouter un appareil'):''}${d.cars.length>1?btn('remove','Remove selected|Retirer la sélection'):''}</div>
 <div class="d-split life-grid"><div class="d-edit">
 ${tag(1,'Equipment history|Historique de l’appareil')}
 <div class="d-fields">${field(key+'name','Car ID|Identifiant','text')}${select(key+'support','Parts support|Pièces de rechange',support)}
 ${number('age','Age in years|Âge en années',0,150)}${number('days','Outage days last year|Jours d’arrêt l’an dernier',0,366)}
 ${number('annual','Annual repairs · CAD|Réparations par an · CAD')}${num('increase','Annual increase · all cars (%)|Hausse annuelle · parc (%)',0,30,.1)}</div>
 ${slider(key+'annual','Annual repair spending · CAD|Réparations annuelles · CAD',80000,500)}
 ${tag(2,'Choose the work to include|Choisir les travaux')}
 <p>${t('Select a path to edit the project cost, future repairs and downtime. Replace the sample figures with your quotes.|Sélectionnez une option pour modifier le coût, les réparations et les arrêts. Remplacez les exemples par vos devis.')}</p>
 <div class="path-list">${paths.map((p,n)=>btn('pick'+n,`<span>${t(p)}</span><strong data-total="${n}"></strong>`,'',`aria-pressed="${j===n}"`)).join('')}</div>
 <div class="d-fields">${j===1?select(key+'part','Component|Composant',parts):''}
 ${number('options.'+j+'.0',j?'Project · CAD|Projet · CAD':'Immediate repair · CAD|Réparation initiale · CAD')}
 ${j?number('options.'+j+'.1','Repairs after work · CAD / yr|Réparations après travaux · CAD / an'):''}
 ${number('options.'+j+'.2','Planned outage · weeks|Arrêt prévu · semaines',0,52)}
 ${j?number('start','Project year|Année du projet',1,5)+number('week','Start week|Semaine de début',1,52):''}
 ${number('finish','Cab finishes · CAD|Finitions cabine · CAD')}</div>
 <div class="cab-choices">${c.cab?`<p>${esc(c.cab.map(t).join(' · '))}</p>${btn('drop-cab','Remove finishes|Retirer les finitions')}`:''}
 ${finishes().length?btn('cab','Use saved cab design|Reprendre ma cabine'):''}
 ${go('interiors','Design a cab in 3D|Concevoir une cabine en 3D')}</div>
 <p>${t('Repairs begin in week 1 of year 1. Other paths use the same scheduled start. Keep cab finishes separate from project prices.|Réparations dès la première semaine de l’an 1. Les autres options partagent une date de début. Séparez les finitions du prix des travaux.')}</p>
 </div><div class="ledger" data-live aria-live="polite" aria-atomic="false"></div></div>
 <div class="fleet">${tag(3,'Sequence the outages|Planifier les arrêts')}
 <div class="fleet-info">${num('min','Minimum cars in service|Minimum en service',0,d.cars.length)}<p data-conflict role="status"></p></div>
 <div data-phases></div>${btn('capital','Plan reserves for selected work|Planifier les réserves pour ces travaux','under')}</div>`
}
const curve=(m,peak)=>'M 0 175 '+m.cumulative.map((a,j)=>'L '+(j+1)*100+' '+(175-155*a/peak)).join(' ')
function chart(){
 const k=+d.focus,c=d.cars[k],j=+c.pick,y=+d.point,models=paths.map((_,n)=>model(c,n,d.increase)),m=models[j]
 const peak=Math.max(1,...models.map(a=>a.total))
 const delta=m.cumulative[y]-models[0].cumulative[y]
 const cross=m.cumulative.findIndex((v,n)=>n>=c.start-1&&v<=models[0].cumulative[n]&&m.cumulative.slice(n).every((w,h)=>w<=models[0].cumulative[n+h]))
 models.forEach((a,n)=>el('[data-total="'+n+'"]').textContent=money(a.total))
 const f=fleet(d)
 el('[data-conflict]').textContent=f.schedule
 el('[data-conflict]').classList.toggle('warn',f.conflict>=0||f.late)
 el('[data-phases]').innerHTML=`<div class="phase-row"><strong>${t('Selected work|Travaux choisis')}</strong><div>${five(n=>`<span>${year(n)}</span>`).join('')}</div></div>
 ${d.cars.map((a,n)=>`<div class="phase-row"><div>${btn('focus'+n,esc(label(a,n)).replaceAll('|','&#124;'))}<small>${t(paths[a.pick])} · ${f.selected[n].weeks} ${t('weeks|sem.')}</small></div><div class="timeline"><b data-width="${Math.min(260-f.selected[n].first,f.selected[n].weeks)*100/260}" data-left="${f.selected[n].first*100/260}"></b></div></div>`).join('')}
 <div class="phase-row grand"><strong>${money(f.total)}</strong><div>${f.yearly.map(v=>`<span>${money(v)}</span>`).join('')}</div></div>`
 return `<h3 class="ledger-label">${t('Cumulative costs · CAD|Coûts cumulés · CAD')}</h3>
 <div class="ledger-value">${money(m.cumulative[y])}</div><p>${esc(label(c,k))} · ${t(paths[j])} · ${year(y)}</p>
 <h4>${t('Five-year cost trends|Évolution des coûts sur cinq ans')}</h4>
 <svg viewBox="-6 0 520 190" aria-hidden="true" class="curves">
 ${[20,72,124,175].map(h=>`<path d="M0 ${h}H500" stroke="#ffffff32"/>`).join('')}
 ${[0,1,2,3].filter(n=>n!==j).concat(j).map(n=>`<path class="${n===j?'picked':n===0?'repair':''}" d="${curve(models[n],peak)}"/>`).join('')}
 <path stroke="#e2c293" stroke-dasharray="4 6" d="M${100*(y+1)} 12V175"/><circle cx="${100*(y+1)}" cy="${175-155*m.cumulative[y]/peak}" r="7" fill="#e2c293"/></svg>
 <div class="years">${five(n=>btn('year'+n,year(n),'',`aria-pressed="${n===y}"`)).join('')}</div>
 <div class="legend-key"><span>${t('Selected|Choix')}</span>${j?`<span>${t('Repairs|Réparations')}</span>`:''}<span>${t('Other options|Autres options')}</span></div>
 <h5>${t('Repair cost comparison|Comparaison avec les réparations')}</h5>
 <p>${j?(delta>0?'+':'')+money(delta)+t(' vs. repairs| par rapport aux réparations')+'<br>'+(cross<0?t('No sustained break-even in five years.|Coûts supérieurs à la fin des cinq ans.'):t('At or below repairs from |Coût égal ou inférieur dès ')+year(cross)):t('Baseline includes the immediate repair and annual repair spend.|La référence comprend les réparations initiales et annuelles.')}</p>
 <h4>${t('Equipment condition and support|État et entretien de l’appareil')}</h4>
 <p>${c.age} ${t('years|ans')} · ${c.days} ${t('days offline last year|jours d’arrêt l’an dernier')}</p>
 <h5>${t('What to check next|Points à vérifier')}</h5>
 <p>${t(+c.support>=2?'Parts sourcing and controller access|Disponibilité des pièces et accès à la commande':+c.days>0?'Outage records and recurring faults|Historique des arrêts et pannes récurrentes':'Service history and support terms|Historique et conditions de soutien')}.</p>
 <a class="under" href="#decision-actions">${t('Use this plan|Utiliser ce plan')}</a>`
}


function valid(show=false){
 const bad=els('[data-bind]').find(x=>!x.closest('[hidden]')&&!x.validity.valid)
 const msg=el('[data-problem]')
 msg.hidden=!bad
 if(bad){
   msg.textContent=t('Check the highlighted fields before continuing.|Vérifiez les champs signalés avant de continuer.')
   if(show)bad.reportValidity()
 }
 return !bad
}
function update(){
 const ok=valid()
 if(id===compare)el('[data-matrix]').innerHTML=ok?matrix():'—'
 el('[data-live]').innerHTML=!ok?`<p>${el('[data-problem]').textContent}</p>`:id===life?chart():id===compare?coverageResult():progress()
 if(id===life){
   const v=el('[data-act="focus'+d.focus+'"]')
   v.textContent=label(d.cars[d.focus],+d.focus)
   el('.fleet').hidden=!ok
 }
 if(ok)keep(id,d)
 for(const b of els('[data-width]')){
   b.style.width=b.dataset.width+'%'
   if(b.dataset.left)b.style.left=b.dataset.left+'%'
 }
 const mobile=el('[data-mobile]')
 mobile.textContent=!ok?check:el('[data-live] .ledger-value')?.textContent||check
 if(ok&&id===compare){
   const p=price(d,1)
   if(p.known)mobile.textContent=d.rates[1]===''?t('Extras |Suppl. ')+money(p.extra)+t(' · Rate missing| · Tarif manquant'):request+' · '+money(p.total)+(p.open?' · '+p.open+' '+t('open|à vérifier'):'')
 }
}
function render(focus){
 if(id===compare)el('[data-example]').textContent=t(d.example?'Return to my comparison|Revenir à ma comparaison':'Try a four-car example|Exemple de quatre appareils')
 editor.innerHTML=`<a class="decision-jump" href="#totals">${t('Summary|Bilan')} <strong data-mobile></strong></a>`+(id===compare?contract():id===transition?handover():lifecycle())
 el('[data-live]').id='totals'
 el('[data-live]').tabIndex=0
 update()
 if(focus)el('[data-act="'+focus+'"]')?.focus({preventScroll:true})
}
el('.decision-finish').id='decision-actions'
editor.addEventListener('toggle',e=>{if(e.target.classList.contains('all-scopes')&&e.target.isConnected){d.matrix=e.target.open;if(valid())keep(id,d)}},true)
editor.addEventListener('keydown',e=>{
 const yearButton=e.target.closest('.years button')
 if(yearButton&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   e.preventDefault()
   d.point=e.key==='Home'?0:e.key==='End'?4:Math.max(0,Math.min(4,+d.point+(e.key==='ArrowLeft'?-1:1)))
   update();el('[data-act="year'+d.point+'"]').focus({preventScroll:true})
 }
})
editor.addEventListener('input',e=>{
 if(e.target.dataset.slider){
   const x=el('[data-bind="'+e.target.dataset.slider+'"]')
   x.value=e.target.value;x.dispatchEvent(new Event('input',{bubbles:true}))
   return
 }
 const x=e.target,key=x.dataset.bind
 if(!key)return
 const slider=el('[data-slider="'+key+'"]')
 if(slider&&x.validity.valid){slider.max=Math.max(80000,+x.value);slider.value=x.value}
 const keys=key.split('.'),prop=keys.pop(),obj=keys.reduce((a,k)=>a[k],d)
 obj[prop]=x.type==='checkbox'?x.checked:x.value
 if(/^(now|want)\.\d+\.0$/.test(key))x.closest('.fee-side').lastElementChild.hidden=+x.value<2
 if(key==='units'&&(d.portfolio||d.compare)){
   delete d.portfolio;delete d.compare;el('.portfolio-tools small')?.remove();el('[data-act=detach]')?.remove()
 }
 update()
})
editor.addEventListener('click',e=>{
 const button=e.target.closest('[data-act]')
 if(!button){
   const svg=e.target.closest('.curves')
   if(svg&&valid()){
     const rect=svg.getBoundingClientRect()
     d.point=Math.min(4,Math.max(0,Math.round((e.clientX-rect.left)*5/rect.width)-1))
     update()
   }
   return
 }
 const a=button.dataset.act,n=Number(a.match(/\d+/)?.[0])
 if(!valid(true))return
 if(a.startsWith('plan')){
   if(+d.plan!==n){
     d.choices??={}
     d.choices[d.plan]={want:d.want,rate:d.rates[1]}
     d.plan=n;d.want=d.choices[n]?.want||preset(n);d.rates[1]=d.choices[n]?.rate??''
   }
 }else if(a==='unresolved'){
   const pending=els('[data-bind]').filter(x=>!x.closest('[hidden]')&&(x.value===''||x.tagName==='SELECT'&&x.value==='0'))
   const target=pending.find(x=>x.getBoundingClientRect().top>innerHeight/2)||pending[0]
   target?.scrollIntoView({block:'center'});target?.focus({preventScroll:true})
   return
 }else if(a==='portfolio'){
   if(d.example)d=load('before-sample')||coverage()
   d.portfolio=load(sites);delete d.compare
   d.units=sum(d.portfolio.sites.map(x=>x.units))
 }else if(a==='import'){
   d.compare=load(compare);d.units=d.compare.units;d.portfolio=d.compare.portfolio
 }else if(a==='detach')delete d.compare
 else if(a==='switch'){
   keep(transition,{...(load(transition)||takeOver()),compare:d,units:d.units,portfolio:d.portfolio})
   return location.assign(path(transition))
 }else if(a==='cab')d.cars[d.focus].cab=finishes()
 else if(a==='drop-cab')delete d.cars[d.focus].cab
 else if(a==='capital'){
   keep('capital-plan',{units:d.cars.length,sequence:d,increase:d.increase,reserve:0,buffer:0})
   return location.assign(path('capital-plan'))
 }else if(a==='estimate'){
   const p=price(d,1)
   keep('maintenance-cost',{units:d.units,rate:d.rates[1],parts:0,calls:0,travel:0,other:p.extra,term:1,increase:0,portfolio:d.portfolio,comparison:d})
   return location.assign(path('maintenance-cost'))
 }else if(a==='add'){
   const c=newCar()
   c.start=Math.min(5,d.cars.length+1)
   d.cars.push(c);d.focus=d.cars.length-1
 }else if(a==='remove'){
   d.cars.splice(d.focus,1);d.focus=Math.max(0,d.focus-1);d.min=Math.min(d.min,d.cars.length)
 }else if(a.startsWith('focus'))d.focus=n
 else if(a.startsWith('pick'))d.cars[d.focus].pick=n
 else if(a.startsWith('year')){
   d.point=n;update();el('[data-act="'+a+'"]').focus({preventScroll:true});return
 }
 render(a)
 if(a==='add'||a==='remove'||button.closest('[data-phases]'))el('.car-set').scrollIntoView({block:'nearest'})
})
el('[data-fresh]').onclick=()=>{if(id===compare)keep('before-sample',null);d=init();render()}
if(el('[data-example]'))el('[data-example]').onclick=()=>{
 if(d.example){d=load('before-sample')||coverage();keep('before-sample',null)}
 else{if(!valid(true))return;keep('before-sample',d);d=sample()}
 render()
}
el('[data-proposal]').onclick=()=>{
 if(!valid(true))return
 let service='maintenance',fields={units:d.units}
 if(id===life){
   const picks=d.cars.map(c=>+c.pick)
   service=picks.every(n=>n===0)?'quoted-repairs':picks.every(n=>n===3)?'elevator-replacement':'modernization'
   fields={units:d.cars.length}
   if(service==='modernization')fields.modernization=picks.every(n=>n===2)?'2':picks.every(n=>n===1)&&d.cars.every(c=>c.part===d.cars[0].part)?['0','1','','3'][d.cars[0].part]:''
   if(service==='elevator-replacement')fields[service]=picks.length>1?'2':'1'
 }else{
   const list=d.portfolio?.sites
   fields.maintenance=list?.length>1?'1':id===transition?'2':'3'
   if(list?.length>1)fields.buildings=list.length
   if(list)Object.assign(fields,{city:list[0].city,province:list[0].province,'maintenance-equipment':list[0].make})
   if(id===transition||list)fields['maintenance-date']=d.dates?.[0]||list?.[0].date||''
 }
 keep('attach.'+service,{id,data:d,fields})
 store({...draft(),service,...fields});write('review','')
 location.assign(path('request'))
}
el('[data-sheet]').onclick=()=>{
 if(!valid(true))return
 window.elevatedFile(id,'csv',[[t(titles[id]),t('Value|Valeur')],...rows(id,d)])
}
el('[data-paper]').onclick=()=>{
 if(!valid(true))return
 const paper=document.createElement('section')
 paper.className='print-brief'
 paper.innerHTML=`<div class="paper-brand"><span>${new Date().toLocaleDateString(lang)}</span></div><h1>${t(titles[id])}</h1>
 <table>${rows(id,d).map(([k,v])=>`<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table><div class="paper-footer">Elevated.ca · ${t('Planning only. Pricing and availability require written confirmation.|Planification seulement. Prix et disponibilité à confirmer par écrit.')}</div>`
 const logo=$('header .id-1 .ev-logo').cloneNode(true)
 logo.setAttribute('class','ev-logo');paper.firstElementChild.prepend(logo)
 $('.print-brief')?.remove()
 document.body.append(paper)
 addEventListener('afterprint',()=>paper.remove(),{once:true});window.print()
}
render()
addEventListener('pageshow',e=>{if(e.persisted){d=load(id)||init();render()}})
})()

