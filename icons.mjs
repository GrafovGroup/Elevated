import {chevrons} from './emblem.mjs'

export const maple='<svg viewBox="0 0 32 32" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="m16 0 3 6 3-1.6-1.7 10 4.5-5 1.1 2.7 5-.9-1.9 5 2.5 1.2-8 6.5.7 2.5-7.6-1.1.2 6.5h-1.6l.2-6.5-7.6 1.1.7-2.5-8-6.5L3 16.2l-1.9-5 5 .9 1.1-2.7 4.5 5L10 4.4 13 6z"/></svg>'
const paths={
 search:'M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 0 0 15 0zM16 16l5 5',
 freight:'M2 21V3h20v18M2 21h20M6 17V9h12v8zM12 9v3m-7 7h14',
 doors:'M2 21V3h20v18M6 21V7h12v14m-6-14v14M9 13v2m6-2v2',
 key:'M4 3h16v18H4zM8 7h8M8 17h4m1-6q3 2 0 4m3-6q4 4 0 8',
 dispatch:'M12 21V3m-5 5 5-5 5 5M12 18l8-8M20 16v-6h-6M12 18l-8-8m0 6v-6h6',
 pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8z',plus:'M4 12h16M12 4v16',menu:'M2 8h20M2 16h20',close:'M4 4l16 16M20 4 4 20',check:'m3 12 6 6L21 6',
 globe:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
 wrench:'M21.6 6.6a6 6 0 0 1-7.7 7.6l-6.8 6.7c-2.6 2.6-6.7-1.5-4.1-4.1L9.8 10A6 6 0 0 1 17.5 2.5l-4.3 4.3 3.2 3.2zM5.2 18.8h.1',
 tool:'M4 12h3l3-6 4 12 3-6h3M5 5a10 10 0 0 1 14 0M5 19a10 10 0 0 0 14 0',
 lift:'M2 22h20M4 22V2h16v20M7 22V8h10v14M12 8v14M9 5l1-1 1 1m2-1 1 1 1-1',
 modern:'M3 10a9 9 0 0 1 16-4l1 2m0-5v5h-5M21 14a9 9 0 0 1-16 4l-1-2m0 5v-5h5M12 17V7m-4 4 4-4 4 4',
 house:'m1 11 11-9 11 9M4 9v13h16V9M9 22v-9h6v9M12 13v9',
 access:'M12 4a2 2 0 1 0-4 0 2 2 0 1 0 4 0M10 6l2 8h6l2 5 2-1M11 10h5M7 10.5a6 6 0 1 0 8 6.5',
 stair:'M2 22h7v-5h5v-5h5V7h3M2 17 17 2M2 10l8-8M6 6l3 3',
 cab:'M3 2h18v20H3zM3 2l4 4h10l4-4m0 20-4-4H7l-4 4M7 6v12M17 6v12M7 13h10M19 9v2',
 plan:'M15 4h4v18H4V4h4m0-2h7v4H8zM8 11h7M8 15h5M8 19h3',
 escalator:'M3 21a2 2 0 0 1 0-4h3L16 6h5a2 2 0 0 1 0 4h-3L8 21zM4 11V4h7M4 11l7-7',
 screen:'M2 4h20v13H2zM7 21h10M12 17v4M10 8l5 2.5-5 2.5z',
 parts:'m12 2 10 5v10l-10 5-10-5V7zM2 7l10 5 10-5M12 12v10M7 4.5l10 5v4',
 case:'M2 6h20v15H2zM8 6V3h8v3M2 11l10 3 10-3M12 12v4'
}
// Rotate the actual logo path inside the SVG. Hover transforms stay on its container.
const bearings={up:0,ne:90,next:90,down:180,chev:180,prev:270}
export function icon(id){
 if(Object.hasOwn(bearings,id)){
   const side=id==='chev'?48:52
   return `<svg class="ic way ${id}" aria-hidden="true" viewBox="${-side/2} ${-side/2} ${side} ${side}" fill="currentColor"><path transform="rotate(${bearings[id]}) translate(-19 -20)" d="${chevrons}"/></svg>`
 }
 return `<svg class="ic ${id}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`
}
