import {icon as i} from './icons.mjs'
import {emblem,original} from './emblem.mjs'
export const symbol=()=>emblem
export const allBrands=`<span class="identity id-1">${original()}</span>`
export const buildings=[
 ['office','Office or mixed use|Bureaux ou usage mixte','passenger-elevators','destination-dispatch','access-control'],
 ['condo','Condo or apartment|Immeuble résidentiel','maintenance','interiors','modernization'],
 ['public','School or public space|École ou lieu public','accessibility','lula-elevators','automatic-doors'],
 ['care','Healthcare or senior living|Santé ou résidence pour aînés','passenger-elevators','communications','maintenance'],
 ['hotel','Hotel or restaurant|Hôtel ou restaurant','interiors','dumbwaiters','freight-elevators'],
 ['warehouse','Industrial or warehouse|Industrie ou entrepôt','freight-elevators','material-lifts','maintenance'],
 ['transport','Retail or transit|Commerce ou transport','escalators','moving-walks','monitoring'],
 ['home','Private home|Maison privée','home-elevators','through-floor-lifts','stairlifts']
]

// Use the same property keys as the editable request. No facility is assumed on first visit.
const facilityLinks=[
 ['','Select facility type|Choisir le type de bâtiment','maintenance','modernization','installation'],
 ...buildings.map(([key,name,...ids])=>[key,name,...(key==='office'?['maintenance','destination-dispatch','access-control']:ids)])
]
const taskNames={
 maintenance:'Maintenance|Entretien',modernization:'Modernization|Modernisation',installation:'New installation|Installation',
 'access-control':'Access control|Contrôle d’accès',interiors:'Cab renovations|Rénovation de cabines',
 'through-floor-lifts':'Through-floor lifts|Élévateurs traversants',
 accessibility:'Accessibility lifts|Plateformes élévatrices',communications:'Cab communications|Communication en cabine',
 escalators:'Escalators|Escaliers mécaniques',monitoring:'Remote monitoring|Télésurveillance'
}
function facilities({t,url,label,pages}){
 const link=id=>`<a href="${url(id)}">${i(pages[id].icon)}<span>${taskNames[id]?t(taskNames[id]):label(id)}</span>${i('ne')}</a>`
 return `<section class="facilities" id="facilities" aria-label="${t('Services by facility|Services par bâtiment')}">
 <label class="js"><span>${t('Your facility|Votre bâtiment')}</span>
 <select data-building>${facilityLinks.map(([key,name])=>`<option value="${key}">${t(name)}</option>`).join('')}</select>${i('chev')}</label>
 <div aria-live="polite" aria-atomic="true">${facilityLinks.map(([key,,...ids])=>`<div data-matches="${key}" ${key?'hidden':''}>${ids.map(link).join('')}</div>`).join('')}</div>
 </section>`
}
export function fronts({t,url,label,hero,pages}){
 return hero()+facilities({t,url,label,pages})
}
