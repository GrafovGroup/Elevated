export const priorities=[
 ['wait','Long waits|Longues attentes','Peak traffic and dispatch|Achalandage et répartition','Track queues by floor and time of day. Compare how the cars are dispatched with the number of people arriving at peak times.|Notez les files par étage et par heure. Comparez la répartition des cabines à l’achalandage aux heures de pointe.'],
 ['doors','Door faults|Pannes de portes','Recurring door repairs|Réparations répétées des portes','Group door calls by car and landing. Compare the cost of repeat visits with a targeted operator or landing door upgrade.|Regroupez les pannes par cabine et par étage. Comparez le coût des interventions à celui d’une mise à niveau du mécanisme ou de la porte palière.'],
 ['parts','Obsolete parts|Pièces désuètes','Replacement lead times|Délais de remplacement','List discontinued components and replacement lead times. Ask for a staged equipment plan with a separate budget for each phase.|Dressez la liste des composants abandonnés et des délais de remplacement. Demandez un budget pour chaque étape du projet.'],
 ['cab','Worn interiors|Cabines usées','Cab finishes and downtime|Finitions et temps d’arrêt','Separate cosmetic work from equipment costs. Plan wall, lighting and flooring work during the same outage where possible.|Distinguez le coût des finis de celui des appareils. Si possible, regroupez les travaux de revêtement et d’éclairage pendant un même arrêt.']
]
export function checks(t,name){
return `<fieldset class="checks"><legend>${t('Project priorities (optional)|Priorités du projet (facultatif)')}</legend>
${priorities.map(([key,label])=>`<label><input type="checkbox" name="${name+key}" value="1" data-issue="${key}">${t(label)}</label>`).join('')}</fieldset>`
}
export function planner(t,over,ask){
return `<section class="block planner js">
<div>${over(t('Modernization planner|Plan de modernisation'))}<h2>${t('Which problems should you tackle first?|Quels problèmes régler en priorité?')}</h2>
<p>${t('Choose the issues you’ve noticed. Bring this checklist to your next project meeting or include it in your request.|Indiquez les difficultés constatées. Apportez la liste à votre prochaine réunion ou ajoutez-la à votre demande.')}</p>
${checks(t,'plan-')}</div>
<div class="plan-output" aria-live="polite"><h3>${t('Your project checklist|Votre liste de préparation')}</h3>
<ul><li><h4>${t('Records to gather|Documents à réunir')}</h4>${t('Gather the equipment age, recent service records and any planned shutdown dates.|Rassemblez les dates d’installation, les fiches d’entretien récentes et les dates d’arrêt prévues.')}</li>
${priorities.map(([key,,topic,copy])=>`<li data-step="${key}" hidden><h4>${t(topic)}</h4>${t(copy)}</li>`).join('')}</ul>
${ask('modernization',t('Discuss my plan|Discuter de mon projet'),'button ink')}</div></section>`
}

