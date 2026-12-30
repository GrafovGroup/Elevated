import {commercial,tools as workPages,ids as workIds} from './commercial.mjs'
import {info,companyPages} from './company.mjs'
import {requestEndpoint} from './formspree.mjs'
import {locations,locationInfo,cityOptions,areaLinks} from './locations.mjs'
import {regions,regionIds} from './markets.mjs'
import {questions} from './answers.mjs'
import {candidate,searchHead,sitemap,serviceName} from './search.mjs'
import {serviceHeadings} from './headings.mjs'
import {relatedHeadings} from './subheadings.mjs'
import {requestHeadings} from './section-headings.mjs'
import {guide} from './guide.mjs'
import {symbol,allBrands,fronts} from './concepts.mjs'
import {networks,photos} from './extended.mjs'
import {directory,groups,intake,specs} from './directory.mjs'
import {config,makeStudio,designFields} from './studio.mjs'
import {planner,checks} from './planner.mjs'
import {mkdirSync,writeFileSync,cpSync} from 'node:fs'
import {services,finishes} from './catalogue.mjs'
import {icon as i,maple} from './icons.mjs'
import {mkdtempSync,existsSync,renameSync,readFileSync} from 'node:fs'
const live=process.argv.includes('--release')
const dest=live?'release':'dist'
const root=mkdtempSync('.elevated-')
cpSync('assets',root+'/assets',{recursive:true,filter:file=>!file.split('/').some(part=>part.startsWith('.'))})
writeFileSync(root+'/assets/mark-1.svg',symbol().replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#dcbc8f'))
writeFileSync(root+'/assets/expand.svg',i('chev').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#805a28'))
const pages = Object.fromEntries(services.map(s=>[s.id,s]))
const slides=[
 ['lobby','installation','Commercial elevators|Ascenseurs commerciaux','Open bronze elevator in a dark stone lobby|Ascenseur en bronze ouvert dans un hall en pierre sombre'],
 ['home','home-elevators','Home elevators|Ascenseurs résidentiels','Glass home elevator beside an oak staircase|Ascenseur vitré près d’un escalier en chêne'],
 ['service','maintenance','Elevator maintenance|Entretien d’ascenseurs','Technician reviewing elevator equipment with a tablet|Technicien examinant le système de traction avec une tablette'],
 ['escalator','escalators','Escalators|Escaliers mécaniques','Escalators with illuminated handrails|Escaliers mécaniques aux rampes lumineuses']
]
const commercialSlides=[
 ['atrium','passenger-elevators','Passenger elevators|Ascenseurs de passagers','Glass elevators overlooking the Toronto skyline at dusk|Ascenseurs vitrés surplombant Toronto au crépuscule'],
 slides[2],
 ['lobby','modernization','Elevator modernization|Modernisation d’ascenseurs',slides[0][3]],
 slides[3]
]
const photo=(name,alt='',priority=false)=>`<img src="/assets/images/${name}.webp" alt="${alt}" ${priority?'fetchpriority="high"':'loading="lazy"'}>`
const routes=['',...Object.keys(pages),'request','locations',...Object.keys(regionIds),...workIds,...Object.keys(companyPages)]
function route(name,fr){
 const slug=fr?name.replace(/^locations(?=\/|$)/,'regions').replace('/british-columbia','/colombie-britannique').replace('/new-brunswick','/nouveau-brunswick').replace('/nova-scotia','/nouvelle-ecosse').replace('/prince-edward-island','/ile-du-prince-edouard').replace('/newfoundland-and-labrador','/terre-neuve-et-labrador').replace('/northwest-territories','/territoires-du-nord-ouest'):name
 return (fr?'/fr/':'/')+(name?slug+'/':'')
}
sitemap(routes.filter(candidate).map(id=>[route(id,false),route(id,true)]),root)
for (let fr of [false,true]){
const t=str=>str.split('|')[+fr]??str
const url=(name='',other=false)=>route(name,fr!==other)
const label=id=>t(pages[id].title)
const logo=`<a class="logo" href="${url()}" aria-label="Elevated — ${t('Home|Accueil')}">${allBrands}</a>`
const quote=t('Get a quote|Obtenir un prix')
function ask(id='',txt=quote,cls='button gold',symbol='ne',extra=''){
return `<a href="${url('request')}" data-service="${id}" ${extra} class="${cls}">${txt} ${symbol?i(symbol):''}</a>`}
const links=(ids,icons=false)=>ids.map(id=>`<a href="${url(id)}">${icons?i(pages[id].icon):''}${label(id)}</a>`).join('')
const products=['installation','home-elevators','accessibility','stairlifts','escalators','parts']
const support=['maintenance','repairs','modernization','interiors','consulting']
const more=['jobs','advertising','parts']
const areaLink=`<a href="${url('locations')}">${t('Service areas|Régions')}</a>`
const mega=(name,sections)=>`<details class="menu mega"><summary>${name} ${i('chev')}</summary><div>${sections.map(([heading,items])=>`<section><strong>${t(heading)}</strong>${links(items,true)}</section>`).join('')}</div></details>`
const dropdown=(name,ids)=>`<details class="menu"><summary>${name} ${i('chev')}</summary><div>${links(ids,true)}</div></details>`
const language=(id,compact=false)=>`<a class="lang" data-language href="${url(id,true)}" hreflang="${fr?'en':'fr'}" lang="${fr?'en':'fr'}" aria-label="${fr?'EN — English':'FR — Français'}">${i('globe')}${compact?t('FR|EN'):t('Français|English')}</a>`
const extraAlt={...photos,
  stair:'Upholstered stairlift on an oak staircase|Monte-escalier à siège rembourré dans un escalier en chêne',
  parts:'Elevator call buttons and roller assembly|Boutons d’appel et galet d’ascenseur',
  advert:'A portrait advertising screen inside a walnut elevator|Écran publicitaire vertical dans une cabine en noyer',
  accessibility:'Glass wheelchair platform lift beside lobby stairs|Plateforme pour fauteuil roulant près des marches du hall'
}
const over=txt=>`<div class="over">${txt}</div>`
const work=commercial({t,url,over,ask,photo,extraAlt})
const header=id=>`<a class="skip" href="#main">${t('Skip to content|Aller au contenu')}</a>
<header>${logo}
<nav id="nav" aria-label="${t('Main|Principal')}">
${mega(t('Products|Produits'),groups.slice(0,2))}
${mega('Services',groups.slice(2))}
<a href="${url('modernization')}">${t('Modernization|Modernisation')}</a>
<a href="${url('interiors')}">${t('Interiors|Design intérieur')}</a>
${areaLink}
<details class="menu work-menu"><summary>${t('Resources|Ressources')} ${i('chev')}</summary><div><a href="${url('about')}">${t('About Elevated|À propos')}</a>${work.toolsMenu}${links(more,true)}</div></details>
${ask('repairs',t('Request service|Demander un service'),'button outline mobile-action')}
${ask('',t('Get a quote|Demander une soumission'),'button gold mobile-action')}
</nav>
<div class="tools">${language(id,true)}${ask()}<button id="burger" aria-controls="nav" aria-expanded="false" aria-label="Menu">${i('menu')}${i('close')}</button></div></header>`
const footerGroup=(id,title,items)=>`<div role="navigation" aria-labelledby="foot-${id}"><div class="foot-label" id="foot-${id}">${t(title)}</div>${items}</div>`
const footer=id=>`<footer><div class="footmain"><div>${logo}<p>${t('Tell us where your building is in Canada. We’ll check equipment eligibility, service availability and timing.|Indiquez l’emplacement de votre immeuble au Canada. Nous vérifierons les appareils admissibles, la disponibilité du service et les délais.')}</p>${ask('',t('Contact Elevated|Joindre Elevated'),'under')}</div>
${footerGroup('products','Products|Produits',links(products.slice(0,5)))}${footerGroup('services','Services',links(support)+areaLink)}${footerGroup('industry','Industry|Industrie',work.toolsMenu+links(more)+language(id))}</div>
<div class="footbase">© ${new Date().getFullYear()} Elevated.ca <a href="${url('about')}">${t('About Elevated|À propos')}</a><a href="${url('privacy')}">${t('Privacy|Confidentialité')}</a><a href="${url('contact')}">${t('Contact|Contact')}</a><a href="#top">${t('Back to top|Haut de page')} ${i('up')}</a></div></footer>`
function hero(){
 const images=commercialSlides
 const intro=`
<div class="kicker">${maple}${t('Commercial elevator services|Services d’ascenseurs commerciaux')}</div>
<h1>${t('Keep your building<br><em>moving.</em>|Votre immeuble<br><em>en mouvement.</em>')}</h1>
<p>${t('Plan maintenance contracts and elevator modernization for one commercial building or a portfolio across Canada.|Planifiez l’entretien et la modernisation des ascenseurs d’un immeuble commercial ou d’un parc immobilier au Canada.')}</p>
<div class="actions"><a href="${url('compare-contracts')}" class="button gold">${t('Compare maintenance contracts|Comparer les contrats d’entretien')} ${i('ne')}</a><a href="${url('repair-or-modernize')}" class="button outline">${t('Repair or modernize?|Réparer ou moderniser?')} ${i('ne')}</a></div>
${ask('repairs',t('Request a non-emergency repair|Demander une réparation non urgente'),'under repair-link')}`
 return `<section class="hero commercial" aria-label="${t('Elevated solutions|Solutions Elevated')}" data-slide="0">
<div class="scenes">${images.map(([p,,,alt],ix)=>`<div class="scene ${p} ${ix?'':'current'}" aria-hidden="${!!ix}">${p==='atrium'?`<div class="lift-stage">${photo(p,t(alt),true)}<canvas aria-hidden="true" width="544" height="1024"></canvas></div>`:photo(p,t(alt),!ix).replace('src=', 'data-slide-src=')}</div>`).join('')}</div>
<div class="intro">${intro}</div>
<div class="slidebar">
<div class="controls js"><button data-shift="-1" aria-label="${t('Previous image|Image précédente')}">${i('prev')}</button><button data-shift="1" aria-label="${t('Next image|Image suivante')}">${i('next')}</button>
<button data-lift-motion hidden data-pause="${t('Pause elevator motion|Suspendre le mouvement des ascenseurs')}" data-play="${t('Start elevator motion|Animer les ascenseurs')}">${i('pause')}${i('play')}</button>
<span class="count">01</span><span class="track"><span></span></span><span class="total">04</span></div>
<div class="captions" aria-live="polite">${images.map(([,id,name],ix)=>`<a href="${url(id)}" ${ix?'hidden':''}>${t(name)}${i('ne')}</a>`).join('')}</div>
</div></section>`}
const tile=name=>{
 const width=['accessibility','advert','parts'].includes(name)?1254:1536
 return `<span class="photo-strip ${name}"><img src="/assets/images/${name}-720.webp" srcset="/assets/images/${name}-720.webp 720w, /assets/images/${name}.webp ${width}w" sizes="(max-width:760px) 94vw, (max-width:1120px) 46vw, 31vw" decoding="async" loading="lazy" alt="${t(extraAlt[name])}"></span>`
}
const solutions=directory({t,url,label,pages,over,ask,tile})
const modernization=`<section class="feature dark"><div class="visual machine">${photo('machine',t(photos.machine))}</div>
<div class="story">${over(t('Modernization|Modernisation'))}<h2>${t('When is it time to upgrade?|Quand moderniser votre ascenseur?')}</h2>
<p>${t('When the same problems keep coming back, compare the cost of another repair with the benefits of replacing aging equipment.|Lorsque les mêmes pannes se répètent, comparez le coût d’une autre réparation aux avantages d’un remplacement.')}</p>
<div class="questions">
${[['Long waits at peak hours|Longues attentes aux heures de pointe','Check when queues form. Reviewing dispatch settings and traffic patterns can help separate control issues from capacity limits.|Repérez les heures où des files se forment. L’analyse des commandes et de l’achalandage aide à distinguer les problèmes de répartition et de capacité.'],['Recurring door faults|Pannes de portes récurrentes','Group recent service calls by landing and car to see whether the same operator or landing door keeps interrupting service.|Regroupez les interventions par étage et par cabine pour repérer les pannes répétées d’un mécanisme ou d’une porte palière.'],['Parts becoming harder to find|Pièces difficiles à trouver','List components with long lead times. A phased replacement plan can prioritize the ones most likely to extend the next outage.|Dressez la liste des pièces aux longs délais de livraison. Un plan par étapes permet de prioriser celles qui risquent de prolonger une panne.']].map(([q,a])=>`<details><summary>${t(q)}${i('plus')}</summary><p>${t(a)}</p></details>`).join('')}</div>
<a href="${url('modernization')}" class="under">${t('Explore modernization|Découvrir la modernisation')} ${i('ne')}</a></div></section>`
const studio=makeStudio(t,ask,over)
const industry=`<section class="block industry" id="industry">${over(t('Industry|Industrie'))}<h2>${t('Beyond the ride.|Au-delà du trajet.')}</h2><div>${more.map((id,ix)=>`<a href="${url(id)}">${tile(pages[id].photo)}<h3>${label(id)} ${i('ne')}</h3><p>${t(['Explore technical, design and project roles.|Explorez les postes en technique, en design et en gestion.','Plan a campaign or host a screen in your building.|Planifiez une campagne ou accueillez un écran.','Request pricing for a specific part or accessory.|Obtenez un prix pour une pièce ou un accessoire.'][ix])}</p></a>`).join('')}</div></section>`
const home=fronts({t,url,label,ask,photo,over,hero,pages})+work.shortcuts+solutions+modernization+areaLinks(t,url,over)+studio+industry

const options=(pairs)=>pairs.map(([key,value])=>`<option value="${key}">${t(value)}</option>`).join('')
const board=`<section class="block board" id="board"><h2>${t('No current openings|Aucun poste à pourvoir')}</h2>
<p>${t('Check back for confirmed opportunities. To explore training and apprenticeship routes, visit our learning centre.|Revenez pour consulter les postes confirmés. Pour en savoir plus sur les formations et l’apprentissage, consultez notre centre de ressources.')}</p>
<div class="actions"><a class="button ink" href="${url('learning')}">${t('Explore training|Consulter les formations')} ${i('ne')}</a>${ask('jobs',t('Job board enquiries|Questions sur les offres'),'under','ne','data-opt="2"')}</div></section>`
const adPreview=`<div class="ad-preview"><div>${photo('advert',t(extraAlt.advert),true)}<img alt="${t('Your artwork|Votre visuel')}" id="poster" hidden></div>
<div class="art-controls js"><label class="button outline">${i('plus')}${t('Try your artwork|Essayer mon visuel')}<input type="file" accept="image/png,image/jpeg,image/webp" id="art"></label><button id="reset-ad" hidden>${t('Remove|Retirer')}</button>
<small>${t('Portrait JPG, PNG or WebP · 8 MB max. Your image stays on this device and clears when you leave this page.|JPG, PNG ou WebP vertical · 8 Mo max. Votre image reste sur cet appareil et s’efface à la sortie de la page.')}</small><span role="status"></span></div></div>`
function detail(s){
let {id,photo:pic,group,desc,opts,note}=s
let cta=id==='jobs'?t('Check openings|Consulter les postes'):id==='interiors'?t('Design your cab in 3D|Créer votre cabine en 3D'):id==='repairs'?t('Request service|Demander un service'):quote
let related=({stairlifts:['accessibility','home-elevators'],accessibility:['stairlifts','home-elevators'],installation:['home-elevators','accessibility'],modernization:['interiors','consulting'],interiors:['modernization','advertising'],maintenance:['repairs','modernization'],repairs:['maintenance','parts']})[id]||['maintenance','installation']
const relatedAreas=networks.filter(set=>set.includes(id)).flat().filter(other=>other!==id)
if(relatedAreas.length)related=[...new Set([...relatedAreas,...related])].slice(0,5)
return `<section class="detail">
<div class="story"><div class="crumb" role="navigation" aria-label="${t('Breadcrumb|Fil d’Ariane')}"><a href="${url()}">${t('Home|Accueil')}</a>${i('next')}<span>${label(id)}</span></div>
<h1>${serviceHeadings[id]?.[fr?'fr':'en']??serviceName(s,t)}</h1><p>${t(desc)}</p>
${id==='jobs'||id==='interiors'?`<a class="button gold" href="#${id==='jobs'?'board':'studio'}">${cta}${i('down')}</a>`:ask(id,cta)}${work.detailCta(id)}</div>
${id==='advertising'?adPreview:`<div class="visual ${pic}">${photo(pic,t(extraAlt[pic]??slides.find(([p])=>p===pic)?.[3]??finishes.find(([p])=>p===pic)[2]),true)}</div>`}</section>
${id==='jobs'?board:`${id==='interiors'?makeStudio(t,ask,over,true):id==='modernization'?planner(t,over,ask):''}
${id==='monitoring'?work.report():''}
${id==='interiors'?`<div class="cab-compare"><a class="under" href="${url('repair-or-modernize')}">${t('Include these finishes in a modernization plan|Inclure ces finitions dans un plan de modernisation')} ${i('ne')}</a></div>`:''}
${guide(id,t,ask,label,over)}
${questions(id,t,ask,over)}
<section class="block scope"><div>${over(t('Plan your request|Votre demande'))}<h2>${t(requestHeadings[id])}</h2><p>${t(note)}</p></div>
<div>${opts.map((v,n)=>ask(id,t(v),'option','ne',`data-opt="${n}"`)).join('')}</div></section>`}
<aside class="related" aria-labelledby="related-title">${id==='jobs'?`<strong id="related-title">${t('Related solutions|À découvrir')}</strong>`:`<h3 id="related-title">${t(relatedHeadings[id])}</h3>`}${links(related,true)}<a href="${url()}#${group?'solutions':'industry'}">${i('prev')}${t(group?'All solutions|Toutes les solutions':'Industry|Industrie')}</a>${areaLink}</aside>`}
const select=(key,title,values,required=false)=>`<label>${t(title)}<select name="${key}" ${required?'required':''}>${options(values)}</select></label>`
const purpose=services.map(s=>`<div data-purpose="${s.id}" hidden>${select(s.id,t('Focus|Priorité'),[['','To discuss|À discuter'],...s.opts.map((o,j)=>[j,o])])}
${specs(s.id,t,select)}${work.attachment(s.id)}
${s.id==='interiors'?designFields(t,select,url):''}
${s.id==='modernization'?checks(t,'plan-'):''}
<p class="hint">${t(s.note)}</p></div>`).join('')
const request=`<section class="request"><div class="story">${over('Elevated')}<h1>${t('Your request.|Votre demande.')}</h1><p>${t('Tell us what you need and where. We’ll use the location to check service availability and the scope to prepare next steps.|Précisez vos besoins et le lieu. Nous pourrons vérifier la disponibilité du service et planifier les prochaines étapes.')}</p>
<p class="preview">${t('For an active outage, use the service contact in your agreement. This form cannot dispatch emergency assistance.|Pour une panne en cours, utilisez les coordonnées de service de votre contrat. Ce formulaire ne déclenche aucune intervention d’urgence.')}</p>
<a class="back" href="${url('contact')}">${t('Use the short contact form|Utiliser le formulaire abrégé')} ${i('ne')}</a>
<a class="back" href="${url()}#solutions">${i('prev')}${t('Explore solutions|Nos solutions')}</a></div>
<form class="js" method="dialog" id="inquiry" autocomplete="on" aria-labelledby="details-title">
<div id="edit"><h2 id="details-title">${t('Request details|Détails de la demande')}</h2>
${select('service','What do you need?|Que recherchez-vous?',[['','Select a service|Choisir un service'],...services.map(s=>[s.id,s.title]),['other','Other enquiry|Autre demande']],true)}
${purpose}
${intake(t,select)}
<div class="pair"><label>${t('City or town|Municipalité')}<input required name="city" list="request-cities" autocomplete="address-level2" maxlength="80" pattern=".*\\S.*"></label>
${select('province','Province or territory|Province ou territoire',[['','Select|Choisir'],...Object.keys(regions).sort().map(k=>[k,regions[k][1]])],true)}</div>
<datalist id="request-cities">${cityOptions(t)}</datalist>
<label>${t('Additional details (optional)|Précisions (facultatif)')}<textarea rows="3" name="details" maxlength="3000"></textarea></label>
<div class="pair"><label>${t('Full name|Nom complet')}<input name="person" autocomplete="name" required maxlength="100" pattern=".*\\S.*"></label>
<label>${t('Email address|Courriel')}<input name="email" autocomplete="email" required type="email" maxlength="200"></label></div>
<p class="hint js">${t('Your draft stays in this tab. On the next screen you can edit, save a copy or send it to Elevated through Formspree.|Votre brouillon reste dans cet onglet. À l’étape suivante, vous pourrez le modifier, en conserver une copie ou l’envoyer à Elevated par Formspree.')}</p>
<p class="hint notice">${t('Please omit passenger names, access codes and sensitive records. Read our|Omettez les noms de passagers, les codes d’accès et les dossiers sensibles. Consultez notre')} <a href="${url('privacy')}">${t('privacy notice|avis de confidentialité')}</a>.</p>
<button type="submit" class="button ink js">${t('Review request|Vérifier la demande')} ${i('next')}</button>
</div></form>
<div class="request-fallback"><h2>${t('Send a short inquiry|Envoyer une courte demande')}</h2><p>${t('The full planner needs JavaScript. You can still use our contact form.|Le planificateur complet requiert JavaScript. Vous pouvez utiliser notre formulaire de contact.')}</p><a class="under" href="${url('contact')}">${t('Contact Elevated|Contacter Elevated')} ${i('ne')}</a></div>
<form id="review" action="${live?requestEndpoint:'#'}" ${live?'':'data-preview'} method="post" hidden aria-labelledby="review-title">
<h2 tabindex="-1" id="review-title">${t('Review your request|Vérifiez votre demande')}</h2>
<p id="send-success" role="status" data-fs-success hidden>${t('Thank you. Your request was submitted to Elevated through Formspree. Service availability and timing still need confirmation.|Merci. Votre demande a été transmise à Elevated par Formspree. La disponibilité du service et les délais restent à confirmer.')}</p>
<dl></dl>
${live?'':`<p class="preview-only">${t('Private preview. Delivery is disabled.|Aperçu privé. Envoi désactivé.')}</p>`}
<p id="send-note">${t('Send the details above, including any planning brief, to Elevated through Formspree. You can also keep a copy without sending.|Envoyez ces renseignements à Elevated par Formspree, y compris toute fiche de planification ci-dessus. Vous pouvez aussi conserver une copie sans l’envoyer.')}</p>
<p id="send-error" tabindex="-1" role="alert" data-fs-error hidden></p>
<div class="actions"><button type="button" id="correct" class="under">${i('prev')}${t('Edit|Modifier')}</button>
<button type="button" id="save" class="under">${t('Save a copy|Enregistrer une copie')} ${i('down')}</button>
<button type="submit" id="send" class="button ink" data-fs-submit-btn aria-describedby="send-note" disabled><span>${live?t('Send request|Envoyer la demande'):t('Preview only|Aperçu seulement')}</span> ${i('ne')}</button></div>
<p role="status" id="copy-status"></p><button type="reset" form="inquiry" id="clear">${t('Clear this request|Effacer la demande')}</button>
<button type="button" id="forget">${t('Erase all saved plans in this tab|Effacer tous les plans de cet onglet')}</button>
</form></section>`
for(const id of routes) {
const local=id==='locations'||regionIds[id]
const tool=workPages[id]
const geo=companyPages[id]?{title:t(companyPages[id][0]),description:t(companyPages[id][1]),image:'lobby'}:local?locationInfo(id,t):tool?{title:t(tool[1]),description:t(tool[2]),image:tool[3]}:null
const title=geo?.title??(id==='request'?t('Elevator service and quote requests|Demandes de service et de prix'):id?serviceName(pages[id],t):t('Commercial Elevator Supply & Service in Canada|Ascenseurs commerciaux et entretien au Canada'))
const description=geo?.description??(pages[id]?t(pages[id].desc):id==='request'?t('Prepare an elevator service or project request. Review your equipment, location and contact details, then send your request or save a copy.|Préparez votre demande de service ou de projet. Vérifiez votre équipement, votre localité et vos coordonnées avant d’envoyer la demande ou d’en conserver une copie.'):t('Plan commercial elevator maintenance, repairs, modernization and installation in Canada. Compare passenger and freight elevators, escalators and accessibility lifts.|Planifiez l’entretien, la réparation, la modernisation et l’installation d’ascenseurs au Canada. Comparez monte-charges, escaliers mécaniques et plateformes.'))
let path=root+url(id)
mkdirSync(path,{recursive:true})
writeFileSync(path+'index.html',`<!doctype html>
<html lang="${fr?'fr':'en'}-CA" class="nojs" data-layout="commercial" data-logo="1"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${searchHead({live,id,fr,t,url,title,description,image:geo?.image||pages[id]?.photo||'atrium',service:pages[id]})}
<link rel="stylesheet" href="/assets/areas.css">
<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/geist.woff2">
${!id?'<script src="/assets/atrium.js" defer></script>':''}
<script src="/assets/identity.js"></script><link rel="stylesheet" href="/assets/style.css"><link rel="stylesheet" href="/assets/launch.css"><link rel="stylesheet" href="/assets/concepts.css"><link rel="stylesheet" href="/assets/emblem.css">${['','interiors','request'].includes(id)?`<link rel="stylesheet" href="/assets/studio.css"><script src="/assets/cabin.js" defer></script><script src="/assets/room.js" defer></script><script src="/assets/ride.js" defer></script><script src="/assets/look.js" defer></script><script src="/assets/designer.js" data-config="${config}" defer></script>`:''}<link rel="stylesheet" href="/assets/commercial.css"><link rel="stylesheet" href="/assets/decisions.css">${id==='request'?'<script src="/assets/vendor/formspree-ajax-1.1.5.js" defer></script><script src="/assets/delivery.js" defer></script>':''}<script src="/assets/site.js" defer></script>${tool||id==='request'||id==='monitoring'?'<script src="/assets/library.js" defer></script><script src="/assets/decisions.js" defer></script><script src="/assets/commercial.js" defer></script>':''}</head>
<body id="top" class="${id?'inner':'front'}">${header(id)}
<main id="main">${!id?home:companyPages[id]?info({id,t,url,over,photo,i,live}):tool?work.render(id):local?locations({id,t,url,label,ask,over,photo,extraAlt,services}):id==='request'?request:detail(pages[id])}</main>${footer(id)}</body></html>`)
}
}
writeFileSync(root+'/robots.txt',live?'User-agent: *\nAllow: /\nSitemap: https://elevated.ca/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
if(live){
 writeFileSync(root+'/.htaccess',readFileSync('whc.conf'))
 // WHC's web server resolves ErrorDocument by directory.
 writeFileSync(root+'/fr/.htaccess','ErrorDocument 404 /fr/404.html\n')
}
for(const [prefix,lang] of [['','en'],['/fr','fr']]){
 const fr=lang==='fr',base=prefix+'/'
 writeFileSync(root+prefix+'/404.html',`<!doctype html><html lang="${lang}-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${fr?'Page introuvable':'Page not found'} — Elevated</title><meta name="robots" content="noindex,follow"><link rel="stylesheet" href="/assets/style.css"><link rel="stylesheet" href="/assets/launch.css"></head><body><main class="missing"><a class="logo" aria-label="Elevated" href="${base}">${allBrands}</a><div>404</div><h1>${fr?'Page introuvable':'Page not found'}</h1><p>${fr?'Retrouvez un service ou reprenez votre comparaison.':'Find a service or return to your comparison.'}</p><div class="actions"><a class="button gold" href="${base}">${fr?'Accueil':'Home'}</a><a class="button outline" href="${base}compare-contracts/">${fr?'Comparer les contrats':'Compare contracts'}</a><a class="under" href="${fr?'/':'/fr/'}">${fr?'English':'Français'}</a></div></main></body></html>`)
}
if(existsSync(dest)){
 mkdirSync('private/builds',{recursive:true})
 renameSync(dest,'private/builds/'+dest+'-'+Date.now())
}
renameSync(root,dest)
console.log(routes.length*2+' pages built')

