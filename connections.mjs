// The related sections are editorial. Keep the complete catalogue and tool menus
// in navigation, and choose the next decisions separately for each page.
export const serviceLinks={
 maintenance:['maintenance-cost','national-contracts','repairs','testing','monitoring','emergency-phone-monitoring'],
 repairs:['maintenance','testing','door-modernization','legacy-equipment','modernization'],
 installation:['passenger-elevators','freight-elevators','glass-elevators','accessibility','consulting','maintenance'],
 modernization:['hydraulic-modernization','traction-modernization','door-modernization','controllers','interiors','elevator-replacement'],
 'home-elevators':['through-floor-lifts','stairlifts','accessibility','glass-elevators','maintenance'],
 accessibility:['lula-elevators','through-floor-lifts','automatic-doors','stairlifts','home-elevators'],
 stairlifts:['accessibility','through-floor-lifts','home-elevators','lula-elevators'],
 interiors:['modernization','passenger-elevators','glass-elevators','communications','advertising'],
 consulting:['compare-contracts','repair-or-modernize','modernization','elevator-replacement','technical-library'],
 escalators:['moving-walks','automatic-doors','maintenance','repairs','national-contracts'],
 parts:['controllers','door-modernization','legacy-equipment','quoted-repairs','modernization'],
 advertising:['communications','interiors#studio','passenger-elevators','access-control'],
 jobs:['about','contact','installation','maintenance','modernization'],
 'quoted-repairs':['repairs','testing','parts','maintenance','modernization'],
 'emergency-phone-monitoring':['communications','monitoring#report','maintenance','testing','compare-contracts'],
 'legacy-equipment':['quoted-repairs','controllers','parts','modernization','elevator-replacement'],
 controllers:['legacy-equipment','parts','destination-dispatch','hydraulic-modernization','traction-modernization','modernization'],
 'automobile-elevators':['freight-elevators','pallet-lifts','material-lifts','installation','maintenance'],
 'pallet-lifts':['material-lifts','freight-elevators','automobile-elevators','dumbwaiters','installation'],
 'elevator-replacement':['modernization','repair-or-modernize','installation','consulting','legacy-equipment'],
 'door-modernization':['repairs','parts','automatic-doors','modernization','repair-or-modernize'],
 'passenger-elevators':['installation','glass-elevators','interiors#studio','destination-dispatch','maintenance','modernization'],
 'freight-elevators':['pallet-lifts','material-lifts','automobile-elevators','dumbwaiters','passenger-elevators','maintenance'],
 'material-lifts':['pallet-lifts','freight-elevators','dumbwaiters','automobile-elevators','installation'],
 dumbwaiters:['material-lifts','freight-elevators','parts','maintenance','repairs'],
 'lula-elevators':['accessibility','through-floor-lifts','automatic-doors','stairlifts','maintenance'],
 'through-floor-lifts':['home-elevators','accessibility','stairlifts','lula-elevators'],
 'glass-elevators':['passenger-elevators','home-elevators','interiors#studio','installation','consulting'],
 'moving-walks':['escalators','automatic-doors','maintenance','repairs','testing'],
 'automatic-doors':['accessibility','lula-elevators','door-modernization','escalators','moving-walks'],
 'access-control':['destination-dispatch','communications','monitoring','controllers','modernization'],
 'destination-dispatch':['access-control','monitoring','communications','controllers','modernization'],
 monitoring:['emergency-phone-monitoring','communications','access-control','maintenance','compare-contracts'],
 communications:['emergency-phone-monitoring','monitoring','advertising','interiors','access-control'],
 testing:['quoted-repairs','repairs','maintenance','monitoring#report','modernization'],
 'hydraulic-modernization':['modernization','controllers','door-modernization','elevator-replacement','capital-plan','repair-or-modernize'],
 'traction-modernization':['modernization','controllers','interiors','hydraulic-modernization','capital-plan','repair-or-modernize']
}

// Complement the actions already offered next to a result, form or download.
export const planningLinks={
 'maintenance-cost':['maintenance','switch','monitoring#report','testing','emergency-phone-monitoring','property-managers'],
 'capital-plan':['hydraulic-modernization','traction-modernization','door-modernization','controllers','elevator-replacement','interiors#studio'],
 'national-contracts':['compare-contracts','switch','locations','property-managers','monitoring#report','case-studies'],
 'design-resources':['technical-library','installation','passenger-elevators','freight-elevators','interiors#studio','consulting'],
 'case-studies':['maintenance','modernization','accessibility','property-managers','compare-contracts','repair-or-modernize'],
 'compare-contracts':['maintenance','testing','emergency-phone-monitoring','monitoring#report','consulting','property-managers'],
 'repair-or-modernize':['modernization','elevator-replacement','hydraulic-modernization','traction-modernization','door-modernization','controllers'],
 switch:['maintenance','maintenance-cost','monitoring#report','testing','about','contact'],
 'property-managers':['compare-contracts','maintenance','national-contracts','capital-plan','modernization','monitoring#report'],
 'technical-library':['installation','consulting','accessibility','dumbwaiters','capital-plan','modernization'],
 learning:['lula-elevators','stairlifts','home-elevators','through-floor-lifts','technical-library','about']
}

const special={
 'monitoring#report':['tool','Sample monitoring report|Exemple de rapport de suivi'],
 'interiors#studio':['cab','Design a cab in 3D|Concevoir une cabine en 3D'],
 about:['case','About Elevated|À propos d’Elevated'],
 contact:['screen','Contact Elevated|Joindre Elevated'],
 locations:['search','Check service areas|Consulter les régions']
}
export function makeLinks({pages,tools,url,t,i}){
 return keys=>keys.map(key=>{
  const [id,hash]=key.split('#')
  const tool=tools[id]
  const [icon,caption]=special[key]??(tool?[tool[4],tool[0]]:[pages[id].icon,pages[id].title])
  return `<a href="${url(id)}${hash?'#'+hash:''}">${i(icon)}${t(caption)}</a>`
 }).join('')
}

// Pair the quote choices with a way to research the decision before requesting pricing.
const planningPrompts={
 maintenance:['modernization','Explore upgrades for recurring faults|Moderniser en cas de pannes répétées'],
 modernization:['maintenance','Plan maintenance after the upgrade|Prévoir l’entretien après les travaux'],
 repairs:['compare-contracts','Compare callout coverage|Comparer la couverture des appels de service'],
 installation:['case-studies','See how Canadian projects were planned|Voir des exemples de projets au Canada'],
 consulting:['national-contracts','Prepare a multi-building tender|Préparer un appel d’offres multi-immeubles'],
 'passenger-elevators':['maintenance-cost','Estimate service costs per elevator|Estimer le coût d’entretien par ascenseur'],
 'freight-elevators':['compare-contracts','Compare parts and labour coverage|Comparer la couverture des pièces et de la main-d’œuvre'],
 'material-lifts':['technical-library','Review the shaft planning worksheets|Voir les fiches de planification de la gaine'],
 'home-elevators':['learning','Explore accessibility funding|Explorer les aides financières à l’accessibilité'],
 stairlifts:['learning','Check accessibility funding resources|Consulter les ressources sur le financement'],
 'through-floor-lifts':['learning','Explore accessibility funding|Explorer les aides financières à l’accessibilité'],
 escalators:['property-managers','Prepare a tenant notice|Préparer un avis aux locataires'],
 'moving-walks':['property-managers','Prepare a shutdown notice|Préparer un avis de fermeture'],
 testing:['compare-contracts','Check which tests a contract covers|Vérifier les essais inclus au contrat'],
 'quoted-repairs':['compare-contracts','Check what a maintenance contract covers|Vérifier la couverture du contrat d’entretien'],
 parts:['compare-contracts','Compare parts coverage by contract|Comparer la couverture des pièces selon le contrat'],
 'legacy-equipment':['capital-plan','Budget for a phased upgrade|Chiffrer une modernisation par étapes'],
 controllers:['capital-plan','Estimate a controls upgrade|Estimer la modernisation des commandes'],
 'door-modernization':['capital-plan','Budget for door upgrades|Chiffrer la modernisation des portes'],
 'elevator-replacement':['case-studies','See how access was maintained during replacement|Voir comment maintenir l’accès pendant le remplacement'],
 'access-control':['repair-or-modernize','Compare an upgrade with ongoing repairs|Comparer une modernisation aux réparations répétées'],
 'destination-dispatch':['capital-plan','Plan a phased controls upgrade|Planifier des travaux par étapes sur les commandes'],
 'emergency-phone-monitoring':['monitoring','Explore equipment monitoring|Découvrir le suivi des appareils'],
 monitoring:['national-contracts','Plan reporting across multiple buildings|Planifier les rapports pour plusieurs immeubles'],
 interiors:['design-resources','Prepare a design brief|Préparer une fiche de conception']
}
export function planningPrompt(id,url,t,i){
 const prompt=planningPrompts[id]
 if(!prompt)return ''
 const [target,title]=prompt
 return `<a class="under" href="${url(target)}">${t(title)} ${i('ne')}</a>`
}
