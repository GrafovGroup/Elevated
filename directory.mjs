import {coverageFields} from './coverage.mjs'
import {icon as i} from './icons.mjs'
import {buildings} from './concepts.mjs'
import {tools} from './commercial.mjs'
const toolKeywords={
 'compare-contracts':'compare maintenance service contract plans essential coverage exclusions comparer contrat entretien couverture',
 'repair-or-modernize':'repair repairs vs modernization modernize rebuild upgrade compare lifecycle réparation modernisation ou réparer moderniser comparer remplacement',
 'switch':'switch renewal maintenance provider changer fournisseur contrat renouvellement',
 'property-managers':'property manager resources maintenance records templates inspection guides modèles gestionnaires rapports',
 'technical-library':'technical library drawings architects architects plans schéma bibliothèque technique architectes',
 'learning':'funding training careers apprenticeship access ressources aides financement formation apprentissage',
 'maintenance-cost':'calculator estimator estimate price pricing budget monthly annual cost entretien ascenseurs calculateur estimation prix tarif coût contrat',
 'capital-plan':'calculator capital planner upgrade modernization retrofit cost estimator five year plan modernisation investissement coût calculateur budget ascenseurs',
 'national-contracts':'national contracts maintenance portfolio multi building tender renewal contrat entretien immeubles parc renouvellement',
 'design-resources':'architect consultant resources building drawings specifications design CAD BIM plans architectes devis ressources',
 'case-studies':'case studies project examples projects études de cas exemples projets'
}
const searchTerms={
 maintenance:'service lift maintenance contract entretien contrat multi brand multimarque portfolio preventive service agreement',
 repairs:'elevator repair broken lift breakdown emergency urgence outage stuck door panne ascenseur dépannage bris',
 testing:'elevator inspections deficiencies ascenseur contrôle correctifs',
 'door-modernization':'elevator door upgrade operator doors sensors portail mécanisme ascenseur portes',
 'elevator-replacement':'new replacement modernization existing shaft remplacement complet ascenseur existant',
 modernization:'elevator upgrades modernization modernisation ascenseur retrofit mise à niveau',
 consulting:'capital plan bid tender evaluation audit elevator consultant devis appel offres conseil ascenseur',
 interiors:'elevator cab design 3d designer finishes renovation cabine intérieur ascenseur décor',
 'home-elevators':'residential elevator maison résidentiel',
 'freight-elevators':'cargo goods elevator industriel monte charge',
 accessibility:'accessible lifts wheelchair platform PMR fauteuil roulant',
 escalators:'escalator service moving stairs escalier roulant entretien réparation',
 parts:'pièces de rechange elevator replacement parts pièces ascenseur',
 monitoring:'elevator monitoring report service dashboard ascenseur surveillance télésurveillance rapport de service'
}
const keywords=s=>[s.title.replace('|',' '),...s.opts.map(v=>v.replace('|',' ')),searchTerms[s.id]||''].join(' ')
export const groups=[
 ['Commercial equipment|Équipement commercial',['installation','elevator-replacement','passenger-elevators','freight-elevators','material-lifts','dumbwaiters','automobile-elevators','pallet-lifts','escalators','moving-walks']],
 ['Home & access|Maison et accessibilité',['home-elevators','glass-elevators','accessibility','through-floor-lifts','lula-elevators','stairlifts','automatic-doors']],
 ['Service & planning|Services et planification',['maintenance','repairs','quoted-repairs','testing','consulting','parts','monitoring','emergency-phone-monitoring','legacy-equipment']],
 ['Modernization & controls|Modernisation et commandes',['modernization','door-modernization','hydraulic-modernization','traction-modernization','controllers','interiors','access-control','destination-dispatch','communications']]
]
export function directory({t,over,url,label,pages,ask,tile}){
 const families=[[...groups[2],'diagnostics'],[...groups[3],'dispatch'],[...groups[0],'bank'],['Home lifts & accessibility|Maison et accessibilité',groups[1][1],'accessibility']]
 // Each key starts a subgroup in the existing directory order. The header menu
 // and the search index still use the original service links.
 const topics={
  maintenance:'Contracts and repairs|Contrats et réparations',
  parts:'Parts and monitoring|Pièces et surveillance',
  modernization:'Equipment and cab upgrades|Équipement et cabine',
  'access-control':'Access and dispatch|Accès et répartition',
  installation:'Installation and replacement|Installation et remplacement',
  'freight-elevators':'Goods and vehicles|Charges et véhicules',
  escalators:'Escalators and walkways|Escaliers et trottoirs roulants',
  'home-elevators':'Residential lifts|Élévateurs résidentiels',
  accessibility:'Accessible routes|Parcours accessibles'
 }
 const family=([name,ids,image])=>{
   const sections=[]
   for(const id of ids){
     if(topics[id])sections.push({title:topics[id],links:[]})
     sections.at(-1).links.push(`<a data-group="${pages[id].group||'cb'}" data-keywords="${keywords(pages[id])}" href="${url(id)}">${i(pages[id].icon)}<span>${label(id)}</span>${i('ne')}</a>`)
   }
   return `<div class="family">${tile(image)}<h3>${t(name)}</h3><div>${sections.map(({title,links})=>`<div class="family-topic"><h4>${t(title)}</h4>${links.join('')}</div>`).join('')}</div></div>`
 }
 const filters=[['','All solutions|Tout'],['c','Commercial|Commercial'],['b','Residential|Résidentiel'],['a','Accessibility|Accessibilité']]
 return `<section id="solutions" class="block">
 <div class="heading"><div>${over(t('Products & services|Produits et services'))}<h2>${t('What do you need?|Que recherchez-vous?')}</h2></div>
 <div class="filters js" role="group" aria-label="${t('Filter solutions|Filtrer les solutions')}">${filters.map(([k,s])=>`<button type="button" data-filter="${k}" aria-pressed="${!k}">${t(s)}</button>`).join('')}</div></div>
 <div class="find-row js"><label>${i('search')}<input type="search" id="find-product" aria-label="${t('Search products and services|Rechercher des produits et services')}" placeholder="${t('Search by equipment, service or part|Chercher un appareil, un service ou une pièce')}" autocomplete="off" maxlength="64"></label><span role="status" data-results></span></div>
 <p data-outage hidden>${t('For an active outage, use the service contact in your agreement. Online requests cannot dispatch a technician.|Pour une panne en cours, utilisez les coordonnées de service de votre contrat. Une demande en ligne ne déclenche aucune intervention.')}</p>
 <div class="tool-results" hidden>${Object.entries(toolKeywords).map(([id,words])=>`<a class="under" href="${url(id)}" data-tool-search="elevator commercial ${words}">${t(tools[id][0])} ${i('ne')}</a>`).join('')}</div>
 <div class="directory">${families.map(family).join('')}</div>
 <div data-empty hidden>${t('No matching solutions. Try another term or describe your project.|Aucun résultat. Essayez un autre terme ou décrivez votre projet.')} <button type="button" class="under" data-show-all>${t('Clear filters|Effacer les filtres')}</button> <a class="under" href="${url('contact')}">${t('Contact Elevated|Joindre Elevated')} ${i('ne')}</a></div>
 <div class="contracts">
 <div>${over(t('For facility managers|Gestionnaires d’immeubles'))}
 <h3>${t('Plan your next maintenance contract|Planifiez votre prochain contrat d’entretien')}</h3>
 <a class="under" href="${url('about')}">${t('How Elevated approaches tenders|La démarche d’Elevated pour les appels d’offres')} ${i('ne')}</a></div>
 <div class="actions">${ask('maintenance',t('Renew a contract|Renouveler un contrat'),'under','ne','data-opt="2"')}
 ${ask('maintenance',t('Cover multiple buildings|Couvrir plusieurs immeubles'),'button ink','ne','data-opt="1"')}</div>
 </div></section>`
}
export function intake(t,select){
 const options=[['','To discuss|À discuter'],...buildings.map(([key,name])=>[key,name])]
 return `<div data-project hidden>
 <div class="pair">${select('property','Building type|Type de bâtiment',options)}
 ${select('stage','Project stage|Étape du projet',[['','To discuss|À discuter'],['existing','Existing building|Bâtiment existant'],['design','Design & budgeting|Conception et budget'],['bid','Tender or specification|Appel d’offres ou devis'],['build','Under construction|En construction']])}</div>
 <div class="pair"><label>${t('Number of units|Nombre d’appareils')}<input name="units" min="1" max="9999" type="number" inputmode="numeric" placeholder="${t('Optional|Facultatif')}"></label>
 <label>${t('Stops per unit|Arrêts par appareil')}<input name="stops" min="1" max="500" type="number" inputmode="numeric" placeholder="${t('Optional|Facultatif')}"></label></div>
 ${coverageFields(t)}
 </div>`
}
export function specs(id,t,select){
 const list=(suffix,title,values)=>select(id+'-'+suffix,title,[['','To discuss|À discuter'],...values.map((n,j)=>[String(j+1),n])])
 const input=(suffix,title)=>`<label>${t(title)}<input name="${id}-${suffix}" maxlength="95" placeholder="${t('Optional|Facultatif')}"></label>`
 if(id==='quoted-repairs')return input('car','Car and landing|Appareil et palier')+input('issue','Report reference or symptom|Rapport ou symptôme')+input('frequency','Frequency and open quote|Fréquence et devis en cours')+input('window','Access window and follow-up|Disponibilités et suivi')
 if(id==='emergency-phone-monitoring')return list('line','Current connection|Liaison actuelle',['Landline|Ligne fixe','Cellular|Cellulaire','IP gateway|Passerelle IP','Mixed|Mixte'])+input('system','Phone model and number of lines|Modèle et nombre de lignes')+input('hours','Requested coverage hours and languages|Heures et langues demandées')+input('tests','Test records and transition date|Registre d’essais et date de transfert')+input('routing','Escalation roles, no phone numbers|Responsables des appels, sans numéros')
 if(['legacy-equipment','controllers'].includes(id))return input('model','Model, revision and age|Modèle, version et âge')+input('part','Part number or interface|Numéro de pièce ou interface')+list('records','Service documentation|Documentation technique',['Available|Disponible','Partial|Partielle','Missing|Absente'])+input('access','Parts or service tool constraints|Contraintes de pièces ou d’outils')
 if(id==='automobile-elevators'||id==='pallet-lifts')return input('load','Loaded weight and dimensions with units|Poids et dimensions en charge avec unités')+input('rate','Peak trips per hour|Trajets par heure de pointe')+input('layout',id==='pallet-lifts'?'Transfer equipment and controls|Manutention et commandes':'Door layout and vehicle approach|Portes et approche du véhicule')+list('riders','Occupancy to assess|Occupation à évaluer',['Goods or vehicle only|Marchandises ou véhicule seul','Attendant or driver requested|Accompagnateur ou conducteur souhaité'])
 if(['freight-elevators','material-lifts','dumbwaiters'].includes(id))return `<div class="pair">${input('weight','Loaded weight and unit|Poids chargé et unité')}${input('size','Load dimensions and unit|Dimensions et unité')}</div>${list('handling','Loading method|Mode de chargement',['By hand|À la main','Trolley|Chariot','Pallet jack|Transpalette','Forklift|Chariot élévateur'])}`
 if(id==='maintenance')return `<label data-portfolio hidden>${t('Number of buildings|Nombre d’immeubles')}<input name="buildings" type="number" inputmode="numeric" min="2" max="9999" placeholder="${t('Optional|Facultatif')}"></label>`+input('equipment','Equipment make and model|Marque et modèle de l’appareil')+input('date','Next renewal|Prochain renouvellement')
 if(id==='elevator-replacement')return input('age','Installation year or approximate age|Année d’installation ou âge approximatif')+input('load','Current rated load and unit|Charge nominale actuelle et unité')
 if(id==='door-modernization')return input('location','Car and floors affected|Cabine et étages touchés')+input('frequency','Frequency of faults|Fréquence des pannes')
 if(['repairs','testing','monitoring','hydraulic-modernization','traction-modernization'].includes(id))return input('equipment','Equipment make and model|Marque et modèle de l’appareil')+input('date',id==='repairs'?'When the problem began|Début du problème':'Target date|Date visée')
 if(id==='parts')return input('reference','Part number or equipment model|Numéro de pièce ou modèle')+input('quantity','Parts and quantities|Pièces et quantités')
 if(['accessibility','stairlifts','through-floor-lifts','lula-elevators'].includes(id))return list('location','Location|Emplacement',['Indoors|Intérieur','Outdoors|Extérieur','Partially sheltered|Partiellement couvert'])+input('travel','Vertical rise and unit|Dénivelé et unité')
 if(id==='consulting'||id==='installation'||id==='passenger-elevators')return list('docs','Planning documents needed|Documents souhaités',['Layout and clearances|Plan et dégagements','CAD or BIM coordination|Coordination DAO ou BIM','Tender specification|Devis d’appel d’offres','Traffic assessment|Étude de circulation'])
 return ''
}
