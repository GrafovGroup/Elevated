// Shared scope values travel from the region page to the editable request.
const fields=[
 ['equipmentType','Equipment to review|Appareil à évaluer',[
  ['passenger','Passenger elevators|Ascenseurs de passagers'],['freight','Freight or industrial lifts|Monte-charges ou appareils industriels'],['access','Accessibility lifts|Plateformes élévatrices'],['escalator','Escalators or moving walks|Escaliers ou trottoirs roulants'],['mixed','Mixed equipment|Parc mixte'],['residential','Home elevators|Ascenseurs résidentiels']]],
 ['serviceWindow','Requested service hours|Heures de service demandées',[
  ['day','Weekdays|En semaine'],['after','Evenings and weekends|Soirs et fins de semaine'],['all','Around the clock|Jour et nuit'],['custom','Site-specific windows|Selon les accès du site']]],
 ['relationship','Service situation|Situation de service',[
  ['new','New agreement|Nouveau contrat'],['transfer','Switch provider|Changer de fournisseur'],['existing','Existing customer|Client actuel'],['project','Upgrade project|Projet de modernisation']]]
]
export const coverageFields=(t,local=false)=>`<details class="coverage-fields"><summary>${t('Equipment & service hours|Équipement et heures de service')}</summary>
<div>${fields.map(([key,title,options])=>`<label>${t(title)}<select ${local?'data-local-field':'name'}="${key}"><option value="">${t('To confirm|À confirmer')}</option>${options.map(([k,n])=>`<option value="${k}">${t(n)}</option>`).join('')}</select></label>`).join('')}</div>
<p>${t('For an active outage, use the service contact in your agreement. This planner cannot dispatch a technician.|Pour une panne en cours, utilisez les coordonnées de service de votre contrat. Cet outil ne déclenche aucune intervention.')}</p>
</details>`
export function localPlanning(code,t,url,i){
 return `<div class="local-plans"><div><h2>${t('Service review|Vérification du service')} · ${code}</h2>
 <p>${t('Availability is unconfirmed. Ask for the equipment list, staffed hours, travel charges and escalation contact for your address in writing.|Disponibilité à confirmer. Demandez par écrit les appareils couverts, les heures de service, les déplacements et le contact en cas de problème à votre adresse.')}</p></div>
 <div>${[['maintenance','Elevator maintenance services|Services d’entretien d’ascenseurs'],['compare-contracts','Compare maintenance coverage|Comparer les contrats'],['switch','Plan a contract change|Préparer la transition'],['modernization','Elevator modernization options|Options de modernisation'],['repair-or-modernize','Compare repair and modernization|Comparer réparation et modernisation']].map(([id,title])=>`<a class="under" data-local-plan href="${url(id)}">${t(title)} ${i('ne')}</a>`).join('')}</div></div>`
}
