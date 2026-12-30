'use strict'
const cabDesigner=(()=>{
 const {keys,presets}=JSON.parse(document.currentScript.dataset.config)
 const rendererURL=document.currentScript.dataset.renderer
 let renderer
 function loadRenderer(){
   if(typeof cabScene==='function')return Promise.resolve()
   if(!renderer)renderer=new Promise((resolve,reject)=>{
     const script=document.createElement('script')
     script.src=rendererURL
     script.onload=resolve
     script.onerror=()=>{renderer=null;reject(Error('Renderer unavailable'))}
     document.head.append(script)
   })
   return renderer
 }
 const names=[...keys,'level']
 function preset(id){
   const values=presets[id]
   return Object.fromEntries(names.map((k,j)=>[k,values?.[j]??(id?'100':'')]))
 }
 function match(value){
   if(names.every(k=>!value[k]))return ''
   return Object.keys(presets).find(id=>names.every(k=>value[k]===preset(id)[k]))||'custom'
 }
 function extract(d){
   const values=['yorkville','pacific','metropolitan'].includes(d.finish)?preset(d.finish):preset('')
   for(const k of names)if(d['cab-'+k])values[k]=d['cab-'+k]
   return values
 }
 function toDraft(d,value){
   d.finish=match(value)
   names.forEach(k=>d['cab-'+k]=value[k])
   return d
 }
 async function loadMaterials(){
   const images={}
   await Promise.all(Object.keys(presets).map(async id=>{
     const im=new Image()
     im.src='/assets/images/elevator-cab-'+id+'.webp'
     await im.decode()
     images[id]=im
   }))
   return images
 }
 function registerForm(form,read,stored){
   const field=key=>form.elements.namedItem(key)
   const canvas=form.querySelector('#quoted-cab')
   const holder=canvas.parentElement
   const reviewList=document.querySelector('#review dl')
   let render,latest=0
   async function preview(){
     const seq=++latest
     const design=Object.fromEntries(names.map(k=>[k,field('cab-'+k).value]))
     if(field('service').value!=='interiors'||!names.every(k=>design[k])){
       canvas.hidden=true
       return
     }
     try{
       await loadRenderer()
       if(!render)render=cabScene(canvas,()=>loadMaterials().then(imgs=>cabinRenderer(canvas,imgs)),stored)
       const paint=await render
       if(latest!==seq)return
       paint.draw(design)
       canvas.hidden=false
     }catch{canvas.hidden=true}
   }
   const hydrate=()=>{
     const d=read()
     const value=extract(d)
     for(const key of names)field('cab-'+key).value=value[key]
     field('finish').value=match(value)
   }
   // Keep edits in the request and studio synchronized in either direction.
   form.querySelector('#design-fields').addEventListener('input',sync)
   form.querySelector('#design-fields').addEventListener('change',sync)
   function sync(e){
     const key=e.target.name
     if(key==='finish'){
       if(e.target.value==='custom')return
       const value=preset(e.target.value)
       names.forEach(k=>field('cab-'+k).value=value[k])
     }else if(key.startsWith('cab-')){
       field('finish').value=match(Object.fromEntries(names.map(k=>[k,field('cab-'+k).value])))
     }
   }
   form.addEventListener('change',e=>{
     if(e.target.name==='service'||e.target.closest('#design-fields'))preview()
   })
   return {hydrate,show(review){
     if(review)reviewList.before(canvas)
     else holder.prepend(canvas)
     preview()
   }}
 }
 function init(root,read,write,draft,store,fr){
   const one=q=>root.querySelector(q),many=q=>[...root.querySelectorAll(q)]
   const canvas=one('.cab-art canvas')
   const undo=one('[data-undo]'),reset=one('[data-reset]'),large=one('#cab-large')
   const slider=one('#cab-brightness')
   const history=[]
   let state,category,draw,frame,sliding=false
   const options=Object.fromEntries(keys.map(k=>[k,many('[data-part="'+k+'"]').map(b=>b.dataset.sample)]))
   function pickCategory(key){
     category=key
     many('[data-category]').forEach(b=>b.setAttribute('aria-expanded',b.dataset.category===key))
     many('.choice-panel').forEach(el=>el.hidden=el.id!=='choices-'+key)
     many('[data-pin]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pin===key))
     write('cabCategory',key)
   }
   function render(){
     if(!state||!draw)return
     draw(state)
     one('.cab-fallback').hidden=true
     one('.markers').hidden=false
     one('[data-save-image]').disabled=false
   }
   function refresh(save){
     root.dataset.wall=state.walls
     const id=match(state)
     const descriptions=[]
     for(const b of many('[data-sample]')){
       const on=state[b.dataset.part]===b.dataset.sample
       b.setAttribute('aria-pressed',on)
       if(on)descriptions.push(one('#tab-'+b.dataset.part).textContent+' · '+b.textContent)
     }
     for(const b of many('[data-finish]'))b.setAttribute('aria-pressed',b.dataset.finish===id)
     slider.value=state.level
     slider.nextElementSibling.textContent=state.level+'%'
     slider.setAttribute('aria-valuetext',state.level+'%')
     const title=id==='custom'?(fr?'Sur mesure':'Custom design'):one('[data-finish="'+id+'"]').textContent
     one('#cab-name').textContent=title
     descriptions.push((fr?'Luminosité ':'Brightness ')+state.level+'%')
     const label=title+'. '+descriptions.join(', ')
     canvas.setAttribute('aria-label',label)
     large.setAttribute('aria-label',label)
     one('#cab-description').textContent=label
     one('[data-design]').dataset.design=id
     undo.disabled=!history.length
     reset.disabled=id==='yorkville'
     if(save){
       write('finish',id)
       store(toDraft(draft(),state))
     }
     cancelAnimationFrame(frame)
     frame=requestAnimationFrame(render)
   }
   function change(next,remember=true){
     if(names.every(k=>next[k]===state[k]))return
     if(remember){
       history.push(state)
       if(history.length>60)history.shift()
     }
     state=next
     refresh(true)
   }
   function restore(){
     const saved=extract(draft())
     const previous=read('finish')
     const fallback=preset(Object.hasOwn(presets,previous)?previous:'yorkville')
     const data={}
     keys.forEach(k=>data[k]=options[k].includes(saved[k])?saved[k]:fallback[k])
     data.level=+saved.level>=55&&+saved.level<=110&&+saved.level%5===0?saved.level:'100'
     state=data
     const active=read('cabCategory')
     pickCategory(keys.includes(active)?active:'walls')
     refresh(false)
   }
   many('[data-category]').forEach(b=>b.onclick=()=>pickCategory(b.dataset.category))
   many('[data-pin]').forEach(b=>b.onclick=()=>{
     pickCategory(b.dataset.pin)
     const tab=one('#tab-'+category)
     tab.focus({preventScroll:true})
     const panel=one('#choices-'+category)
     if(panel.getBoundingClientRect().bottom>window.innerHeight)panel.scrollIntoView({block:'nearest'})
   })
   many('[data-sample]').forEach(b=>b.onclick=()=>change({...state,[b.dataset.part]:b.dataset.sample}))
   many('[data-finish]').forEach(b=>b.onclick=()=>change(preset(b.dataset.finish)))
   slider.oninput=()=>{
     change({...state,level:slider.value},!sliding)
     sliding=true
   }
   slider.onchange=slider.onblur=()=>{sliding=false}
   undo.onclick=()=>{if(history.length)change(history.pop(),false)}
   reset.onclick=()=>change(preset('yorkville'))
   const viewer=one('.cab-viewer')
   const holder=one('.cab-stage')
   one('[data-expand]').onclick=()=>{
     holder.style.height=holder.offsetHeight+'px'
     large.prepend(viewer)
     large.showModal()
     one('[data-close-room]').focus({preventScroll:true})
     render()
   }
   large.onclick=e=>{if(e.target===large||e.target.closest('[data-close-room]'))large.close()}
   large.onclose=()=>{
     holder.prepend(viewer)
     holder.style.height=''
     one('[data-expand]').focus({preventScroll:true})
     render()
   }
   one('[data-save-image]').onclick=()=>{
     render()
     const link=document.createElement('a')
     link.download='Elevated-'+keys.map(k=>state[k]).join('-')+'-'+state.level+'.jpg'
     canvas.toBlob(blob=>{
       if(!blob)return
       link.href=URL.createObjectURL(blob)
       link.click()
       setTimeout(()=>URL.revokeObjectURL(link.href),30000)
     },'image/jpeg',.95)
   }
   restore()
   addEventListener('pageshow',restore)
   async function load(){
     try{
       await loadRenderer()
       const flat=async()=>cabinRenderer(canvas,await loadMaterials())
       const scene=typeof cabScene==='function'?await cabScene(canvas,flat,read):{draw:await flat()}
       draw=scene.is3D?roomControls(root,canvas,scene,read,write,fr,render):scene.draw
       render()
     }catch{
       draw=null
       one('.cab-art').hidden=true
       one('.studio-error').hidden=false
     }
   }
   if('IntersectionObserver' in window){
     // Keep the renderer and material atlas off the critical loading path.
     // Keyboard navigation can reach the controls before the canvas is visible.
     let started=false
     const start=()=>{
       if(started)return
       started=true
       observer.disconnect()
       root.removeEventListener('focusin',start)
       load()
     }
     const observer=new IntersectionObserver(entries=>{
       if(entries.some(e=>e.isIntersecting))start()
     })
     observer.observe(canvas)
     root.addEventListener('focusin',start)
     // Wait for the finish controls before fetching the three full texture sheets.
     const samples=new IntersectionObserver(entries=>{
       if(entries.some(e=>e.isIntersecting)){
         samples.disconnect()
         root.classList.add('samples-near')
       }
     },{rootMargin:'160px'})
     samples.observe(one('.cab-tabs'))
   }else{
     root.classList.add('samples-near')
     load()
   }
   return d=>toDraft(d,state)
 }
 return {registerForm,init}
})()

