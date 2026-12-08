/*
 * ===================================================================
 *  OÙ METTRE TES IMAGES
 * ===================================================================
 *  Dépose tes fichiers dans le dossier  web/public/images/
 *  avec EXACTEMENT les noms ci-dessous. Rien d'autre à faire :
 *  le site les affiche automatiquement.
 *
 *  Tant qu'une image manque, un cadre « Image à ajouter » s'affiche
 *  en développement, et une illustration de remplacement en production.
 *
 *  Conseils : JPG ou WebP, largeur 1600 px max, moins de 300 Ko.
 *  Utilise uniquement des photos dont tu as les droits, et jamais
 *  de photo d'une personne identifiable sans son accord.
 * ===================================================================
 */

export const IMAGES = {
  // Grande photo de fond de l'accueil, derrière la pirogue (facultatif)
  hero: '/images/accueil.jpg',
  // Section « La route » : pirogues sur une plage de départ
  route: '/images/route-plage.jpg',
  // Section « Aux jeunes »
  jeunes: '/images/jeunes.jpg',
  // Section « Aux parents »
  parents: '/images/parents.jpg',
}

// Section « En images » : ajoute ou retire des lignes librement.
// Les légendes sont en français (fr) et en wolof (wo).
export const GALERIE = [
  { src: '/images/galerie/1.jpg', fr: 'Pirogues sur la plage de Mbour', wo: 'Gaal yi ci tefesu Mbuur' },
  { src: '/images/galerie/2.jpg', fr: 'Le port de pêche au lever du jour', wo: 'Waaf bi ci suba teel' },
  { src: '/images/galerie/3.jpg', fr: 'Une mère qui attend des nouvelles', wo: 'Benn yaay buy xaar xibaar' },
  { src: '/images/galerie/4.jpg', fr: "L'océan Atlantique au large", wo: 'Géej gu xóot gi' },
]
