import {writeFileSync} from 'node:fs'
import {regionIds,regions} from './markets.mjs'
import {descriptions} from './descriptions.mjs'
import {titles} from './titles.mjs'
const origin='https://elevated.ca'
const absolute=path=>origin+path
const provider=origin+'/#organization'
const site=origin+'/#website'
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
const escape=text=>text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
export function searchHead({live,id,fr,t,url,title,description:summary,image,service}){
 const locale=fr?'fr':'en'
 const description=descriptions[id]?.[locale]??summary
 const page=absolute(url(id))
 const lang=fr?'fr-CA':'en-CA'
 const name=(titles[id]?.[locale]??title)+' — Elevated'
 const photo=absolute('/assets/images/'+image.file+'.webp')
 const nodes=[
  {'@type':'Organization','@id':provider,name:'Elevated',url:origin+'/',logo:origin+'/assets/elevated-logo.svg'},
  {'@type':'WebSite','@id':site,url:origin+'/',name:'Elevated',inLanguage:['en-CA','fr-CA'],publisher:{'@id':provider}}
 ]
 const web={'@type':id==='request'?'ContactPage':id==='locations'?'CollectionPage':'WebPage','@id':page+'#page',url:page,name,inLanguage:lang,description,image:photo,isPartOf:{'@id':site}}
 nodes.push(web)
 if(id&&candidate(id)){
   const trail=[[t('Home|Accueil'),url()]]
   if(regionIds[id])trail.push([t('Service areas|Régions'),url('locations')])
   trail.push([regionIds[id]?t(regions[regionIds[id]][1]):id==='locations'?t('Service areas|Régions'):service?t(service.title):title,url(id)])
   web.breadcrumb={'@id':page+'#breadcrumb'}
   nodes.push({'@type':'BreadcrumbList','@id':web.breadcrumb['@id'],itemListElement:trail.map(([label,path],j)=>({'@type':'ListItem',position:j+1,name:label,item:absolute(path)}))})
 }
 if(service&&id!=='jobs'){
   web.mainEntity={'@id':page+'#service'}
   nodes.push({'@type':'Service','@id':web.mainEntity['@id'],url:page,provider:{'@id':provider},name:title,serviceType:title,description,image:photo})
 }
 const graph=JSON.stringify({'@context':'https://schema.org','@graph':nodes}).replaceAll('<','\\u003c')
 return `<title>${escape(name)}</title><meta name="description" content="${escape(description)}">
 <meta name="robots" content="${live&&candidate(id)?'index,follow':'noindex,nofollow'}"><meta name="theme-color" content="#10100f">
 <link rel="icon" type="image/svg+xml" href="/assets/elevated-logo.svg"><link rel="canonical" href="${page}">
 ${['en','fr'].map(l=>`<link rel="alternate" hreflang="${l}-CA" href="${absolute(url(id,(l==='fr')!==fr))}">`).join('')}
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
 const result=pairs.flatMap(([en,fr])=>[en,fr].map(path=>`<url><loc>${absolute(path)}</loc><xhtml:link rel="alternate" hreflang="en-CA" href="${absolute(en)}"/><xhtml:link rel="alternate" hreflang="fr-CA" href="${absolute(fr)}"/></url>`))
 writeFileSync(root+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+result.join('\n')+'\n</urlset>\n')
}
