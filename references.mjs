import {icon} from './icons.mjs'

// One public reference for a specific visitor decision. The provincial examples
// identify their jurisdiction. A single URL below denotes an English-only source.
const references={
 control:[
  'Canadian Elevator Contractors Association|Association canadienne des entrepreneurs en ascenseurs',
  'Maintenance control programs and logbooks|Programmes de contrôle de l’entretien et registres',
  'https://ceca-acea.org/mcp/'
 ],
 maintenance:[
  'Technical Safety BC · British Columbia|Technical Safety BC · Colombie-Britannique',
  'What the maintenance directive covers|Portée de la directive sur l’entretien obligatoire',
  'https://www.technicalsafetybc.ca/regulatory-resources/regulatory-notices/directive-mandatory-maintenance-proposed'
 ],
 outage:[
  'TSSA · Ontario',
  'Outage reporting for residential buildings and long-term care homes|Signalement des pannes dans les immeubles résidentiels et les foyers de soins de longue durée',
  'https://www.tssa.org/elevator-availability'
 ],
 inspection:[
  'TSSA · Ontario',
  'Elevating device inspections|Inspections des appareils élévateurs',
  'https://www.tssa.org/elevating-devices-inspections'
 ],
 alterations:[
  'Technical Safety BC · British Columbia|Technical Safety BC · Colombie-Britannique',
  'Major and minor elevator alterations|Modifications majeures et mineures des ascenseurs',
  'https://www.technicalsafetybc.ca/regulatory-resources/regulatory-notices/directive-major-and-minor-alterations'
 ],
 cabin:[
  'Technical Safety BC · British Columbia|Technical Safety BC · Colombie-Britannique',
  'Changes to cab finishes, lighting and doors|Modifications des finis, de l’éclairage et des portes de cabine',
  'https://www.technicalsafetybc.ca/regulatory-resources/regulatory-notices/information-bulletin-elevating-devices-car-alterations'
 ],
 design:[
  'Technical Safety BC · British Columbia|Technical Safety BC · Colombie-Britannique',
  'Design responsibilities for architects and engineers|Responsabilités des architectes et des ingénieurs en conception',
  'https://www.technicalsafetybc.ca/technologies/elevating-devices/professional-practice-guidelines-for-elevating-devices'
 ],
 codes:[
  'Canadian Board for Harmonized Construction Codes|Comité canadien de l’harmonisation des codes de construction',
  'How provinces and territories adopt model codes|Adoption des codes modèles par les provinces et les territoires',
  'https://cbhcc-cchcc.ca/en/provincial-territorial-adoption/|https://cbhcc-cchcc.ca/fr/adoption-provinciale-territoriale/'
 ],
 access:[
  'Accessibility Standards Canada|Normes d’accessibilité Canada',
  'CSA/ASC B651 · Accessible design for the built environment|CSA/ASC B651 · Conception accessible pour l’environnement bâti',
  'https://accessible.canada.ca/standards-and-technical-guides/standards-and-technical-guides-database/csa-asc-b651-accessible-design-built-environment|https://accessibilite.canada.ca/normes-et-guides-techniques/base-de-donnees-des-normes-et-des-guides-techniques/csa-asc-b651-conception-accessible-pour-lenvironnement-bati'
 ],
 home:[
  'Accessibility Standards Canada|Normes d’accessibilité Canada',
  'Planning travel between floors in accessible-ready homes|Planifier les déplacements entre les étages d’un logement prêt à l’accessibilité',
  'https://accessible.canada.ca/standards-and-technical-guides/standards-and-technical-guides-database/can-asc-282025-accessible-ready-housing/15-interior-vertical-paths-travel|https://accessibilite.canada.ca/normes-et-guides-techniques/base-de-donnees-des-normes-et-des-guides-techniques/can-asc-282025-logements-prets-laccessibilite/15-voies-de-circulation-verticales-interieures'
 ],
 funding:[
  'Government of Canada|Gouvernement du Canada',
  'Enabling Accessibility Fund · Projects and eligibility|Fonds pour l’accessibilité · Projets et admissibilité',
  'https://www.canada.ca/en/employment-social-development/programs/enabling-accessibility-fund.html|https://www.canada.ca/fr/emploi-developpement-social/programmes/fonds-accessibilite.html'
 ]
}

const topics={
 maintenance:'control','compare-contracts':'maintenance',switch:'control',
 'maintenance-cost':'maintenance','national-contracts':'codes',
 'property-managers':'outage',monitoring:'outage',testing:'inspection',
 modernization:'alterations','repair-or-modernize':'alterations',
 'capital-plan':'codes','elevator-replacement':'codes',
 'door-modernization':'cabin',interiors:'cabin',
 installation:'codes','design-resources':'design','technical-library':'codes',
 consulting:'design',escalators:'maintenance','moving-walks':'maintenance',
 'passenger-elevators':'access','automatic-doors':'access','lula-elevators':'access',
 accessibility:'funding','home-elevators':'home','through-floor-lifts':'home',stairlifts:'home'
}

export function reference(id,t){
 const entry=references[topics[id]]
 if(!entry)return ''
 const [publisher,topic,destination]=entry
 const lang=destination.includes('|')?t('en|fr'):'en'
 const note=lang==='en'?t('| (en anglais)'):''
 return `<aside class="source-note" aria-label="${t('External reference|Source externe')}">
 <a href="${t(destination)}" hreflang="${lang}" rel="noreferrer">
 <span>${t(publisher)}</span><strong>${t(topic)}${note}</strong>${icon('ne')}
 </a></aside>`
}
