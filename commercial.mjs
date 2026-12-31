import {icon as i} from './icons.mjs'
import {planningLinks} from './connections.mjs'
import {regions} from './markets.mjs'
import {cityOptions} from './locations.mjs'
function shafts(){
 const shaft=(x,y,car,offset)=>`<g transform="translate(${x} ${y})"><path fill="url(#glass)" d="M0 12 23 0 46 12V207L23 220 0 207Z"/><path d="M0 12 23 24 46 12M23 24V220M8 8V206M38 8V206M23 0V207M11 7V207M35 7V207"/>
 ${Array.from({length:9},(_,n)=>`<path opacity=".5" transform="translate(0 ${n*23})" d="M0 12 23 24 46 12"/>`).join('')}
 <g transform="translate(0 ${car})"><g class="wire-cab" style="--direction:${offset}"><path stroke="#ffe7bf" fill="url(#carLight)" d="M1 12 23 1 45 12V47L23 59 1 47Z"/><path stroke="#ffe9c2" d="M1 12 23 24 45 12M23 24V59M4 49V19L20 27V56M12 23V52M26 56V27L42 19V49M34 23V52"/></g></g></g>`
 return `<svg viewBox="0 0 205 198" class="wire-art" aria-hidden="true" stroke="#e7bf84" stroke-width=".62" fill="none"><defs>
 <linearGradient id="glass"><stop stop-color="#5b472e" stop-opacity=".4"/><stop offset="1" stop-color="#21201d"/></linearGradient>
 <linearGradient id="carLight"><stop stop-color="#8b642f"/><stop offset=".51" stop-color="#ac7e43"/><stop offset="1" stop-color="#efc77d"/></linearGradient></defs>
 <g opacity=".35"><path d="m0 80 206-108M0 115 205 7M0 152 205 44M0 189 205 81M0 226 205 118M-20 66 230 196M0 39 230 159M0 2 230 122M0 -35 230 85M190 -30V220M35 -30V220" stroke-dasharray="3 3"/></g>
 ${shaft(124,-21,96,1)}${shaft(71,7,35,-1)}${shaft(18,35,93,1)}</svg>`
}

import {additions,decisionPage} from './decisions.mjs'
export const tools={
 'maintenance-cost':['Maintenance calculator|Calcul d’entretien','Commercial elevator maintenance cost calculator|Calculateur de coûts d’entretien des ascenseurs commerciaux','Estimate monthly and annual service costs for one elevator or a portfolio. Compare contract terms, parts allowances and callouts in Canadian dollars.|Estimez le coût mensuel et annuel du service pour un ascenseur ou un parc. Comparez la durée du contrat, les pièces et les interventions en dollars canadiens.','diagnostics','wrench'],
 'capital-plan':['Capital planner|Plan d’investissement','Elevator modernization cost and capital planner|Calculateur de budget pour la modernisation des ascenseurs','Plan five years of elevator upgrades. Set a per-car budget, schedule work in phases and compare annual spending with your reserves.|Planifiez cinq ans de travaux. Fixez le budget par appareil, répartissez les travaux et comparez les dépenses annuelles à votre réserve.','machine','modern'],
 'national-contracts':['National contracts|Contrats nationaux','National elevator maintenance contracts|Contrats nationaux d’entretien d’ascenseurs','Build one maintenance request for multiple Canadian properties. Group units by building, brand, controller and renewal date.|Préparez une demande d’entretien pour plusieurs immeubles au Canada. Regroupez les appareils par immeuble, marque, commande et renouvellement.','crew','case'],
 'design-resources':['Architect resources|Ressources de conception','Elevator resources for architects and consultants|Ressources pour architectes et consultants en ascenseurs','Prepare an elevator schedule, coordinate drawings and assemble a tender brief for your commercial building.|Préparez un tableau des ascenseurs, coordonnez les plans et rédigez un devis pour votre immeuble commercial.','planning','plan'],
 'case-studies':['Case studies|Études de cas','Canadian elevator project case studies|Études de cas sur les ascenseurs au Canada','Explore public Canadian projects in portfolio maintenance, office tower modernization and accessible transit. Apply the lessons to your next project.|Découvrez des projets canadiens d’entretien de parcs, de modernisation de bureaux et de transport accessible. Préparez vos prochains travaux.','bank','lift'],
 ...additions
}
export const ids=Object.keys(tools)
export function commercial({t,url,over,ask,photo,relatedLinks}){
 const link=(key,name=null,cls='under')=>`<a href="${url(key)}" class="${cls}">${t(name||tools[key][0])} ${i('ne')}</a>`
 const toolLinks=(keys,icons=false)=>keys.map(id=>`<a href="${url(id)}">${icons?i(tools[id][4]):''}${t(tools[id][0])}</a>`).join('')
 const monitoringLink=icons=>`<a href="${url('monitoring')}#report">${icons?i('tool'):''}${t('Monitoring report|Rapport de suivi')}</a>`
 const toolsMenu=toolLinks(ids,true)+monitoringLink(true)
 const planning=['compare-contracts','maintenance-cost','switch','national-contracts','repair-or-modernize','capital-plan','property-managers','design-resources']
 const planningLinksMenu=toolLinks(planning)
 const industryLinksMenu=toolLinks(ids.filter(id=>!planning.includes(id)))+monitoringLink(false)
 const shortcuts=`<section class="plan-entry" id="planning">
 <div>${over(t('Commercial planning|Planification commerciale'))}<h2>${t('Plan your next move.|Planifiez la suite.')}</h2></div>
 ${[['compare-contracts','maintenance-cost','national-contracts','Maintenance contracts|Contrats d’entretien','Compare coverage & costs|Comparer les contrats et les coûts','Plan a national contract|Planifier un contrat national'],['repair-or-modernize','capital-plan','modernization','Modernization|Modernisation','Repair or modernize?|Réparer ou moderniser?','Explore upgrades|Voir les travaux']].map(([key,service,more,label,cta,secondary])=>`<div><a class="plan-lead" href="${url(key)}"><span>${t(label)}</span><strong>${t(cta)} ${i('ne')}</strong></a>${link(service)}${link(more,secondary)}</div>`).join('')}
 </section>`
 const relatedTools={
  'maintenance-cost':'Tools for planning maintenance|Outils pour planifier l’entretien',
  'capital-plan':'Upgrades to include in your budget|Travaux à prévoir au budget',
  'national-contracts':'Tools for managing multiple buildings|Outils de gestion multi-immeubles',
  'design-resources':'Tools for developing a project brief|Outils pour préparer le cahier des charges',
  'case-studies':'Apply these lessons to your building|Appliquer ces exemples à votre immeuble',
  'compare-contracts':'What to check in a service offer|Points à vérifier dans une offre',
  'repair-or-modernize':'Plan your next elevator upgrade|Préparer la mise à niveau de votre ascenseur',
  switch:'Tools for a service transition|Outils pour changer de fournisseur',
  'property-managers':'Planning tools for property managers|Outils pour gestionnaires immobiliers',
  'technical-library':'From drawings to project costs|Des plans au budget des travaux',
  learning:'Lift options and design references|Appareils et ressources de conception'
 }
 const cross=id=>`<section class="planning-index"><h2>${t(relatedTools[id])}</h2><div>${relatedLinks(planningLinks[id])}</div></section>`
 const crumb=`<a class="work-back" href="${url()}#planning">${i('prev')}${t('Commercial planning|Planification commerciale')}</a>`
 const lead=(id,headline,anchor,action,service)=>`<section class="detail work-head"><div class="story">${crumb}<h1>${t(headline)}</h1><p>${t(tools[id][2])}</p><div class="actions"><a class="button gold" href="#${anchor}">${t(action)} ${i('down')}</a>${service?ask(service,t('Get a quote|Obtenir un prix'),'under'):''}</div></div><div class="visual">${photo(id)}</div></section>`
 const choice=(key,label,values)=>`<label>${t(label)}<select data-key="${key}">${values.map(([id,v])=>`<option value="${id}">${t(v)}</option>`).join('')}</select></label>`
 const number=(key,label,value,min,max,step=1)=>`<label>${t(label)}<input type="number" data-key="${key}" min="${min}" max="${max}" step="${step}" required inputmode="${step===1?'numeric':'decimal'}" value="${value}"></label>`
 const qty=(key,label,value,min,max,sliderMax=max)=>`<div class="dial">
 <div><label for="n-${key}">${t(label)}</label><div class="stepper"><button type="button" data-inc="-1" aria-label="${t('Decrease|Réduire')} · ${t(label)}">−</button><input id="n-${key}" type="number" data-key="${key}" inputmode="numeric" min="${min}" max="${max}" value="${value}" required><button type="button" data-inc="1" aria-label="${t('Increase|Augmenter')} · ${t(label)}">+</button></div></div>
 <input type="range" min="${min}" max="${sliderMax}" value="${value}" data-range="${key}" step="${key==='reserve'?5000:1}" aria-label="${t(label)} · ${t('Slider|Curseur')}"></div>`
 const group=(key,label,values)=>`<fieldset class="sw-select"><legend>${t(label)}</legend><div>${values.map(([id,name],j)=>`<label><input type="radio" name="${key}" data-key="${key}" value="${id}" ${j===(key==='term'?1:0)?'checked':''}><span>${t(name)}</span></label>`).join('')}</div></fieldset>`
 const attach=(label,tone='ink')=>`<button type="button" class="button ${tone}" data-attach>${t(label)} ${i('ne')}</button>`
 const exportBtn=(name='Download CSV|Télécharger le CSV')=>`<button type="button" class="under" data-export>${t(name)} ${i('down')}</button>`
 const printBtn=`<button type="button" data-print class="under">${t('Print / PDF|Imprimer / PDF')}</button>`
 const reset=`<button type="button" class="plan-reset" data-reset>${i('modern')}${t('Reset|Réinitialiser')}</button>`
 const alert=`<p class="work-error" role="alert" hidden data-error></p>`
 const explanation=`<p class="work-local">${t('Your entries stay in this tab until you send your request. Review or remove the attached plan first.|Vos données restent dans cet onglet jusqu’à l’envoi. Vérifiez ou retirez le plan joint avant d’envoyer la demande.')} <a href="${url('privacy')}">${t('How we use your information|Utilisation de vos renseignements')}</a></p>`
 function calc(cap){
 const id=cap?'capital-plan':'maintenance-cost',service=cap?'modernization':'maintenance'
 const cost=cap?'Budget per car · CAD|Budget par appareil · CAD':'Monthly rate per car · CAD|Tarif mensuel par ascenseur · CAD'
 return `<section class="budget" data-work="${id}">
 <div class="budget-head"><div>${crumb}<h1>${t(cap?'Elevator modernization budget|Budget de modernisation des ascenseurs':'Elevator maintenance estimate|Coût d’entretien des ascenseurs')}</h1></div><div class="tool-switch">${ids.slice(0,2).map((k,j)=>{
   const name=t(j?'Modernization|Modernisation':'Maintenance|Entretien')
   return k===id?`<span aria-current="page">${name}</span>`:`<a href="${url(k)}">${name}</a>`
 }).join('')}</div></div>
 <div class="budget-panels js">
 <div class="assumptions" id="settings"><div class="work-title"><h2>${t(cap?'Scope and budget|Travaux et budget':'Service contract|Contrat d’entretien')}</h2>${reset}</div>
 <a class="mobile-budget" href="#projection"><span data-short-label></span><strong data-short></strong>${i('down')}</a>
 ${cap?`<div data-sequence hidden><p></p>${link('repair-or-modernize','Edit work by car|Modifier par appareil')}</div>`:''}
 ${qty('units','Elevators|Ascenseurs',cap?5:4,1,cap?100:9999,cap?12:24)}
 ${cap?group('scope','Upgrade scope|Travaux',[[2,'Full system|Système complet'],[0,'Controls|Commandes'],[1,'Doors|Portes']]):group('term','Contract length|Durée du contrat',[[1,'1 year|1 an'],[3,'3 years|3 ans'],[5,'5 years|5 ans']])}
 <div class="work-pair">${number('rate',cost,cap?250000:600,1,cap?5000000:100000,0.01)}
 ${cap?choice('phase','Work schedule|Calendrier',[[5,'Over 5 years|Sur 5 ans'],[3,'Over 3 years|Sur 3 ans'],[2,'Over 2 years|Sur 2 ans'],[1,'First year|Première année']]):number('parts','Annual parts per car · CAD|Pièces par an et par appareil · CAD',600,0,999999,0.01)}</div>
 ${cap?qty('reserve','Available reserve · CAD|Réserve disponible · CAD',250000,0,999999999,1500000):qty('calls','Extra calls per year · all cars|Appels en sus par an · parc entier',4,0,9999,24)}
 <details class="work-tune"><summary>${t(cap?'Contingency, escalation & downtime|Imprévus, hausse et arrêts':'Callout rate, travel & increases|Tarif par appel, déplacement et hausse')} ${i('plus')}</summary>
 <div class="work-pair">${cap?number('buffer','Contingency (%)|Imprévus (%)',10,0,100,0.1)+number('weeks','Weeks offline per car|Semaines d’arrêt par appareil',6,1,52):number('callRate','Cost per call · CAD|Coût par appel · CAD',450,0,99999,0.01)+number('travel','Monthly travel · CAD|Déplacements mensuels · CAD',0,0,999999,0.01)}
 ${cap?'':number('other','Other annual extras · CAD|Autres frais annuels · CAD',0,0,1200000000,.01)}${number('increase','Annual increase (%)|Hausse annuelle (%)',3,0,30,0.1)}</div></details>
 ${alert}<p class="work-note" data-origin hidden></p><p class="work-note">${t('Editable examples in CAD before tax. Replace these amounts with your own figures. Elevated will price your project separately.|Exemples modifiables en CAD avant taxes. Saisissez vos propres montants. Elevated chiffrera votre projet séparément.')}</p></div>
 <div class="projection" id="projection" tabindex="-1">${shafts()}<div class="projection-top"><div>${over(t(cap?'Five-year investment|Investissement sur cinq ans':'Year one · CAD|Première année · CAD'))}
 <div class="live-amount" aria-live="polite" aria-atomic="true"><strong data-total></strong><small data-total-label></small></div></div>
 ${cap?'':`<div class="period">${group('period','Display|Affichage',[[12,'Year|Année'],[1,'Month|Mois']])}</div>`}</div>
 <p data-sequence-warning role="status" hidden></p><div data-graphic></div><div data-ledger></div>
 <div class="plan-comparison" data-compare-row hidden><p></p><button type="button" data-revert>${t('Restore original|Rétablir la version initiale')}</button></div>
 <div class="project-actions">${attach(cap?'Review this project|Réviser ce projet':'Request a contract|Demander un contrat','gold')}<button type="button" data-pin class="under">${i('plus')}${t('Compare|Comparer')}</button></div>
 </div></div>
 <div class="work-foot">${link(cap?'repair-or-modernize':'compare-contracts')}<a class="return-settings js" href="#settings">${i("up")}${t("Adjust estimate|Ajuster les montants")}</a><div class="actions js">${exportBtn()}${printBtn}</div>
 ${ask(service,t('Skip to a quote|Demander un prix directement'),'under')}</div>
 <section class="method"><div>${over(t('Planning assumptions|Hypothèses de calcul'))}<h2>${t(cap?'How the project budget is calculated|Calcul du budget des travaux':'How maintenance costs are calculated|Calcul des frais d’entretien')}</h2>${photo(id,'lazy')}</div><div>
 <p>${t(cap?'Each car is budgeted once. Whole cars are spread as evenly as possible across the selected years, with earlier years taking any extra cars. The annual increase compounds from year two. Contingency applies to the adjusted price. Your opening reserve offsets the total once.|Le budget compte chaque appareil une fois. Les travaux sont répartis en nombres entiers sur les années choisies, en commençant par les années les plus chargées. La hausse se cumule dès la deuxième année. Les imprévus sont calculés sur le prix ajusté. La réserve initiale est déduite une seule fois.':'Multiply the monthly rate by 12 and the number of cars. Add the annual parts allowance per car, extra calls across all cars and 12 months of travel. Enter zero for items already covered by your agreement. Each later year applies the annual increase to the previous year’s total.|Multipliez le tarif mensuel par 12 et par le nombre d’appareils. Ajoutez les pièces annuelles par appareil, les appels hors contrat du parc et 12 mois de déplacements. Inscrivez zéro pour les éléments déjà inclus. La hausse annuelle s’applique au total de l’année précédente.')}</p>
 <h3>${t(cap?'Outage and scheduling assumptions|Hypothèses sur les arrêts et le calendrier':'Costs outside the estimate|Dépenses exclues de l’estimation')}</h3>
 <p>${t(cap?'Changing the scope loads a sample budget and outage per elevator. Weeks shown assume one car at a time. Confirm access, building alterations, engineering, permits and actual schedules separately.|Chaque type de travaux propose un budget et une durée d’arrêt par appareil. Le calendrier suppose un appareil à la fois. Confirmez les accès, les modifications au bâtiment, les études, les permis et les délais.':'The monthly view is an average. Major repairs, upgrades, inspections and after-hours premiums are excluded unless you add them to your figures.|La vue mensuelle présente une moyenne. Les réparations majeures, les mises à niveau, les inspections et les suppléments hors des heures normales sont exclus sauf si vous les ajoutez.')}</p>
 ${link(cap?'modernization':'national-contracts',cap?'Plan modernization work|Planifier la modernisation':'Build a portfolio request|Préparer une demande multi-immeubles')}</div></section></section>`
 }

 const siteRow=`<template id="site-row"><fieldset class="site-row"><legend></legend><div class="site-fields">
 <label>${t('City|Ville')}<input list="contract-cities" data-site="city" maxlength="80" required autocomplete="off"></label>
 <label>${t('Province or territory|Province ou territoire')}<select required data-site="province"><option value="">—</option>${Object.keys(regions).sort().map(k=>`<option value="${k}">${t(regions[k][1])}</option>`).join('')}</select></label>
 <label>${t('Elevators|Ascenseurs')}<input type="number" data-site="units" min="1" max="9999" required inputmode="numeric" value="1"></label>
 <label>${t('Building, make / controller|Immeuble, marque / commande')}<input data-site="make" maxlength="90"></label>
 <label>${t('Renewal date|Renouvellement')}<input data-site="date" type="date"></label>
 <button type="button" data-delete aria-label="${t('Remove building|Retirer l’immeuble')}">${i('close')}</button></div></fieldset></template>`
 const contract=()=>lead('national-contracts','National maintenance contracts|Contrats d’entretien nationaux','buildings','Add buildings|Ajouter des immeubles','maintenance')+`<section class="block facility-work" data-work="national-contracts" id="buildings">
 ${over(t('Portfolio planning|Planification du parc'))}<h2>${t('Which buildings need service?|Quels immeubles faut-il couvrir?')}</h2>
 <p>${t('Start with one row per building. Add the make, controller and renewal date if known. We’ll check coverage, travel and parts access for each location.|Prévoyez une ligne par immeuble. Ajoutez la marque, le système de commande et la date de renouvellement si vous les connaissez. Nous vérifierons la couverture, les déplacements et les pièces pour chaque site.')}</p>
 <div class="js"><datalist id="contract-cities">${cityOptions(t)}</datalist>${siteRow}<div data-sites></div><div class="add-site"><button type="button" class="under" data-add>${i('plus')} ${t('Add a building|Ajouter un immeuble')}</button><strong role="status" data-count></strong></div>
 <div class="work-pair">${choice('coverage','Scope to price|Couverture à chiffrer',[[1,'Preventive visits|Visites préventives'],[2,'Visits and labour|Visites et main-d’œuvre'],[3,'Visits, labour and parts|Visites, main-d’œuvre et pièces']])}
 ${choice('report','Reporting|Rapports',[[1,'By building|Par immeuble'],[2,'One portfolio report|Rapport consolidé'],[3,'Both|Les deux']])}</div>
 ${alert}<div class="actions">${attach('Review contract request|Vérifier la demande')}<button type="button" class="under" data-match>${t('Compare coverage|Comparer les contrats')} ${i('ne')}</button><button type="button" class="under" data-calculate>${t('Estimate these elevators|Estimer pour ce parc')} ${i('ne')}</button>${exportBtn()}${printBtn}</div>${explanation}</div></section>
 <section class="method"><h2>${t('Compare contracts on equal terms.|Comparez les mêmes services.')}</h2><div>
 <p>${t('Ask for a visit schedule, labour hours, service records and an equipment list for each building. Identify who pays for travel, testing, after-hours calls and parts that are no longer manufactured.|Demandez un calendrier, les heures de travail, les rapports et la liste des appareils de chaque immeuble. Précisez qui paie les déplacements, les essais, les appels hors horaire et les pièces retirées du marché.')}</p>
 <h3>${t('Coordinating renewal dates|Coordonner les dates de renouvellement')}</h3>
 <p>${t('If renewals fall in different months, request a staggered start and one review date for the portfolio. Confirm equipment eligibility, exclusions and response arrangements before signing.|Si les contrats arrivent à échéance à des dates différentes, demandez un début échelonné et une date de révision commune. Validez les appareils admissibles, les exclusions et les modalités d’intervention avant de signer.')}</p>
 ${link('maintenance','See maintenance options|Voir les options d’entretien')}</div></section>`
 const resources=()=>lead('design-resources','Architect & consultant resources|Espace architectes et consultants','brief','Build a project brief|Préparer un devis','consulting')+`<section class="block facility-work" data-work="design-resources" id="brief">
 ${over(t('Project brief|Fiche de projet'))}<h2>${t('Elevator schedule|Tableau des ascenseurs')}</h2><p>${t('Record design targets for one group of similar cars. Confirm dimensions, capacities and code requirements with the project team before specifying equipment.|Indiquez les objectifs pour un groupe d’appareils semblables. Confirmez les dimensions, les capacités et les exigences avec l’équipe du projet avant de choisir les appareils.')}</p>
 <div class="brief-grid"><div class="js"><div class="work-pair">
 ${choice('use','Elevator use|Usage',[[0,'Passenger|Passagers'],[1,'Freight|Marchandises'],[2,'Mixed use|Usage mixte']])}
 ${choice('stage','Project phase|Étape', [['design','Design|Conception'],['bid','Tender|Appel d’offres'],['build','Construction']])}
 ${number('units','Elevators|Ascenseurs',2,1,9999)}${number('stops','Stops per elevator|Arrêts par appareil',8,2,500)}
 ${number('load','Target load · kg|Charge visée · kg',1600,1,99999)}
 ${choice('entrance','Openings|Ouvertures',[[1,'Front|Avant'],[2,'Front and rear|Avant et arrière'],[3,'To confirm|À confirmer']])}</div>
 ${alert}<div class="actions">${attach('Review with Elevated|Consulter Elevated')}${exportBtn('Save schedule · CSV|Tableau · CSV')}${printBtn}</div>${explanation}</div>
 <div><h3>${t('Documents to request|Documents à demander')}</h3>
 ${[['Coordinated elevator drawings|Plans coordonnés de l’ascenseur','Confirm shaft, pit, overhead, door clearances, power and machine space.|Valider la gaine, la cuvette, la hauteur libre, les portes, l’alimentation et la machinerie.'],['CAD / BIM package|Dossier DAO et BIM','Define file format, model detail, reference levels and the revision date.|Fixer le format, le niveau de détail, les niveaux de référence et la date de révision.'],['Tender specification|Devis d’appel d’offres','Separate supply, builder’s work, testing, warranty and maintenance exclusions.|Distinguer la fourniture, les travaux connexes, les essais, la garantie et les exclusions.'],['Elevator traffic study|Étude de circulation des ascenseurs','Document peak arrivals, loading routes, lobby queues and accessible travel.|Documenter les arrivées de pointe, les livraisons, les files et les parcours accessibles.']].map(([title,desc],j)=>`<div class="brief-choice"><input type="checkbox" data-item="${j+1}" id="document-${j+1}" aria-describedby="document-note-${j+1}" ${j<2?'checked':''}><div><h4><label for="document-${j+1}">${t(title)}</label></h4><small id="document-note-${j+1}">${t(desc)}</small></div></div>`).join('')}
 <button class="under js" type="button" data-brief>${t('Download coordination brief|Télécharger la fiche de coordination')} ${i('down')}</button>
 </div></div></section>`
 const report=()=>`<section data-work="monitoring" id="report" class="block facility-work">
 ${over(t('Sample data · 30 days|Données fictives · 30 jours'))}<h2>${t('Monthly service report|Rapport mensuel de service')}</h2>
 <p>${t('Explore an example with three elevators. Select a car to see its downtime and service history. Monitoring requires compatible equipment and a confirmed service agreement.|Explorez un exemple de trois ascenseurs. Sélectionnez un appareil pour voir ses arrêts et son historique. La surveillance exige des appareils compatibles et un contrat de service confirmé.')}</p>
 <div class="js">${group('car','Equipment|Appareils',[['all','All|Tous'],['A','A'],['B','B'],['C','C']])}
 <div class="report-stats" aria-live="polite" data-stats></div><div data-log></div>
 <p class="work-note">${t('Availability equals scheduled hours less recorded downtime, divided by scheduled hours. Each elevator has 720 scheduled hours. This example includes planned stops.|La disponibilité correspond aux heures prévues moins les arrêts, divisées par les heures prévues. Chaque appareil compte 720 heures prévues. Cet exemple comprend les arrêts planifiés.')}</p>
 <div class="work-pair">${choice('report','What should we include?|Que faut-il inclure?',[[2,'Portfolio reporting|Rapports multi-immeubles'],[0,'Equipment alerts|Alertes des appareils'],[1,'Condition-based service|Entretien selon l’état']])}
 ${choice('cadence','Report frequency|Fréquence des rapports',[[1,'Monthly|Chaque mois'],[2,'Quarterly|Chaque trimestre']])}</div>
 <div class="actions">${attach('Request reporting|Demander des rapports')}${exportBtn('Export example · CSV|Exporter l’exemple · CSV')}</div></div></section>`
 const cases=[
 ['Toronto · ON','18','Elevators|Ascenseurs','Maintenance across 11 buildings|L’entretien de 11 immeubles','Toronto Community Housing’s 2025 committee records describe a five-year maintenance agreement for 18 elevators. The budget separated preventive work from an allowance for unscheduled calls and parts.|En 2025, le comité de Toronto Community Housing a examiné un contrat de cinq ans pour 18 ascenseurs. Le budget séparait les travaux préventifs de la provision pour les appels imprévus et les pièces.','Budget limits by property|Plafonds budgétaires par immeuble','Ask for the fixed annual fee and the limit on extra work as separate figures for each property.|Demandez les frais annuels fixes et le plafond des travaux supplémentaires pour chaque immeuble.','TCHC · 2025 report (PDF)|TCHC · Rapport 2025 (PDF en anglais)','https://torontohousing.ca/sites/default/files/2025-06/item_12b_-_2025-54_-_direct_award_-_pm_and_dm_maintenance_for_18_elevators.pdf','national-contracts'],
 ['Winnipeg · MB','12','Elevators|Ascenseurs','Modernizing an office tower|Moderniser une tour de bureaux','The National Elevator and Escalator Association documented the modernization of 12 elevators at 201 Portage Avenue. The 33-storey building brings together offices, shops and meeting spaces.|La National Elevator and Escalator Association a documenté la modernisation de 12 ascenseurs au 201, avenue Portage. Les 33 étages réunissent bureaux, commerces et salles de réunion.','Planning around peak traffic|Tenir compte des heures de pointe','Map the busiest hour for each tenant group before you decide how many cars can leave service together.|Repérez les heures de pointe de chaque groupe avant de déterminer combien de cabines peuvent être arrêtées à la fois.','NEEA · 2022|NEEA · 2022 (en anglais)','https://www.neea.ca/blog/2022/5/31/neea-member-company-completes-largest-elevator-modernization-in-winnipeg-history','capital-plan'],
 ['Metro Vancouver · BC|Grand Vancouver · C.-B.','02','Stations','Access during replacement|Maintenir l’accès pendant les travaux','TransLink opened upgraded elevators at Nanaimo and 22nd Street stations in December 2025 before the next phase of replacements. It published detours and extra travel time for passengers.|En décembre 2025, TransLink a ouvert des ascenseurs modernisés aux stations Nanaimo et 22nd Street avant la phase suivante. L’organisme a publié les détours et le temps de déplacement supplémentaire.','Accessible detours during work|Parcours accessibles pendant les travaux','Mark the alternate accessible route, test it with users and announce the switch before closing the next elevator.|Indiquez le parcours accessible de rechange, testez-le avec les usagers et annoncez le changement avant le prochain arrêt.','TransLink · 2025|TransLink · 2025 (en anglais)','https://www.translink.ca/news/2025/december/new%20upgraded%20expo%20line%20elevators%20open%20at%20nanaimo%20and%2022nd%20street%20stations','design-resources']]
 function studies(){
 return `<section class="block case-intro"><div>${crumb}<h1>${t('Canadian elevator projects|Projets d’ascenseurs au Canada')}</h1><p>${t('We reviewed three publicly documented projects by other organizations. Here’s what to ask when planning similar work for your building.|Nous avons étudié trois projets publics menés par d’autres organismes. Voici les questions à poser pour votre propre immeuble.')}</p></div>${photo('case-studies')}</section>
 ${cases.map(([city,count,unit,title,text,topic,lesson,source,href,next])=>`<article class="case-row"><div>${over(t(city))}<strong>${count}</strong>${t(unit)}</div><div><h2>${t(title)}</h2><p>${t(text)}</p><a class="case-ref" href="${href}" rel="noreferrer" hreflang="en">${t(source)} ${i('ne')}</a></div><div><h3>${t(topic)}</h3><p>${t(lesson)}</p>${link(next)}</div></article>`).join('')}`
 }
 const detailLinks={maintenance:[['compare-contracts'],['switch']],repairs:[['repair-or-modernize'],['quoted-repairs','Price a repair|Chiffrer une réparation']],jobs:[['learning']],accessibility:[['learning']],testing:[['property-managers']], 'legacy-equipment':[['repair-or-modernize']], 'quoted-repairs':[['repair-or-modernize']],controllers:[['repair-or-modernize']],modernization:[['repair-or-modernize'],['capital-plan','Plan a five-year budget|Planifier sur cinq ans']],installation:[['design-resources']],consulting:[['design-resources']],'elevator-replacement':[['capital-plan']],monitoring:[]}
 const detailCta=id=>id==='monitoring'?`<a class="under work-cta" href="#report">${t('View a sample report|Voir un exemple de rapport')} ${i('down')}</a>`:(detailLinks[id]||[]).map(([k,s])=>link(k,s,'under work-cta')).join('')
 const render=id=>(additions[id]?decisionPage(id,{t,url,over,ask,photo,link,crumb}):id==='national-contracts'?contract():id==='design-resources'?resources():id==='case-studies'?studies():calc(id==='capital-plan'))+cross(id)
 const attachment=id=>['maintenance','modernization','consulting','monitoring','elevator-replacement','quoted-repairs'].includes(id)?`<div hidden data-attachment="${id}"><h3>${t('Planning brief|Fiche de planification')}</h3><p tabindex="0"></p><div class="actions"><a class="under" data-edit-brief>${t('Edit plan|Modifier le plan')} ${i('ne')}</a><a class="under" hidden href="${url('national-contracts')}#buildings" data-edit-sites>${t('Edit buildings|Modifier les immeubles')}</a><button type="button" data-unlink>${t('Remove|Retirer')}</button></div></div>`:''
 return {render,toolsMenu,planningLinksMenu,industryLinksMenu,shortcuts,cross,report,detailCta,attachment}
}
