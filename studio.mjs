import {finishes} from './catalogue.mjs'
import {icon} from './icons.mjs'

// Shared by the studio, the editable request and the review.
const materials = {
  walls: ['Walls|Parois', 'M3 3h18v18H3zM9 3v18m6-18v18', [
    ['walnut','Walnut|Noyer'],['oak','Fluted oak|Chêne cannelé'],['marble','Black marble|Marbre noir'],['smoke','Smoked oak|Chêne fumé']]],
  floor: ['Flooring|Sol','m2 16 10-6 10 6-10 6zM7 13l10 6m0-6L7 19M2 16V4m20 12V4',[
    ['stone','Limestone|Calcaire'],['terrazzo','Terrazzo'],['slate','Slate|Ardoise']]],
  ceiling: ['Ceiling|Plafond','M2 20V4h20v16M2 4l5 6h10l5-6M7 10v6m10-6v6M9 7h6',[
    ['perimeter','Bronze cove|Corniche bronze'],['panel','Light panels|Panneaux lumineux'],['linear','Black linear|Lignes sur noir']]],
  light: ['Lighting|Éclairage','M7 10a5 5 0 1 1 10 0c0 3-2.5 3-2.5 6h-5C9.5 13 7 13 7 10ZM10 19h4m-3 3h2M12 1v1M3 10H1m22 0h-2M5 4 4 3m15 1 1-1',[
    ['warm','Warm|Chaud'],['neutral','Neutral|Neutre'],['cool','Cool|Froid']]],
  rail: ['Handrails|Mains courantes','M2 9a2 2 0 0 1 2-2h16a2 2 0 0 1 0 4H4a2 2 0 0 1-2-2zM5 11v5h3v-5m8 0v5h3v-5',[
    ['bronze','Champagne'],['steel','Stainless steel|Inox'],['copper','Copper|Cuivre'],['black','Matte black|Noir mat']]]
}
const presets={
 yorkville:['walnut','stone','perimeter','warm','bronze'],
 pacific:['oak','terrazzo','panel','neutral','steel'],
 metropolitan:['marble','slate','linear','cool','steel']
}
const brightness='Brightness|Luminosité'
const keys=Object.keys(materials)
const glyph=path=>`<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
const stringify=o=>JSON.stringify(o).replaceAll('"','&quot;')
export const finishesForPlan=stringify({presets,finishes:keys.map(k=>[k,Object.fromEntries(materials[k][2])])})
export const config=stringify({keys,presets})
function ridePanel(t){
 const floors=['Lobby|Hall','Garden|Jardin','Gallery|Galerie','Library|Bibliothèque','Pool|Piscine','Gym|Gym','Offices|Bureaux','Restaurant','Lounge|Salon','Rooftop|Terrasse']
 const level=n=>`<button type="button" data-stop="${n}" aria-pressed="false" aria-label="${n} ${t(floors[n-1])}"><b>${n}</b> <span>${t(floors[n-1])}</span></button>`
 return `<div class="ride-panel" hidden>
 <div class="ride-screen">
 <div class="ride-level" aria-hidden="true"><span data-level>01</span><span data-direction>${icon('up')}${icon('down')}</span></div>
 <div class="ride-info"><strong data-place></strong><span data-phase></span></div>
 <div class="ride-track"><span></span></div>
 </div>
 <span class="sr-only" role="status" aria-atomic="true" data-announce></span>
 <div class="ride-choices">
 <p>${t('Choose a floor|Choisissez un étage')}</p>
 <div class="ride-floors" role="group" aria-label="${t('Floors|Étages')}">${[9,10,7,8,5,6,3,4,1,2].map(level).join('')}</div>
 </div>
 <div class="ride-doors" role="group" aria-label="${t('Doors|Portes')}">
 <button type="button" data-door="open">${glyph('M2 5v14M22 5v14M10 6l-6 6 6 6zM14 6l6 6-6 6z')}${t('Open|Ouvrir')}</button>
 <button type="button" data-door="close">${glyph('M2 5v14M22 5v14M5 6l6 6-6 6zM19 6l-6 6 6 6z')}${t('Close|Fermer')}</button>
 </div>
 <button type="button" data-back-design>${icon('prev')}${t('Back to design|Retour au design')}</button>
 </div>`
}
export function makeStudio(t,ask,over,interiorPage=false){
 const sub=t('Choose a collection, then customize each finish. Tap a marker to change that part of the cab.|Choisissez une collection et personnalisez les finis. Touchez un repère pour modifier cet élément de la cabine.')
 const undo=t('Undo|Annuler')
 const expand=t('Enlarge design|Agrandir le visuel')
 const save=t('Save image|Enregistrer l’image')
 const name=t('Cab design|Design de cabine')
 const poses=[['home','Cabin|Cabine'],['corner','Corner|Angle'],['doors','Doors|Portes'],['top','Ceiling|Plafond'],['bottom','Floor|Sol']]
 const action=(data,txt,path)=>`<button type="button" data-${data} title="${t(txt)}" aria-label="${t(txt)}">${path?glyph(path):icon(data==='left'?'prev':'next')}</button>`
 const camera=`<div class="cab-views" role="group" aria-label="${t('Camera angles|Angles de vue')}" hidden>
 ${action('left','Turn left|Tourner à gauche')}
 ${poses.map(([id,name])=>`<button type="button" data-pose="${id}" aria-pressed="false">${t(name)}</button>`).join('')}
 ${action('right','Turn right|Tourner à droite')}
 </div>`
 const tools=`<div class="look-tip" hidden>${glyph('M3 11c-3 2.5 2 6 9 6h3m4-1c5-1 5-6-1-7M12 3l-4 4 4 4m-4-4h6m-2 7 3 3-3 3')}${t('Drag to look around|Glissez pour explorer')}</div>
 <div class="scene-tools">
 <button type="button" data-sound aria-pressed="false" aria-label="${t('Elevator sounds|Sons de l’ascenseur')}" title="${t('Elevator sounds|Sons de l’ascenseur')}">
 ${glyph('M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5')}${glyph('M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12')}</button>
 ${action('pins','Show finish markers|Afficher les repères','M2 12s3.4-7 10-7 10 7 10 7-3.4 7-10 7-10-7-10-7Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0')}
 <button data-expand aria-label="${expand}" title="${expand}">${glyph('M4 10V4h6M4 4l6 6m10 4v6h-6m6 0-6-6')}</button>
 ${action('close-room','Close|Fermer','M5 5l14 14M19 5 5 19')}
 </div>
 <button type="button" data-ride aria-haspopup="dialog">${glyph('M3 21V6h18v15H3zm9-15v15M6 4l2-2 2 2m4-2 2 2 2-2')}${t('Ride the elevator|Faire un tour')}</button>
 <div class="ride-angles" role="group" aria-label="${t('Camera angles|Angles de vue')}">
 <button type="button" data-aim="doors">${t('Doors|Portes')}</button>
 <button type="button" data-aim="panel">${t('Buttons|Boutons')}</button>
 <button type="button" data-aim="home">${t('Cabin|Cabine')}</button>
 </div>
 <div class="cab-zoom" hidden>${action('closer','Zoom in|Agrandir','M5 12h14M12 5v14')}${action('farther','Zoom out|Réduire','M5 12h14')}</div>
 <span id="look-help" class="sr-only">${t('Drag or use arrow keys to look around. Use plus or minus to zoom. Press Home to reset the view.|Glissez ou utilisez les flèches pour explorer la cabine. Réglez le zoom avec les touches plus et moins. Appuyez sur Début pour rétablir la vue.')}</span>`
 return `<section id="studio" aria-labelledby="studio-title">
 <div class="studio-intro">${over(t('Elevated interiors · 3D|Design intérieur Elevated · 3D'))}
 <h2 id="studio-title">${t(interiorPage?'Choose your cab finishes|Choisissez les finis de la cabine':'Design your cab.|Créez votre cabine.')}</h2><p>${sub}</p></div>
 <div class="cab-stage"><div class="cab-viewer">
 <div class="cab-art">
 <img class="cab-fallback" width="1254" height="1254" src="/assets/images/yorkville.webp" loading="lazy" alt="${t('Walnut cab with a bronze handrail and limestone floor|Cabine en noyer avec main courante en bronze et sol en calcaire')}">
 <canvas width="1254" height="1254" role="img" aria-label="${name}"></canvas>
 <div class="markers" hidden>${keys.map(key=>`<button data-pin="${key}" aria-label="${t(materials[key][0])}" aria-controls="choices-${key}" title="${t(materials[key][0])}"><span>${icon('plus')}</span></button>`).join('')}${tools}</div>
 </div>
 ${camera}</div>
 <div class="studio-error" role="alert" hidden>${t('The live view could not load. You can still choose finishes and review them in your request.|L’aperçu ne s’est pas chargé. Vous pouvez choisir les finis et les vérifier dans votre demande.')}</div>
 </div>
 <div class="cab-editor js">
 <div class="collections" role="group" aria-label="${t('Collections|Collections')}">
 ${finishes.map(([id,n])=>`<button type="button" aria-pressed="false" data-finish="${id}"><img width="48" height="48" loading="lazy" data-material="/assets/images/${id}.webp" alt="">${n}</button>`).join('')}</div>
 <div class="cab-tabs" role="group" aria-label="${t('Customize|Personnaliser')}">
 ${keys.map(key=>`<button type="button" id="tab-${key}" data-category="${key}" aria-expanded="false" aria-controls="choices-${key}">${glyph(materials[key][1])}<span>${t(materials[key][0])}</span></button>`).join('')}</div>
 ${keys.map(key=>`<div class="choice-panel" role="group" id="choices-${key}" aria-labelledby="tab-${key}" hidden>
 <div class="samples">
 ${materials[key][2].map(([id,name])=>`<button type="button" data-part="${key}" data-sample="${id}" aria-pressed="false"><span class="chip">${icon('check')}</span>${t(name)}</button>`).join('')}
 </div>
 ${key==='light'?`<label class="dimmer">${t(brightness)}<input type="range" min="55" max="110" step="5" value="100" id="cab-brightness"><span>100%</span></label>`:''}
 </div>`).join('')}
 <div class="cab-history"><span id="cab-name" aria-live="polite"></span>
 <button type="button" data-undo disabled>${glyph('M8 4 3 9l5 5M3 9h12a6 6 0 0 1 0 12h-3')}${undo}</button>
 <button type="button" data-reset>${t('Reset|Réinitialiser')}</button></div>
 <div class="cab-actions">${ask('interiors',t('Quote this design|Chiffrer ce concept'),'button ink','ne','data-design="yorkville"')}<button type="button" data-save-image disabled>${glyph('M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5')}${save}</button></div>
 <span id="cab-description" class="sr-only" aria-live="polite"></span>
 </div>
 <noscript><p>${t('Choose finishes in your request.|Choisissez les finis dans votre demande.')}</p>${ask('interiors')}</noscript>
 <dialog id="cab-large" aria-label="${name}">${ridePanel(t)}</dialog>
 </section>`
}
export function designFields(t,select,url){
 const none=['','No preference|Aucune préférence']
 return `<div id="design-fields">
 ${select('finish','Cab collection|Collection',[none,...finishes.map(([k,n])=>[k,n]),['custom','Custom|Sur mesure']])}
 <div class="cab-config">
 <canvas id="quoted-cab" hidden width="1254" height="1254" role="img" aria-label="${t('Selected cab finishes|Finis de cabine choisis')}"></canvas>
 <div class="cab-fields">${keys.map(k=>select('cab-'+k,materials[k][0],[none,...materials[k][2]])).join('')}
 ${select('cab-level',brightness,[none,...Array.from({length:12},(_,j)=>[55+j*5,(55+j*5)+'%'])])}</div></div>
 <a href="${url('interiors')}#studio" class="under">${t('Open cab designer|Ouvrir le configurateur')} ${icon('ne')}</a>
 </div>`
}
