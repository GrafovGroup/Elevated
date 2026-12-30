import {icon as i} from './icons.mjs'
import {finishesForPlan} from './studio.mjs'
import {library} from './library.mjs'
export const additions={
 'compare-contracts':['Compare contracts|Comparer les contrats','Elevator maintenance contract comparison|Comparateur de contrats d’entretien d’ascenseurs','Compare your agreement with three editable scopes. See the annual cost of callouts, labour and parts, then request a written proposal.|Comparez votre contrat à trois formules modifiables. Évaluez le coût annuel des appels, de la main-d’œuvre et des pièces avant de demander une offre écrite.','bank','case'],
 'repair-or-modernize':['Repair or modernize?|Réparer ou moderniser?','Elevator repair vs. modernization calculator|Calculateur de réparation ou de modernisation d’ascenseur','Compare five years of repairs, component upgrades, modernization and replacement. Plan a different scope and outage window for each elevator.|Comparez sur cinq ans les réparations, les améliorations, la modernisation et le remplacement. Planifiez les travaux et les arrêts de chaque appareil.','machine','modern'],
 'switch':['Switch to Elevated|Passer à Elevated','Switch elevator maintenance providers|Changer de fournisseur d’entretien d’ascenseurs','Plan a contract transition. Organize dates, service history and open repairs before requesting maintenance for one building or a portfolio.|Préparez la transition. Rassemblez les dates, l’historique et les réparations en cours pour un immeuble ou un parc immobilier.','crew','wrench'],
 'property-managers':['Property manager resources|Espace gestionnaires','Commercial elevator resources for property managers|Ressources en ascenseurs pour gestionnaires immobiliers','Download service records, inspection trackers, tenant notices and board templates. Prepare for contract renewal or plan a phased modernization.|Téléchargez des registres, suivis d’inspection, avis et modèles de rapports. Préparez un renouvellement de contrat ou une modernisation par étapes.','monitoring','plan'],
 'technical-library':['Technical library|Bibliothèque technique','Elevator planning library for architects and engineers|Bibliothèque de planification des ascenseurs pour architectes et ingénieurs','Sketch the shaft, record design constraints and download coordination sheets for an elevator tender or modernization project.|Tracez la gaine, précisez les contraintes et téléchargez des fiches de coordination pour un appel d’offres ou une modernisation.','planning','lift'],
 'learning':['Training & funding|Formation et financement','Elevator careers, training and accessibility funding|Carrières en ascenseurs, formation et financement de l’accessibilité','Find apprenticeship and continuing education contacts, explore elevator jobs and check official accessibility funding information.|Explorez les emplois en ascenseurs, trouvez les ressources de formation et consultez les programmes publics d’accessibilité.','crew','case']
}
export function decisionNotes(id){
 const compare=id==='compare-contracts',life=id==='repair-or-modernize'
 if(!compare&&!life&&id!=='switch')return []
 return life?[
 ['How are the costs compared?|Comment comparer les coûts?',
 'Each year before work uses today’s annual repair spend. In the project year we add the project cost and start the new annual allowance. Continued repairs include the immediate fix in year one. The same escalation applies to all amounts from year two.|Chaque année avant les travaux reprend les frais de réparation actuels. Dès l’année des travaux, le modèle ajoute leur coût et applique la nouvelle provision annuelle. La réparation immédiate est comptée la première année du scénario de réparation. La même hausse s’applique dès la deuxième année.',
 'Costs outside the comparison|Coûts exclus de la comparaison',
 'Cab finishes are separate. Figures exclude tax, financing, lost revenue, routine maintenance and residual value.|Finitions à part. Taxes, financement, pertes de revenus, entretien courant et valeur résiduelle exclus.'],
 ['What should the board verify?|Que doit vérifier le conseil?',
 'Age and parts support guide the review and never set the price. Ask for component availability, service tools, retained equipment, testing, warranty and a handover schedule. Confirm temporary access with the building team. Planned outages use 52 weeks per year and exclude unexpected breakdowns.|L’âge et la disponibilité des pièces orientent l’examen sans fixer les prix. Vérifiez les pièces, outils, composants conservés, essais, garanties et le calendrier de transfert. Confirmez les accès temporaires. Les arrêts prévus reposent sur 52 semaines par an et excluent les pannes imprévues.']
 ]:compare?[
 ['Which maintenance scope should I start with?|Quelle formule choisir au départ?',
 'Essential asks for scheduled visits and records. Comprehensive adds regular calls, repair labour and selected parts. Premier adds after-hours premiums, equipment monitoring and an annual capital review. Specify travel, tests and emergency phone answering for each agreement.|La formule Essentielle vise les visites et les registres. La Complète ajoute les appels réguliers, la main-d’œuvre et certaines pièces. La Prestige ajoute les primes hors heures, la surveillance et un bilan annuel. Précisez déplacements, essais et réponse aux appels d’urgence.'],
 ['Which costs count toward the subtotal?|Quels frais entrent dans le sous-total?',
 'Monthly fee × cars × 12, plus the annual amounts marked extra for the whole building or portfolio. Enter zero only for a confirmed zero charge. Included items add nothing.|Tarif mensuel × appareils × 12, plus les frais annuels en sus pour tout le parc. Inscrivez zéro uniquement si ce montant est confirmé. Les éléments inclus ne sont pas ajoutés.',
 'Allowances and unconfirmed costs|Provisions et frais à confirmer',
 'Allowances are shown separately and unresolved items stay open. Compare the same service hours, travel area and exclusions in writing.|Les provisions sont distinctes et les montants inconnus restent à vérifier. Comparez les heures, déplacements et exclusions par écrit.'],
 ['What belongs in a proposal?|Que demander dans l’offre?',
 'Ask for visit frequency, response windows, covered part numbers, caps, renewals and rate adjustments. Telephone answering, equipment monitoring and after-hours labour each need their own scope. These starting points are requests for pricing. Coverage depends on a written site proposal.|Demandez la fréquence des visites, les délais, les pièces, plafonds, renouvellements et hausses. Distinguez la réponse téléphonique, la surveillance technique et le travail hors heures. Ces formules servent à demander un prix. La couverture dépend de l’offre écrite pour le site.']
 ]:[
 ['How do we handle an unknown notice date?|Comment traiter une date de préavis inconnue?',
 'Use the dates confirmed by the contract owner. Leave uncertain dates blank for review.|Reprenez les dates confirmées par le responsable du contrat. Laissez les autres à vérifier.',
 'Who handles the handover?|Qui coordonne le transfert?',
 'Building access, emergency call routing, the last service visit and the first new visit each need an agreed owner. Saving this checklist sends no cancellation or notice.|Attribuez la responsabilité des accès, des appels d’urgence et des dernières et premières visites. Aucun avis de résiliation n’est envoyé.']
 ]
}
export function decisionPage(id,ctx){
 const {t,link,crumb,photo,over,url}=ctx
 const [,,desc]=additions[id]
 const compare=id==='compare-contracts',life=id==='repair-or-modernize',switching=id==='switch'
 const headline={
   'compare-contracts':'Compare maintenance contracts.|Comparez les contrats d’entretien.',
   'repair-or-modernize':'Repair or modernize your elevator?|Réparer ou moderniser votre ascenseur?',
   switch:'Switch elevator maintenance providers|Changer de fournisseur d’entretien d’ascenseurs',
   'property-managers':'Property manager resources|Ressources des gestionnaires',
   'technical-library':'Elevator planning guides and drawings|Plans et fiches techniques d’ascenseurs',
   learning:'Elevator training and accessibility funding|Métiers de l’ascenseur et aides à l’accessibilité'
 }[id]
 const head=`<section class="decision-head"><div>${crumb}<h1>${t(headline)}</h1><p>${t(desc)}</p></div><div>${photo(id)}</div></section>`
 if(!compare&&!life&&!switching)return head+library(id,ctx)
 const how=decisionNotes(id)
 return head+`<section class="decision" data-decision="${id}" id="compare">
 <div class="decision-top">${over(t(life?'Five-year outlook · CAD|Prévisions sur cinq ans · CAD':compare?'Annual coverage · CAD|Couverture annuelle · CAD':'Contract handover|Transfert du contrat'))}
 <div>${compare?`<button class="under" data-example>${t('Try a four-car example|Exemple de quatre appareils')}</button>`:''}<button class="plan-reset" data-fresh>${i('modern')}${t('Reset|Réinitialiser')}</button></div></div>
 <div data-editor ${life?`data-finishes="${finishesForPlan}"`:''}></div>
 <div class="decision-finish"><div><p data-problem role="alert" hidden></p><p>${t('Saved in this tab. Review the scope and confirm availability and pricing in writing. No request is sent here.|Données conservées dans cet onglet. Confirmez la portée, les disponibilités et les prix par écrit. Aucun envoi ici.')} <a href="${url('privacy')}">${t('How we use your information|Utilisation de vos renseignements')}</a></p></div><div class="actions"><button class="under" data-sheet>CSV ${i('down')}</button><button class="under" data-paper>${t('Print / PDF|Imprimer / PDF')}</button><button class="button ink" data-proposal>${t(life?'Request this scope|Demander ces travaux':switching?'Request a transition review|Demander une transition':'Request this coverage|Demander cette couverture')} ${i('ne')}</button></div></div>
 <noscript>${t('Enable JavaScript for the live comparison or |Activez JavaScript pour comparer ou ')}<a class="under" href="${url('request')}">${t('prepare a request|préparez une demande')}</a>.</noscript></section>
 <section class="method decision-notes">${how.map(([q,a,topic,detail])=>`<h2>${t(q)}</h2><div><p>${t(a)}</p>${topic?`<h3>${t(topic)}</h3><p>${t(detail)}</p>`:''}</div>`).join('')}<h2>${t(life?'Budget for the work you selected|Prévoir le coût des travaux retenus':compare?'Prepare for your contract renewal|Préparer le renouvellement du contrat':'Plan the service handover|Préparer le transfert du service')}</h2><div class="actions">${(life?['capital-plan','quoted-repairs','interiors']:compare?['switch','maintenance-cost','national-contracts']:['compare-contracts','national-contracts','property-managers']).map(key=>key==='interiors'||key==='quoted-repairs'?link(key,key==='interiors'?'Design the cab|Concevoir la cabine':'Price a known repair|Chiffrer une réparation'):link(key)).join('')}</div></section>`
}

