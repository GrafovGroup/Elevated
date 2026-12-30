import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// Check the generated HTML, including links that only appear after a menu is
// opened. Browser tests also exercise calculated links and conditional actions.
export function checkLinks(root,routes,sitemap){
 const site='https://elevated.ca'
 const french=url=>url.startsWith(site+'/fr/')
 const counterpart=url=>routes.get(url)[french(url)?'en-CA':'fr-CA']
 const pages=new Map(),content=new Map()
 for(const url of routes.keys()){
  const html=readFileSync(root+new URL(url).pathname+'index.html','utf8')
  const ids=new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]))
  pages.set(url,{html,ids})
 }
 const sources=new Map()
 let count=0
 for(const [url,{html}] of pages){
  const main=html.indexOf('<main '),end=html.indexOf('</main>')
  assert.ok(main>=0&&end>main,url)
  const edges=new Set()
  const outbound=new Set()
  for(const match of html.matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>/gi)){
   const [tag,href]=match
   assert.ok(href&&href!=='#',url+' empty link')
   const link=new URL(href.replaceAll('&amp;','&'),url)
   if(!['elevated.ca','www.elevated.ca'].includes(link.hostname)){
    const note=url+' → '+href
    assert.equal(link.protocol,'https:',note)
    assert.ok(!link.username&&!link.password,note)
    assert.match(tag,/\brel="[^"]*\bnoreferrer\b/,note)
    const language=tag.match(/\bhreflang="(en|fr)"/)?.[1]
    assert.ok(language,note+' missing source language')
    const label=html.slice(match.index+tag.length,html.indexOf('</a>',match.index)).replace(/<[^>]+>/g,' ').trim()
    assert.ok(label,note+' missing link text')
    if(french(url)&&language==='en')assert.match(label,/en anglais/i,note)
    if(!french(url)&&language==='fr')assert.match(label,/in French/i,note)
    if(link.pathname.endsWith('.pdf'))assert.match(label,/PDF/i,note)
    assert.ok(!outbound.has(link.href),note+' repeated on this page')
    outbound.add(link.href)
    continue
   }
   const target=link.origin+link.pathname
   const note=url+' → '+href
   assert.ok(pages.has(target),note+' does not resolve to a canonical route')
   if(link.hash)assert.ok(pages.get(target).ids.has(decodeURIComponent(link.hash.slice(1))),note+' missing fragment')
   if(tag.includes('data-language'))assert.equal(target,counterpart(url),note)
   else assert.equal(french(target),french(url),note+' unexpected language switch')
   if(!sitemap.has(url))continue
   count++
   if(match.index>main&&match.index<end&&sitemap.has(target)){
    assert.ok(target!==url||link.hash||link.search,note+' redundant self-link in the main content')
    if(target!==url)edges.add(target)
   }
  }
  content.set(url,edges)
  if(sitemap.has(url))sources.set(url,outbound)
 }
 // A sitemap, the language toggle and shared navigation cannot mask a gap.
 const reached=new Set([site+'/',site+'/fr/'])
 for(const url of reached)for(const target of content.get(url))reached.add(target)
 for(const url of sitemap){
  assert.ok(reached.has(url),'Unreachable through main content: '+url)
  const peer=counterpart(url)
  assert.equal(sources.get(url).size,sources.get(peer).size,'Unpaired external links: '+url)
  assert.deepEqual(new Set(Array.from(content.get(url),counterpart)),content.get(peer),'Different content destinations: '+url)
 }
 console.log('Verified',count,'internal links and same-language content paths to',sitemap.size,'sitemap pages')
 const all=[...sources.values()].flatMap(set=>[...set])
 console.log('Checked markup for',all.length,'external links to',new Set(all).size,'destinations')
}
