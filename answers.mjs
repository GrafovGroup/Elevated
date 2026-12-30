import {icon} from './icons.mjs'
import {answerHeadings} from './section-headings.mjs'

// Plain-language decisions tied to specific services. The full answers are in the HTML.
export const answers={
 'quoted-repairs':[
 ['How can I tell if a repair is already covered?|Comment savoir si une réparation est déjà couverte?',
 'Match the quote to the equipment schedule and exclusions in your agreement. Ask for separate lines for parts, labour, travel and any outside-hours premium. Identify which lines would still be invoiced under your existing terms.|Comparez le devis à la liste des appareils et aux exclusions. Demandez des lignes distinctes pour les pièces, la main-d’œuvre, les déplacements et les primes hors heures. Identifiez les frais qui restent facturables selon le contrat.',1]],
 'emergency-phone-monitoring':[
 ['Is an equipment alert the same as a call from the cab?|Une alerte technique équivaut-elle à un appel en cabine?',
 'An equipment alert reports a technical event. An emergency phone call needs an answering arrangement with a defined escalation route. Request written confirmation of both, including hours, tests and responsibility for each line.|Une alerte indique un événement technique. La réponse à un appel d’urgence exige un protocole de relais. Demandez une confirmation écrite des heures, essais et responsabilités de chaque service.',0],
 ['What should we confirm before changing phone service?|Que vérifier avant de changer de service téléphonique?',
 'Have the provider identify each line and the answering location, confirm compatibility, arrange backup coverage and document the test and acceptance plan for every cab.|Demandez au fournisseur de répertorier les lignes et les centres de réponse, de confirmer la compatibilité, de prévoir une relève et de documenter les essais et la réception de chaque cabine.',1]],
 'legacy-equipment':[
 ['Which records help with obsolete parts?|Quels documents facilitent la recherche de pièces obsolètes?',
 'Start with the last service report, controller model and part revision. Ask for written lead times, any repair or exchange options, warranty terms and the expected period of parts support.|Utilisez le dernier rapport, le modèle de commande et la version de la pièce. Demandez les délais écrits, les options de réparation ou d’échange, les garanties et la durée de soutien prévue.',0]],
 controllers:[
 ['Can we keep our existing drive and doors?|Peut-on conserver l’entraînement et les portes?',
 'Ask for a compatibility review item by item. Have the proposal identify retained components, interfaces, access to service tools, required building work and how the combined system will be tested.|Demandez une étude de compatibilité par composant. Précisez dans l’offre les éléments conservés, interfaces, outils de service, travaux connexes et essais du système complet.',0]],
 'automobile-elevators':[
 ['How should we compare a ramp and a vehicle elevator?|Comment comparer une rampe et un monte-voitures?',
 'Compare usable parking area, peak vehicle arrivals, queue space and the access plan during outages. Include drivers’ routes and any alternate way to reach the garage.|Comparez les places disponibles, les arrivées de pointe, l’espace d’attente et les accès pendant les arrêts. Tenez compte du trajet des conducteurs et des autres entrées du garage.',0]],
 'pallet-lifts':[
 ['What changes when conveyors are automated?|Que prévoir pour des convoyeurs automatisés?',
 'Map the handoff at each level. Identify who supplies the conveyors, controls and interfaces, then define how the project team will verify throughput using representative loads.|Décrivez le transfert à chaque niveau. Identifiez les responsables des convoyeurs, commandes et interfaces. Précisez comment l’équipe vérifiera le débit avec des charges représentatives.',1]],
 maintenance:[
 ['What should an elevator maintenance contract include?|Que devrait comprendre un contrat d’entretien d’ascenseur?',
 'Ask for the visit schedule, covered equipment, included parts, labour rates, after-hours terms and how to reach service. Compare travel charges, exclusions and reporting on the same basis for each building.|Demandez le calendrier des visites, les appareils et pièces couverts, les tarifs de main-d’œuvre, les conditions hors des heures normales et la marche à suivre pour joindre le service. Comparez les déplacements, les exclusions et les rapports par bâtiment.'],
 ['Can I request maintenance for more than one elevator brand?|Puis-je demander un entretien multimarque?',
 'Yes. List the make, model, controller and location of each car. We’ll check parts access, technical support and service availability for each unit before proposing coverage.|Oui. Indiquez la marque, le modèle, le contrôleur et le site de chaque appareil. Nous vérifierons la disponibilité des pièces, du soutien et des services pour chaque unité avant de proposer une couverture.',5],
 ['What affects the price of elevator maintenance?|Qu’est-ce qui influence le prix de l’entretien?',
 'Equipment type, usage, condition, location and contract exclusions affect the total. To compare proposals, add any separately billed travel, parts and calls to the base fee.|Le type d’appareil, son utilisation, son état, le lieu et les exclusions influencent le coût. Pour comparer les offres, ajoutez au prix de base les déplacements, pièces et appels facturés en sus.',3]],
 repairs:[
 ['What information helps diagnose a recurring elevator fault?|Comment décrire une panne récurrente?',
 'Include the building, car number, floor, time and what passengers observed. A pattern at one landing is different from the same fault on every floor. This online request does not dispatch emergency help.|Indiquez l’immeuble, le numéro de cabine, l’étage, l’heure et les observations des passagers. Distinguez les incidents à un seul palier de ceux qui touchent tous les étages. Ce formulaire ne déclenche aucune intervention d’urgence.'],
 ['When should I compare repair with an upgrade?|Quand comparer réparation et modernisation?',
 'Compare the last year of repeat calls and downtime with the cost and expected outage for replacing the affected component. Check part availability and warranty terms in both scopes.|Comparez les appels et les arrêts des douze derniers mois au coût et à la durée d’arrêt du remplacement proposé. Vérifiez les pièces disponibles et les garanties dans les deux cas.']],
 modernization:[
 ['Can we modernize one elevator at a time?|Peut-on moderniser les ascenseurs un à la fois?',
 'A phased project may keep other cars available. First identify shared controls, peak passenger demand and the minimum number of cars needed for deliveries and accessible travel.|Des travaux par étapes peuvent maintenir d’autres cabines en service. Repérez les commandes communes, les pointes de trafic et le nombre minimal de cabines pour les livraisons et les déplacements accessibles.'],
 ['What is the difference between modernization and replacement?|Quelle est la différence entre modernisation et remplacement?',
 'Modernization retains selected equipment and replaces specific systems. A full replacement fits a new elevator into the existing building. Ask which components stay, how long each car will be out and what building work is excluded.|La modernisation conserve certains éléments et remplace des systèmes précis. Un remplacement complet intègre un nouvel ascenseur à l’immeuble. Demandez quels éléments restent, la durée de chaque arrêt et les travaux de bâtiment exclus.']],
 installation:[
 ['What do I need for a commercial elevator quote?|Que faut-il pour une soumission d’ascenseur commercial?',
 'Start with the building use, city, number of stops, expected peak traffic and largest load. Add preliminary plans if available and identify the project stage so the estimate can reflect what is already known.|Précisez l’usage, la ville, le nombre d’arrêts, la demande de pointe et la charge maximale. Ajoutez les plans disponibles et l’étape du projet pour situer l’estimation.'],
 ['How many elevators will my building need?|Combien d’ascenseurs faut-il prévoir?',
 'Floor count alone cannot determine capacity. A traffic study compares arrival patterns, travel distances, stops, car sizes and the effect of one unit being out of service.|Le nombre d’étages ne suffit pas. Une étude de circulation compare les arrivées, les courses, les arrêts, la capacité des cabines et l’effet de l’arrêt d’un appareil.']],
 'elevator-replacement':[
 ['Can the existing shaft be reused?|Peut-on réutiliser la gaine existante?',
 'That depends on the available width, depth, pit and overhead clearance, the proposed car and the entrance layout. Review the existing drawings against site measurements before selecting equipment.|Cela dépend de la largeur, de la profondeur, de la cuvette, du dégagement supérieur, de la cabine et des accès. Comparez les plans aux mesures sur place avant de choisir le matériel.'],
 ['What should a replacement estimate separate?|Que faut-il distinguer dans l’estimation?',
 'Request separate figures for removal, new equipment, building alterations, installation and testing. Identify who covers temporary access and how the handover date will be determined.|Distinguez la dépose, le nouvel équipement, les modifications du bâtiment, l’installation et les essais. Précisez les responsabilités pour les accès temporaires et la remise en service.']],
 'door-modernization':[
 ['Do repeating door faults mean the whole elevator needs replacement?|Des pannes de portes répétées exigent-elles le remplacement de l’ascenseur?',
 'A fault limited to door operation may call for a targeted repair or upgrade. A technician can compare the car door operator, sensors and individual landing assemblies before defining the scope.|Un problème limité aux portes peut se régler par une réparation ou une modernisation ciblée. Un technicien peut comparer le mécanisme de cabine, les détecteurs et les ensembles palières avant de définir les travaux.']],
 'home-elevators':[
 ['What affects the price of a home elevator?|Qu’est-ce qui influence le prix d’un ascenseur résidentiel?',
 'The number of levels, travel distance, available space and structural work all matter. Compare the lift and installation separately from electrical work, construction and finishes.|Les étages, la course, l’espace et les travaux de structure influencent le prix. Distinguez l’appareil et sa pose des travaux électriques, de construction et de finition.']],
 accessibility:[
 ['Should I compare a vertical platform lift with an inclined lift?|Comment choisir entre plateforme verticale et inclinée?',
 'A vertical lift travels between landings beside a change in level. An inclined lift follows the stairs. The rise, approach space, stair width and intended use guide the comparison.|La plateforme verticale relie deux paliers à côté du dénivelé. La plateforme inclinée suit l’escalier. Comparez la hauteur, l’espace d’approche, la largeur et l’usage prévu.']],
 interiors:[
 ['Can a cab renovation be planned separately from a mechanical upgrade?|Peut-on rénover la cabine indépendamment de la mécanique?',
 'Yes, subject to a technical review. Identify the panels, floor, ceiling, lighting and handrails to change. Check the effect on weight, clearances and downtime before ordering finishes.|Oui, sous réserve d’une étude technique. Précisez les parois, le plancher, le plafond, l’éclairage et les mains courantes à modifier. Vérifiez le poids, les dégagements et la durée d’arrêt avant la commande.']],
 escalators:[
 ['How can work be scheduled around passenger traffic?|Comment organiser les travaux selon l’achalandage?',
 'Map the peak periods, alternative routes and adjacent units. Request a sequence that shows when each unit will be unavailable, where materials can be staged and who coordinates reopening.|Indiquez les pointes, les autres parcours et les appareils voisins. Demandez un calendrier précisant chaque arrêt, les aires de stockage et la coordination de la réouverture.']],
 consulting:[
 ['How is an independent review kept separate from a sales bid?|Comment préserver l’indépendance de l’évaluation?',
 'We check for conflicts before accepting the assignment. We do not evaluate our own bids. Identify the parties and the decision you need reviewed before sharing project documents.|Nous vérifions les conflits avant d’accepter le mandat. Nous n’évaluons pas nos propres offres. Précisez les parties et la décision à examiner avant de communiquer des documents.']]
}
export function questions(id,t,ask,over){
 const rows=answers[id]
 if(!rows)return ''
 return `<section class="block guide answers"><div>${over(t('Common questions|Questions fréquentes'))}<h2>${t(answerHeadings[id])}</h2></div><div>${rows.map(([q,a,opt],j)=>`<details ${j?'':'open'}><summary>${t(q)}${icon('plus')}</summary><p>${t(a)}</p>${opt===undefined?'':ask(id,t('Discuss this coverage|Discuter de la couverture'),'under','next','data-opt="'+opt+'"')}</details>`).join('')}</div></section>`
}

