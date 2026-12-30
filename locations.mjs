import {cityTopics as exampleTopics} from './subheadings.mjs'
import {coverageFields,localPlanning} from './coverage.mjs'
import {cities,regions,localId,regionIds,briefs,displayCity,aliases} from './markets.mjs'
import {icon as i} from './icons.mjs'

const codes=Object.keys(regions)
const top=code=>briefs[code].flatMap(([names])=>names.split(' / ')).slice(0,3)
// Describe the examples in the regional planning cards, not a coverage promise.
const cityTopics={
 BC:'Building access during elevator work|Accès aux immeubles pendant les travaux',
 AB:'Passenger traffic and equipment upkeep|Achalandage et entretien des appareils',
 SK:'Passenger information and project planning|Information aux passagers et préparation des projets',
 MB:'Replacing and maintaining older elevators|Remplacement et entretien des ascenseurs existants',
 ON:'Elevator projects by building type|Projets d’ascenseurs par type d’immeuble',
 QC:'Coordinating work in occupied buildings|Travaux dans les immeubles occupés',
 NB:'Planning for goods and passenger access|Accès des passagers et transport de marchandises',
 NS:'Planning service visits and repairs|Préparer les visites d’entretien et les réparations',
 NL:'Tracking faults and planning maintenance|Suivi des pannes et planification de l’entretien',
 PE:'Scheduling a hotel cab renovation|Planifier la rénovation d’une cabine d’hôtel',
 YT:'Ordering parts for several buildings|Commander des pièces pour plusieurs immeubles',
 NT:'Preparing for a maintenance visit|Préparer une visite d’entretien',
 NU:'Planning equipment delivery and access|Prévoir la livraison et l’accès au chantier'
}
export function locationInfo(id,t){
 const code=regionIds[id]
 if(!code)return {
   title:t('Elevator Services by City in Canada|Services d’ascenseurs par ville au Canada'),
   heading:t('Elevator service<br>by city.|Services d’ascenseurs<br>par ville.'),
   description:t('Find your city or province to plan elevator maintenance, repairs, modernization or installation. Confirm availability for your building and equipment.|Trouvez votre ville ou votre province pour planifier l’entretien, la réparation, la modernisation ou l’installation d’un ascenseur. Précisez votre équipement.')
 }
 const [,name,article]=regions[code]
 const heading=t('Elevator services in |Services d’ascenseurs ')+t(name.split('|')[0]+'|'+article)
 const list=top(code).map(city=>displayCity(city,t)).join(', ')
 return {title:heading,heading,description:t('Plan elevator maintenance, repairs and installation in |Planifiez l’entretien, la réparation et l’installation d’ascenseurs ')+t(name.split('|')[0]+'|'+article)+'. '+list+'. '+t('Check availability by site.|Vérifiez la disponibilité par site.')}
}
export function cityOptions(t,code){
 return (code?[code]:codes).map(k=>cities[k].map(s=>`<option data-province="${k}" value="${displayCity(s,t)}" label="${k}"></option>`).join('')).join('')
}
const actionText=t=>t('Plan a request|Préparer une demande')
export function locations({id,t,url,label,ask,over,photo,services}){
 const code=regionIds[id], info=locationInfo(id,t)
 const [,,,,authority,authorityUrl,brief]=regions[code]||[]
 const sourceLang=authorityUrl?.includes('|')?t('en|fr'):code==='QC'?'fr':'en'
 const here=key=>t(regions[key][1])
 const search=t('Search by city or province|Rechercher une ville ou une province')
 const note=t('We confirm availability, timing and travel costs for each site after reviewing your equipment and location.|Nous confirmons la disponibilité, les délais et les frais de déplacement pour chaque site après étude de votre équipement et de votre emplacement.')
 const crumb=`<nav class="crumb" aria-label="${t('Breadcrumb|Fil d’Ariane')}"><a href="${url()}">${t('Home|Accueil')}</a>${i('next')}${code?`<a href="${url('locations')}">${t('Service areas|Régions')}</a>${i('next')}<span>${here(code)}</span>`:`<span>${t('Service areas|Régions')}</span>`}</nav>`
 const place=(k,city)=>`<a data-place="${k}" data-city="${displayCity(city,t)}" data-alias="${aliases[city]||''}" href="${code?'':url(localId(k))}#project">${displayCity(city,t)}${i('next')}</a>`
 const hero=`<section class="detail location-head"><div class="story">${crumb}
 <h1>${info.heading}</h1><p>${code?t(brief):t('Choose a city to plan elevator maintenance, repairs, modernization or a new installation. We’ll confirm whether we can serve your building.|Choisissez une ville pour planifier l’entretien, la réparation, la modernisation ou l’installation d’un ascenseur. Nous vérifierons si nous pouvons desservir votre immeuble.')}</p>
 ${code?`<a class="under" href="#directory">${t('Browse communities|Parcourir les localités')} ${i('down')}</a>`:`<label class="location-search js">${i('search')}<input type="search" aria-label="${search}" placeholder="${search}" data-find-city maxlength="80" autocomplete="off"></label><div class="nearby" data-suggest></div>`}
 </div><div class="visual">${photo(id)}</div></section>`
 if(!code)return hero+`<section class="block area-list">
 <div class="area-title"><h2>${t('Provinces and territories|Provinces et territoires')}</h2><span data-city-results role="status"></span></div>
 <div class="area-groups">${codes.map(k=>`<section class="area-group" data-region="${k}" data-terms="${regions[k][1]} ${k}">
 <h3><a href="${url(localId(k))}"><span>${here(k)} <small>· <span data-region-count>${cities[k].length}</span> ${t('communities|localités')}</small></span> ${i('next')}</a></h3>
 <div>${top(k).map(s=>place(k,s)).join('')}</div>
 <details><summary>${t('More communities|Autres localités')} ${i('plus')}</summary><div>${cities[k].filter(s=>!top(k).includes(s)).map(s=>place(k,s)).join('')}</div></details>
 </section>`).join('')}</div>
 <div class="area-other"><div><h3>${t('Can’t find your community?|Votre localité ne figure pas dans la liste?')}</h3><p>${t('Enter any Canadian city or town in your request. |Indiquez toute autre municipalité canadienne dans votre demande. ')}${note}</p></div>${ask('',actionText(t),'button ink')}</div>
 <details class="area-sources"><summary>${t('How did we choose these locations?|Comment avons-nous sélectionné les localités?')} ${i('plus')}</summary>
 <p>${t('We included the main communities in Canada’s metropolitan areas and census agglomerations, municipalities with at least 25,000 residents, every provincial and territorial capital and selected smaller communities.|La liste comprend les principales localités des régions métropolitaines et des agglomérations de recensement du Canada, les municipalités d’au moins 25 000 habitants, les capitales provinciales et territoriales et certaines petites localités.')}</p>
 <p>${t('Adapted from Statistics Canada, population estimates, tables|Adapté de Statistique Canada, estimations démographiques, tableaux')}
 <a rel="noreferrer" hreflang="${t('en|fr')}" href="https://www150.statcan.gc.ca/t1/tbl1/${t('en/tv.action|fr/tv.action')}?pid=1710014801">17-10-0148-01</a> ${t('and|et')}
 <a rel="noreferrer" hreflang="${t('en|fr')}" href="https://www150.statcan.gc.ca/t1/tbl1/${t('en/tv.action|fr/tv.action')}?pid=1710015501">17-10-0155-01</a>, ${t('July 1, 2025. This does not constitute an endorsement by Statistics Canada of this product.|1ᵉʳ juillet 2025. Cela ne constitue pas une approbation de ce produit par Statistique Canada.')}</p></details>
 </section>`
 const city=t('City or community|Ville ou localité')
 return hero+`<section class="project-pick" id="project" data-region-code="${code}" aria-label="${actionText(t)}">
 <label class="js">${city} · ${code}<input data-project-city list="local-list" placeholder="${t('e.g. |Ex. ')}${displayCity(top(code)[0],t)}" maxlength="80" autocomplete="off"></label><datalist id="local-list">${cityOptions(t,code)}</datalist>
 <label class="js">${t('What do you need?|Que recherchez-vous?')}<select data-project-service><option value="">${t('Choose a service|Choisir un service')}</option>${services.filter(s=>s.id!=='jobs').map(s=>`<option value="${s.id}">${label(s.id)}</option>`).join('')}</select></label>
 ${ask('',actionText(t),'button ink','next','data-local-request')}
 ${coverageFields(t,true)}<p>${note}</p></section>
 ${localPlanning(code,t,url,i)}
 <section class="block market-notes">
 ${over(here(code))}<h2>${t(cityTopics[code])}</h2>
 <div class="market-grid">${briefs[code].map(([cities,id,copy])=>`<article><h3>${cities.split(' / ').map(name=>displayCity(name,t)).join(' / ')} <span>· ${t(exampleTopics[cities])}</span></h3><p>${t(copy)}</p>
 <a href="${url(id)}" class="under">${label(id)} ${i('next')}</a></article>`).join('')}</div>
 ${authorityUrl?`<div class="authority"><p>${t('Where can I find local elevator information?|Où trouver les renseignements officiels sur les ascenseurs?')}</p><a href="${t(authorityUrl)}" hreflang="${sourceLang}" class="under" rel="noreferrer">${t(authority)} ${i('next')}</a></div>`:''}
 </section>
 <section class="block community" id="directory"><div class="area-title"><h2>${t('Communities in '+here(code)+'|Localités '+regions[code][2])}</h2><a href="${url('locations')}" class="under">${t('All regions|Toutes les régions')} ${i('next')}</a></div>
 <div class="community-list">${cities[code].map(city=>place(code,city)).join('')}</div>
 <p>${t('For any other community, type its name in the |Pour toute autre localité, saisissez son nom dans le ')}<a class="under" href="#project">${t('city field|champ de localité')}</a>.</p>
 </section>`
}
export function areaLinks(t,url,over){
 return `<section class="block national">${over(t('Service areas|Régions'))}<div class="area-title"><h2>${t('Where is your building?|Où se situe votre immeuble?')}</h2><a class="under" href="${url('locations')}">${t('Find a city|Trouver une ville')} ${i('next')}</a></div><div>${codes.map(k=>`<a href="${url(localId(k))}">${t(regions[k][1])} ${i('next')}</a>`).join('')}</div></section>`
}
