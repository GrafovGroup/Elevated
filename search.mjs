import {writeFileSync} from 'node:fs'
import {structuredData} from './structured-data.mjs'
import {descriptions} from './descriptions.mjs'
import {titles} from './titles.mjs'
const origin='https://elevated.ca'
const absolute=path=>origin+path
const pageNames={
 maintenance:'Elevator maintenance plans in Canada|Contrats d’entretien d’ascenseurs au Canada',
 repairs:'Elevator repair & troubleshooting|Réparation et dépannage d’ascenseurs',
 installation:'Commercial elevator installation|Installation d’ascenseurs commerciaux',
 modernization:'Elevator modernization & retrofit planning|Modernisation et mise à niveau d’ascenseurs',
 interiors:'Elevator cab design & renovations in 3D|Design 3D et rénovation de cabines d’ascenseur',
 parts:'Elevator parts & accessories in Canada|Pièces et accessoires d’ascenseurs au Canada',
 'home-elevators':'Home elevators in Canada|Ascenseurs résidentiels au Canada',
 'door-modernization':'Elevator door operators & upgrades|Modernisation des portes d’ascenseur',
 'destination-dispatch':'Elevator destination dispatch systems|Répartition des ascenseurs par destination',
 'access-control':'Elevator access control systems|Contrôle d’accès aux ascenseurs',
 monitoring:'Remote elevator monitoring|Télésurveillance des ascenseurs',
 communications:'Elevator communications & displays|Communications et affichage en ascenseur',
 testing:'Elevator testing & inspection support|Essais et suivi d’inspection des ascenseurs',
 'hydraulic-modernization':'Hydraulic elevator modernization|Modernisation d’ascenseurs hydrauliques',
 'traction-modernization':'Traction elevator modernization|Modernisation d’ascenseurs à traction',
 escalators:'Escalator installation, service & repair|Installation et entretien d’escaliers mécaniques'
}
export const serviceName=(service,t)=>t(pageNames[service.id]||service.title)
export const candidate=id=>!['jobs','request'].includes(id)
// The unprefixed English page is also the fallback for unmatched locales.
// Use the same pair for both HTML pages and both sitemap entries.
function alternates(en,fr){
 return [['en-CA',absolute(en)],['fr-CA',absolute(fr)],['x-default',absolute(en)]]
}
const escape=text=>text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
export function searchHead({live,id,fr,t,url,title,description:summary,image,service,main}){
 const locale=fr?'fr':'en'
 const description=descriptions[id]?.[locale]??summary
 const current=url(id),translation=url(id,true)
 const page=absolute(current)
 const links=!candidate(id)?[]:fr?alternates(translation,current):alternates(current,translation)
 const alternateTags=links.map(([code,href])=>`<link rel="alternate" hreflang="${code}" href="${href}">`).join('')
 const lang=fr?'fr-CA':'en-CA'
 const name=(titles[id]?.[locale]??title)+' — Elevated'
 const photo=absolute('/assets/images/'+image.file+'.webp')
 const data=structuredData({id,t,url,absolute,page,lang,name,title,description,photo,image,service,main,indexable:candidate(id)})
 const graph=JSON.stringify(data).replaceAll('<','\\u003c')
 return `<title>${escape(name)}</title><meta name="description" content="${escape(description)}">
 <meta name="robots" content="${live&&candidate(id)?'index,follow':'noindex,nofollow'}"><meta name="theme-color" content="#10100f">
 <link rel="icon" type="image/svg+xml" href="/assets/elevated-logo.svg"><link rel="canonical" href="${page}">${alternateTags?'\n '+alternateTags:''}
 <meta property="og:type" content="website"><meta property="og:site_name" content="Elevated">
 <meta property="og:locale" content="${fr?'fr_CA':'en_CA'}"><meta property="og:locale:alternate" content="${fr?'en_CA':'fr_CA'}">
 <meta property="og:title" content="${escape(name)}"><meta property="og:description" content="${escape(description)}">
 <meta property="og:url" content="${page}"><meta property="og:image" content="${photo}">
 <meta property="og:image:alt" content="${escape(image.alt)}"><meta property="og:image:width" content="${image.width}"><meta property="og:image:height" content="${image.height}">
 <meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${photo}"><meta name="twitter:image:alt" content="${escape(image.alt)}">
 <script type="application/ld+json">${graph}</script>`
}
// The preview and public build share the intended canonical inventory.
export function sitemap(pairs,root){
 const result=pairs.flatMap(([en,fr])=>{
   const links=alternates(en,fr).map(([code,href])=>`<xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`).join('')
   return [en,fr].map(path=>`<url><loc>${absolute(path)}</loc>${links}</url>`)
 })
 writeFileSync(root+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+result.join('\n')+'\n</urlset>\n')
}
