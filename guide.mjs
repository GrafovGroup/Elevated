import {icon} from './icons.mjs'

// Each comparison links straight to a preselected, editable request.
// The option index is shared with the service page and the form.
const guides=[
 [['freight-elevators','material-lifts','dumbwaiters'],
 'What travels between floors?|Que transportez-vous?',
 [
  ['dumbwaiters',0,'Trays and small supplies|Plateaux et fournitures','Measure the largest tray or basket. Counter-height doors can connect work surfaces on different floors.|Mesurez le plus grand plateau ou panier. Des portes à hauteur de comptoir peuvent relier les plans de travail de deux étages.'],
  ['material-lifts',0,'Goods on a mezzanine|Marchandises sur une mezzanine','Start with the largest pallet or cart. Include the space to turn or unload at each end of the route.|Partez de la plus grande palette ou du plus grand chariot. Prévoyez l’espace de manœuvre et de déchargement à chaque extrémité.'],
  ['freight-elevators',0,'Frequent loading dock trips|Trajets fréquents au quai','Include the weight of the handling equipment, door clearance and whether staff accompany the load. These details affect equipment selection.|Précisez le poids des appareils de manutention, le dégagement de la porte et la présence de personnel à bord. Ces facteurs influencent le choix.']
 ]],
 [['accessibility','lula-elevators','stairlifts','through-floor-lifts','home-elevators'],
 'Which route works best?|Quel parcours convient le mieux?',
 [
  ['stairlifts',null,'A seat along the stairs|Un siège le long de l’escalier','For someone who can transfer to a seat, compare rails for straight flights, curves and intermediate landings.|Si la personne peut prendre place sur un siège, comparez les rails pour volées droites, courbes et paliers intermédiaires.'],
  ['accessibility',1,'A wheelchair along the stairs|Un fauteuil le long de l’escalier','An inclined platform follows the staircase. Consider the width of the stairs and space to approach at both ends.|Une plateforme inclinée suit l’escalier. Tenez compte de sa largeur et de l’espace d’approche aux deux paliers.'],
  ['accessibility',0,'A direct vertical route|Un trajet vertical direct','Compare a platform beside the steps with a through-floor lift between rooms. Identify where the rider can enter, turn and exit.|Comparez une plateforme à côté des marches et un élévateur entre deux pièces. Repérez les espaces pour entrer, tourner et sortir.'],
  ['lula-elevators',0,'Shared building access|Accès dans un bâtiment collectif','For an enclosed cab serving a few levels, review a LU/LA elevator alongside a passenger elevator. Local requirements and usage will determine eligibility.|Pour une cabine fermée desservant quelques niveaux, comparez un ascenseur à usage limité et un ascenseur classique. Le choix dépend des exigences locales et de l’utilisation.']
 ]],
 [['maintenance','repairs','testing','consulting'],
 'Scheduled visits, callouts and testing|Visites planifiées, appels de service et essais',
 [
  ['maintenance',3,'Scheduled visits|Visites planifiées','Ask which tasks are included, how visits are recorded and who receives open items after each visit.|Demandez quelles tâches sont comprises, comment les visites sont consignées et qui reçoit la liste des points à régler.'],
  ['maintenance',2,'Callouts, labour and parts|Appels, main-d’œuvre et pièces','Compare regular hours, after-hours rates, travel and exclusions. Separate included parts from work that needs a separate approval.|Comparez les heures normales, les tarifs hors horaire, les déplacements et les exclusions. Repérez les pièces comprises et les travaux à autoriser.'],
  ['testing',0,'Tests and follow-up|Essais et suivi','Identify who schedules tests, prepares records, arranges access and tracks outstanding corrections.|Précisez qui planifie les essais, prépare les dossiers, organise les accès et suit les corrections.']
 ]],
 [['installation','passenger-elevators','glass-elevators'],
 'What needs to fit the building?|Quelles contraintes faut-il prévoir?',
 [
  ['passenger-elevators',null,'Traffic and capacity|Achalandage et capacité','List the busiest arrival period and how many people arrive together. Compare car size, number of units and grouping before choosing a drive.|Indiquez la période de pointe et le nombre de personnes arrivant ensemble. Comparez la taille, le nombre et le regroupement des cabines avant de choisir l’entraînement.'],
  ['passenger-elevators',3,'Equipment space|Espace mécanique','A machine-room-less layout moves equipment into the shaft area. Plan access, overhead space and pit depth with the building team.|Une configuration sans salle des machines intègre des éléments à la gaine. Prévoyez avec votre équipe les accès, le dégagement supérieur et la profondeur de la cuvette.'],
  ['consulting',4,'Design documents|Documents de conception','Confirm the drawing format, project stage and who coordinates the shaft, structure and utilities. Request a project-specific review before fixing dimensions.|Précisez le format des plans, la phase du projet et les responsables de la gaine, de la structure et des réseaux. Faites valider les dimensions selon le projet.']
 ]],
 [['access-control','destination-dispatch','communications','monitoring'],
 'Which part of the trip needs attention?|Quelle étape du trajet faut-il améliorer?',
 [
  ['access-control',0,'Permission to enter|Autorisation d’accès','Define which floors are open to everyone and which require a credential. Include temporary visitors and deliveries.|Précisez les étages ouverts à tous et ceux qui exigent une autorisation. Pensez aux visiteurs et aux livraisons.'],
  ['destination-dispatch',0,'Choosing a cab|Choix de la cabine','A destination terminal groups riders by floor before they board. Map the walk from the terminal to the assigned elevator.|Une borne regroupe les passagers selon leur étage avant l’embarquement. Tracez le parcours entre la borne et la cabine assignée.'],
  ['communications',1,'Information during the trip|Information pendant le trajet','Consider how riders hear and see floor announcements, direction and building messages from different positions inside the car.|Évaluez comment les passagers voient et entendent les annonces, la direction et les messages depuis différents points de la cabine.'],
  ['monitoring',0,'Updates for the building team|Suivi par les gestionnaires','Separate events needing an immediate alert from the usage and outage trends you want to review each month.|Distinguez les événements qui exigent une alerte des tendances d’usage et d’interruption à examiner chaque mois.']
 ]]
]
// The same option cards answer a different question on each service page.
const focus={
 'material-lifts':'How will you move goods between levels?|Comment déplacer les charges entre les niveaux?',
 dumbwaiters:'Which lift suits your daily loads?|Quel appareil convient à vos charges courantes?',
 'home-elevators':'Which lift fits your home?|Quel appareil convient à votre maison?',
 stairlifts:'A stairlift or a platform lift?|Un monte-escalier ou une plateforme?',
 'through-floor-lifts':'Vertical travel or a route along the stairs?|Trajet vertical ou le long de l’escalier?',
 'lula-elevators':'Access options for a few floors|Solutions d’accès pour quelques étages',
 repairs:'What might your repair bill include?|Quels frais prévoir pour une réparation?',
 testing:'Who handles testing and follow-up?|Qui s’occupe des essais et du suivi?',
 consulting:'What should you compare in service bids?|Que comparer dans les offres d’entretien?',
 'passenger-elevators':'Planning for peak passenger traffic|Prévoir les pointes d’achalandage',
 'glass-elevators':'Planning space for a glass elevator|Prévoir l’espace pour un ascenseur vitré',
 'destination-dispatch':'From the lobby to the right cab|Du hall à la bonne cabine',
 monitoring:'What should your team know about each trip?|Que faut-il savoir sur chaque trajet?',
 communications:'Information for riders and building staff|Informer les passagers et le personnel'
}
export function guide(id,t,ask,label,over){
 const group=guides.find(([ids])=>ids.includes(id))
 if(!group)return ''
 const [,heading,items]=group
 return `<section class="block guide"><div>${over(t('Compare options|Comparer les options'))}<h2>${t(focus[id]??heading)}</h2></div>
 <div>${items.map(([key,opt,title,desc])=>`<details><summary>${t(title)}${icon('plus')}</summary><p>${t(desc)}</p>
 ${ask(key,t('Request a quote · |Demander un prix · ')+label(key),'under','ne',`data-opt="${opt??''}"`)}</details>`).join('')}</div></section>`
}
