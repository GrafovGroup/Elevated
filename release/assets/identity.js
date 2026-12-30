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
