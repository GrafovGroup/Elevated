import {lettering,width} from './wordmark.mjs'

// The original 38 × 40 emblem, with the transparent border removed.
// Each 11-unit step is a separate piece. Lettering and emblem share one viewBox.
const row=y=>`M0 ${11+y}L19 ${y}L38 ${11+y}v7L19 ${7+y}L0 ${18+y}Z`
const levels=[0,11,22]
export const chevrons=levels.map(row).join('')
export const emblem=`<svg viewBox="0 0 38 40" fill="currentColor" aria-hidden="true"><path d="${chevrons}"/></svg>`
const left=levels.map(y=>`M0 ${11+y}L19 ${y}v7L0 ${18+y}Z`).join('')
const offset=674.5+390
const total=offset+width
export const motions=['ascent','doors','trace']

export function original({motion='',css='',dark=false,standalone=false}={}){
 const animated=motion!==''&&motions.includes(motion)
 const attrs=standalone?`xmlns="http://www.w3.org/2000/svg" width="${total/10}" height="71" color="${dark?'#e2c293':'#956734'}" role="img" aria-label="Elevated"`:'aria-hidden="true"'
 return `<svg ${attrs} viewBox="0 0 ${total} 710" class="ev-logo${animated?' ev-'+motion+' ev-play':''}">
 ${standalone?'<title>Elevated</title>':''}${animated&&css?'<style>'+css+'</style>':''}
 <svg class="ev-emblem" x="0" y="0" width="674.5" height="710" viewBox="0 0 38 40" overflow="hidden" fill="currentColor">
 <g class="ev-stack">${levels.map((v,j)=>`<path class="ev-row ev-r${j}" d="${row(v)}"/>`).join('')}</g>
 ${!standalone||motion==='doors'?`<g class="ev-split" visibility="hidden"><path class="ev-panel" d="${left}"/><g transform="translate(38 0) scale(-1 1)"><path class="ev-panel" d="${left}"/></g></g>`:''}
 </svg>
 <path class="ev-letters" transform="translate(${offset} 0)" fill="${standalone&&!dark?'#181715':'#fff'}" d="${lettering}"/>
 </svg>`
}
