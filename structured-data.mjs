import {regionIds,regions} from './markets.mjs'
import {answers} from './answers.mjs'
import {decisionNotes} from './decisions.mjs'

const pageTypes={
 about:'AboutPage',contact:'ContactPage',request:'ContactPage',
 locations:'CollectionPage','case-studies':'CollectionPage',learning:'CollectionPage',
 'technical-library':'CollectionPage','property-managers':'CollectionPage'
}
// Describe the embedded planning controls, never a visitor's entries or example prices.
const tools={
 'maintenance-cost':'settings','capital-plan':'settings','compare-contracts':'compare',
 'repair-or-modernize':'compare',switch:'compare','national-contracts':'buildings','design-resources':'brief'
}
const ref=node=>({'@id':node['@id']})
const pixels=value=>({'@type':'QuantitativeValue',value,unitText:'px'})
const plain=s=>s.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g,'').replace(/<[^>]*>/g,' ')
 .replaceAll('&lt;','<').replaceAll('&quot;','"').replaceAll('&amp;','&').replace(/\s+/g,' ').trim()

function sources(web,main,id){
 // Only the directory and case studies cite the source data directly.
 const citations=[],related=new Set()
 for(const [tag,body] of main.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)){
   const href=tag.match(/^[^>]*\shref="(https:\/\/[^"]+)"/)?.[1]
   if(!href||!tag.split('>')[0].includes('rel="noreferrer"'))continue
   const url=href.replaceAll('&amp;','&')
   if(id==='locations'||id==='case-studies')citations.push({'@type':'CreativeWork',name:plain(body),url})
   else related.add(url)
 }
 if(citations.length)web.citation=citations
 if(related.size)web.relatedLink=[...related]
}

export function structuredData({id,t,url,absolute,page,lang,name,title,description,photo,image,service,main,indexable}){
 const home=absolute('/')
 const org={'@type':'Organization','@id':home+'#organization',name:'Elevated',url:home,logo:absolute('/assets/elevated-logo.svg')}
 const site={'@type':'WebSite','@id':home+'#website',url:home,name:org.name,inLanguage:['en-CA','fr-CA'],publisher:ref(org)}
 const web={'@type':pageTypes[id]||'WebPage','@id':page+'#page',url:page,name,inLanguage:lang,description,image:photo,isPartOf:ref(site)}
 const graph={'@context':'https://schema.org','@graph':[org,site,web]}
 if(!indexable)return graph
 const nodes=graph['@graph']
 const picture={'@type':'ImageObject','@id':page+'#primaryimage',url:photo,contentUrl:photo,
   description:image.alt,inLanguage:lang,representativeOfPage:true,width:pixels(image.width),height:pixels(image.height)}
 nodes.push(picture)
 web.image=ref(picture)
 web.primaryImageOfPage=ref(picture)
 web.publisher=ref(org)
 web.headline=plain(main.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1])
 if(!id||id==='about')web.mainEntity=ref(org)
 if(id==='contact'||id==='privacy')web.about=ref(org)
 const region=regionIds[id]
 if(id){
   const trail=[[t('Home|Accueil'),url()]]
   if(region)trail.push([t('Service areas|Régions'),url('locations')])
   const label=region?t(regions[region][1]):id==='locations'?t('Service areas|Régions'):service?t(service.title):web.headline
   trail.push([label,url(id)])
   web.breadcrumb={'@id':page+'#breadcrumb'}
   nodes.push({'@type':'BreadcrumbList',...web.breadcrumb,itemListElement:trail.map(([name,path],i)=>({
     '@type':'ListItem',position:i+1,name,item:absolute(path)
   }))})
 }
 if(service){
   web.mainEntity={'@id':page+'#service'}
   nodes.push({'@type':'Service',...web.mainEntity,url:page,mainEntityOfPage:ref(web),provider:ref(org),
     name:title,serviceType:t(service.title),description,image:ref(picture)})
 }
 // The region identifies the subject of a guide. It does not establish a branch or availability.
 if(region)web.contentLocation={'@type':'AdministrativeArea',name:t(regions[region][1]),containedInPlace:{'@type':'Country',name:'Canada'}}
 if(id==='locations'){
   const entries=Object.entries(regionIds).map(([path,code],i)=>({
     '@type':'ListItem',position:i+1,name:t(regions[code][1]),url:absolute(url(path))
   }))
   web.mainEntity={'@id':page+'#regions'}
   nodes.push({'@type':'ItemList',...web.mainEntity,name:t('Provinces and territories|Provinces et territoires'),
     numberOfItems:entries.length,itemListElement:entries})
 }
 const parts=[]
 const tool=tools[id]
 if(tool){
   web.mainEntity={'@id':page+'#'+tool}
   nodes.push({'@type':'WebPageElement',...web.mainEntity,url:page+'#'+tool,name:web.headline,description,inLanguage:lang,isPartOf:ref(web)})
 }
 const studio=main.match(/<h2 id="studio-title">(.*?)<\/h2>/)
 if(studio)parts.push({'@type':'WebPageElement','@id':page+'#studio',url:page+'#studio',name:plain(studio[1]),inLanguage:lang})
 // Keep service pages as services, with only the questions actually answered in the HTML.
 const questions=[...(answers[id]||[]),...decisionNotes(id)]
 for(const [q,a,topic,detail] of questions){
   const text=detail?[a,topic,detail].map(t).join('\n\n'):t(a)
   parts.push({'@type':'Question',name:t(q),inLanguage:lang,acceptedAnswer:{'@type':'Answer',text,inLanguage:lang}})
 }
 if(parts.length)web.hasPart=parts
 sources(web,main,id)
 return graph
}
