'use strict'
document.addEventListener('DOMContentLoaded',()=>{
 const play=mark=>mark.classList.add('ev-play')
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);play(e.target)}
 },{threshold:.5}):null
 for(const mark of document.querySelectorAll('.logo .ev-logo')){
   mark.classList.add('ev-ascent')
   if(observer)observer.observe(mark)
   else play(mark)
 }
})

;
'use strict';
const $ = (q,scope=document)=>scope.querySelector(q)
const all = (q,scope=document)=>Array.from(scope.querySelectorAll(q))
const fr=document.documentElement.lang.startsWith('fr')
const read=key=>{try{return sessionStorage.getItem('elevated.'+key)||''}catch{return ''}}
const write=(key,v)=>{try{v?sessionStorage.setItem('elevated.'+key,v):sessionStorage.removeItem('elevated.'+key)}catch{}}
const draft=()=>JSON.parse(read('draft')||'{}')
const store=d=>write('draft',JSON.stringify(d))
const simplify=str=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’'.]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const form=$('#inquiry')
const nav=$('nav')
const burger=$('#burger')
const menus=all('nav details')
function toggleNav(open){
  nav.classList.toggle('active',open)
  burger.setAttribute('aria-expanded',String(open))
  if(!open)menus.forEach(m=>m.open=false)
}
burger.onclick=()=>{
  const open=!nav.classList.contains('active')
  toggleNav(open)
  if(open){
    nav.scrollTop=0
    $('.menu-actions a',nav).focus({preventScroll:true})
  }
}
menus.forEach(m=>m.addEventListener('toggle',()=>{if(m.open)menus.forEach(other=>{if(m!==other)other.open=false})}))
document.addEventListener('click',e=>{if(!e.target.closest('nav,#burger')||e.target.closest('nav a'))toggleNav(false)})
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  const menu=$('nav details[open]')
  if(menu){menu.open=false;$('summary',menu).focus()}
  else if(nav.classList.contains('active')){toggleNav(false);burger.focus()}
})
document.addEventListener('focusin',e=>{if(!e.target.closest('nav,#burger'))toggleNav(false)})
all('[data-language]').forEach(a=>{a.addEventListener('click',()=>{a.hash=location.hash;write('scroll',JSON.stringify([location.pathname.replace(/^\/fr\//,'/'),window.scrollY]))})})
// A receipt survives reload and language changes. Leave it behind when a new journey starts.
function closeReceipt(){
 if(form||read('review')!=='sent')return
 for(const key of ['review','draft','finish'])write(key,'')
 try{for(const key of Object.keys(sessionStorage))if(key.startsWith('elevated.work.attach.'))sessionStorage.removeItem(key)}catch{}
}
closeReceipt()
addEventListener('pageshow',closeReceipt)
const hero=$('.hero')
if(hero){
  let active=0
  const slideKey='commercialSlide'
  const scenes=all('.scene')
  function slide(ix){
    active=(ix+scenes.length)%scenes.length
    scenes.forEach((s,j)=>{
      const image=$('[data-slide-src]',s)
      if(active===j&&image){image.loading='eager';image.src=image.dataset.slideSrc;image.removeAttribute('data-slide-src')}
      s.classList.toggle('current',active===j)
      s.setAttribute('aria-hidden',String(active!==j))
      all('.captions a')[j].hidden=active!==j
    })
    $('.count').textContent=String(active+1).padStart(2,'0')
    $('.track span').style.width=(100*(active+1)/scenes.length)+'%'
    write(slideKey,String(active))
  }
  if(read(slideKey))slide(Number(read(slideKey)))
  all('[data-shift]').forEach(b=>b.onclick=()=>slide(active+Number(b.dataset.shift)))
  let start
  hero.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
  hero.addEventListener('touchend',e=>{
    if(!start)return
    let dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
    if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))slide(active+(dx<0?1:-1))
  })
}
if($('#solutions')){
  const input=$('#find-product')
  const items=all('[data-group]').map(a=>[a,simplify(a.textContent+' '+a.dataset.keywords)])
  let active=''
  function filter(k){
    active=k
    const query=simplify(input.value.replace(/\b[dl]['’]/gi,''))
    const words=query.split(/\s+/).filter(word=>!['de','des','du','pour','the','for'].includes(word))
    $('[data-outage]').hidden=!/\b(urgence|emergency|stuck|breakdown|outage|panne|bloque|24 7)\b/.test(query)
    let count=0
    all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===k)))
    for(const [a,name] of items){
      a.hidden=!a.dataset.group.includes(k)||!words.every(word=>name.includes(word))
      if(!a.hidden)count++
    }
    all('.family,.family-topic').forEach(g=>g.hidden=!$('a:not([hidden])',g))
    const tools=$('.tool-results')
    for(const a of all('[data-tool-search]',tools)){
      const corpus=simplify(a.dataset.toolSearch+' '+a.textContent)
      a.hidden=!!k&&k!=='c'||!words.some(Boolean)||!words.every(word=>corpus.includes(word))
      if(!a.hidden)count++
    }
    tools.hidden=!$('a:not([hidden])',tools)
    $('[data-results]').textContent=count+' '+(fr?'résultat':'result')+(count!==1?'s':'')
    $('[data-empty]').hidden=count>0
    $('.contracts').hidden=k==='b'||!$('.family a[href$="/maintenance/"]:not([hidden])')
    write('filter',k)
  }
  $('[data-show-all]').onclick=()=>{input.value='';filter('');input.focus()}
  input.oninput=()=>filter(active)
  all('[data-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.filter))
  addEventListener('pageshow',()=>filter(read('filter')))
  const building=$('[data-building]')
  function suggest(){
    all('[data-matches]').forEach(group=>group.hidden=group.dataset.matches!==building.value)
  }
  addEventListener('pageshow',()=>{
    const property=draft().property
    building.value=property||building.options[0].value
    suggest()
  })
  building.onchange=()=>{store({...draft(),property:building.value});suggest()}
  all('[data-matches] a').forEach(a=>a.addEventListener('click',()=>store({...draft(),property:building.value})))
}
const hasDesigner=typeof cabDesigner!=='undefined'
const carryCab=hasDesigner&&$('#studio')?cabDesigner.init($('#studio'),read,write,draft,store,fr):null
all('a[data-service]').forEach(a=>a.addEventListener('click',()=>{
  const {service,opt,design}=a.dataset
  let d=draft()
  if(service)d.service=service
  if(opt!==undefined)d[service]=opt
  if(design&&carryCab){carryCab(d);d.interiors='2'}
  store(d)
  write('review','')
}))
if($('.planner')){
  const boxes=all('.planner input')
  const show=box=>{ $('[data-step="'+box.dataset.issue+'"]').hidden=!box.checked }
  boxes.forEach(box=>{
    box.onchange=()=>{
      store({...draft(),[box.name]:box.checked?'1':''})
      show(box)
    }
  })
  addEventListener('pageshow',()=>{
    boxes.forEach(box=>{box.checked=draft()[box.name]==='1';show(box)})
  })
}
const finder=$('[data-find-city]')
const project=$('[data-region-code]')
const projectCity=$('[data-project-city]')
const projectService=$('[data-project-service]')
const localRequest=$('[data-local-request]')
if(finder){
  const suggestions=$('[data-suggest]')
  const groups=all('[data-region]').map(row=>({
    row,details:$('details',row),terms:simplify(row.dataset.terms),
    names:all('[data-place]',row).map(el=>[el,simplify(el.dataset.city+' '+el.dataset.alias+' '+row.dataset.terms)])
  }))
  function searchCities(){
    const q=simplify(finder.value)
    const parts=q.split(' ')
    let count=0
    const matches=[]
    for(const {row,details,names,terms} of groups){
      let hits=0,more=0
      for(const [a,name] of names){
        a.hidden=!!q&&!parts.every(word=>name.includes(word))
        if(!a.hidden){hits++;if(details.contains(a))more++;matches.push(a)}
      }
      row.hidden=hits===0
      const tally=$('[data-region-count]',row)
      if(tally)tally.textContent=hits===names.length?String(hits):hits+' / '+names.length
      details.hidden=more===0
      details.open=!!q&&!!more&&!terms.includes(q)
      count+=hits
    }
    $('[data-city-results]').textContent=q?count+' '+(fr?'résultat':'result')+(count===1?'':'s'):''
    suggestions.replaceChildren()
    if(q.length<2)return
    const score=a=>{
      const name=simplify(a.dataset.city)
      if(name===q||name==='quebec city'&&q==='quebec')return 0
      return name.startsWith(q)?1:name.includes(q)?2:3
    }
    matches.sort((a,b)=>score(a)-score(b))
    for(const a of matches.slice(0,4)){
      const link=a.cloneNode(true)
      link.firstChild.textContent+=' · '+a.dataset.place
      link.dataset.suggestion=link.dataset.place
      delete link.dataset.place
      suggestions.append(link)
    }
    if(!count){
      const link=$('.area-other a').cloneNode(true)
      const city=finder.value.trim()
      link.firstChild.textContent=fr?'Utiliser « '+city+' »':'Use “'+city+'”'
      link.addEventListener('click',()=>{
        store({...draft(),city,province:''})
        write('review','')
      })
      suggestions.append(link)
    }
  }
  finder.oninput=searchCities
  finder.onkeydown=e=>{
    if(e.key==='Enter'){
      const matches=all('a',suggestions)
      const exact=matches.filter(a=>a.dataset.city&&simplify(a.dataset.city)===simplify(finder.value))
      if(matches.length===1)matches[0].click()
      else if(exact.length===1)exact[0].click()
      else matches[0]?.focus()
    }
  }
  all('[data-language]').forEach(a=>a.addEventListener('click',()=>write('cityQuery',finder.value)))
  addEventListener('pageshow',()=>{
    if(read('cityQuery')){
      finder.value=read('cityQuery')
      write('cityQuery','')
    }
    searchCities()
  })
}
document.addEventListener('click',event=>{
  const a=event.target.closest('[data-place],[data-suggestion]')
  if(!a||event.metaKey||event.ctrlKey||event.shiftKey)return
  const {city,place,suggestion}=a.dataset
  const province=place||suggestion
  store({...draft(),city,province})
  write('review','')
  if(project){
    projectCity.value=city
    projectService.focus({preventScroll:true})
  }
})
if(project){
  const province=project.dataset.regionCode
  const localFields=all('[data-local-field]')
  const localDetails=$('.coverage-fields')
  const updateLocal=()=>{
    localRequest.dataset.service=projectService.value
    store({...draft(),service:projectService.value,city:projectCity.value.trim(),province,...Object.fromEntries(localFields.map(el=>[el.dataset.localField,el.value]))})
    write('review','')
  }
  addEventListener('pageshow',()=>{
    const d=draft()
    for(const input of localFields)input.value=d[input.dataset.localField]||''
    localDetails.open=localFields.some(x=>x.value)
    projectCity.value=d.province===province?d.city||'':''
    projectService.value=d.service||''
    if(projectService.selectedIndex<0)projectService.selectedIndex=0
    localRequest.dataset.service=projectService.value
  })
  for(const input of localFields)input.onchange=updateLocal
  all('[data-local-plan]').forEach(a=>a.addEventListener('click',updateLocal))
  projectCity.oninput=projectService.onchange=updateLocal
  localRequest.addEventListener('click',updateLocal,{capture:true})
}
if(form){
  const restoreCab=hasDesigner?cabDesigner.registerForm(form,draft,read):null
  const field=key=>form.elements.namedItem(key)
  const cityList=all('#request-cities option').map(o=>[simplify(o.value),o.dataset.province])
  field('city').addEventListener('input',()=>{
    const city=simplify(field('city').value)
    const matches=cityList.filter(([v])=>v===city||v==='quebec city'&&city==='quebec')
    if(matches.length===1)field('province').value=matches[0][1]
    else if(matches.length>1&&!matches.some(([,p])=>p===field('province').value))field('province').value=''
  })
  function fields(){
    const project=$('[data-project]')
    project.hidden=['','jobs','advertising','parts','other'].includes(field('service').value)
    all('input,select',project).forEach(el=>el.disabled=project.hidden)
    all('[data-purpose]').forEach(g=>{
      const on=field('service').value===g.dataset.purpose
      g.hidden=!on
      all('input',g).forEach(el=>el.disabled=!on)
      all('select',g).forEach(s=>s.disabled=!on)
    })
    const portfolio=field('service').value==='maintenance'&&field('maintenance').value==='1'
    $('[data-portfolio]').hidden=field('buildings').disabled=!portfolio
  }
  const snapshot=()=>Object.fromEntries(all('[name]',form).map(el=>[el.name,el.type==='checkbox'&&!el.checked?'':el.value]))
  function update(){
    fields()
    store(snapshot())
    document.dispatchEvent(new Event('elevated-fields'))
    if(!field('finish').disabled)write('finish',field('finish').value)
  }
  form.addEventListener('input',update)
  form.addEventListener('change',update)
  const review=$('#review'),edit=$('#edit')
  const delivery=requestDelivery(form,review)
  function showReview(state,focus=true,previous=''){
    restoreCab?.show(state)
    review.hidden=!state
    form.hidden=edit.hidden=state
    write('review',state?(previous||'1'):'')
    const dl=$('dl',review)
    dl.replaceChildren()
    if(state){
      const groups=new Set()
      for(const el of all('[name]',form)){
        if(el.disabled||!el.value.trim()||el.type==='checkbox'&&!el.checked)continue
        const dt=document.createElement('dt'),dd=document.createElement('dd')
        if(el.type==='checkbox'){
          const group=el.closest('fieldset')
          if(groups.has(group))continue
          groups.add(group)
          dt.textContent=$('legend',group).textContent
          dd.textContent=all('input:checked:enabled',group).map(input=>input.parentElement.textContent.trim()).join(', ')
        }else{
          dt.textContent=el.parentElement.firstChild.textContent
          dd.textContent=el.selectedOptions?el.selectedOptions[0].textContent:el.value
        }
        dl.append(dt,dd)
      }
      document.dispatchEvent(new CustomEvent('elevated-review',{detail:dl}))
    }
    delivery.prepare(previous)
    if(focus)(state?$('h2',review):delivery.editTarget()).focus()
    $('#copy-status').textContent=''
  }
  addEventListener('pageshow',()=>{
    let d=draft()
    for(const el of all('[name]',form)){
      if(el.type==='checkbox')el.checked=el.defaultChecked
      else if(el.tagName==='SELECT')el.selectedIndex=0
      else el.value=el.defaultValue
    }
    for(const [key,val] of Object.entries(d))if(field(key)){
      if(field(key).type==='checkbox')field(key).checked=val==='1'
      else field(key).value=val
    }
    $('.coverage-fields',form).open=all('.coverage-fields select',form).some(x=>x.value)
    restoreCab?.hydrate()
    document.dispatchEvent(new Event('elevated-fields'))
    fields()
    const previous=read('review')
    showReview(['1','sent','pending'].includes(previous)&&form.checkValidity(),false,previous)
  })
  form.onsubmit=e=>{
    e.preventDefault()
    if(form.hidden||delivery.isSending())return
    const invalid=$('[aria-invalid=true]',form)
    if(invalid){invalid.focus();return}
    update()
    showReview(true)
  }
  $('#forget').onclick=()=>{
    if(delivery.isSending()||!confirm(fr?'Effacer les plans, les brouillons et les préférences de cet onglet ?':'Erase plans, drafts and preferences from this tab?'))return
    try{for(const key of Object.keys(sessionStorage))if(key.startsWith('elevated.'))sessionStorage.removeItem(key)}catch{}
    form.reset()
  }
  $('#correct').onclick=()=>showReview(false)
  form.onreset=()=>{
    write('draft','')
    write('finish','')
    setTimeout(()=>{fields();showReview(false)},0)
  }
  $('#save').onclick=()=>{
    const file='Elevated.ca — '+$('h2',edit).textContent+'\n\n'+all('dl>*',review).map(el=>el.textContent+(el.tagName==='DD'?'\n':'')).join('\n')
    const a=document.createElement('a')
    a.download=fr?'Elevated-demande.txt':'Elevated-request.txt'
    a.href=URL.createObjectURL(new Blob([file],{type:'text/plain;charset=utf-8'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),2000)
    $('#copy-status').textContent=fr?'Copie préparée sur cet appareil.':'Copy prepared on this device.'
  }
}
addEventListener('pageshow',()=>{
  toggleNav(false)
  if(read('scroll')){
    const [path,y]=JSON.parse(read('scroll'))
    write('scroll','')
    if(path===location.pathname.replace(/^\/fr\//,'/')&&!location.hash)scrollTo({top:y,behavior:'instant'})
  }
})
document.documentElement.classList.remove('nojs')


// Artwork is only decoded by this tab. It is never added to the request or web storage.
if($('#art')){
  const input=$('#art'),poster=$('#poster'),clear=$('#reset-ad'),status=$('.art-controls [role=status]')
  let fileURL=''
  function resetArtwork(){
    status.textContent=''
    poster.hidden=clear.hidden=true
    input.value=''
    poster.removeAttribute('src')
    if(fileURL)URL.revokeObjectURL(fileURL)
    fileURL=''
  }
  function invalidArt(){
    resetArtwork()
    status.textContent=fr?'Choisissez une image JPG, PNG ou WebP valide de 8 Mo ou moins.':'Choose a valid JPG, PNG or WebP up to 8 MB.'
  }
  input.onchange=()=>{
    const f=input.files[0]
    if(!f)return
    resetArtwork()
    if(f.size>8388608||!['image/png','image/jpeg','image/webp'].includes(f.type))return invalidArt()
    fileURL=URL.createObjectURL(f)
    poster.src=fileURL
  }
  poster.onload=()=>{poster.hidden=clear.hidden=false}
  poster.onerror=()=>{if(fileURL)invalidArt()}
  clear.onclick=resetArtwork
}
