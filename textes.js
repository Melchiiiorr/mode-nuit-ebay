/* Textes de l'interface, en français et en anglais */
globalThis.EBN_TEXTES = {
  fr: {
    nom: 'Dark Mode for eBay', titre: 'Mode sombre', basculer: 'Activer ou couper le mode sombre',
    clair: 'eBay est en clair', sombre: 'eBay est en sombre', pause: 'En pause : ton système est en clair',
    teinte: 'Teinte', anthracite: 'Anthracite', noir: 'Noir pur', nuit: 'Bleu nuit',
    photos: 'Luminosité des photos', photosAide: 'Survole une photo pour la voir à 100 %.',
    desc: 'Descriptions des vendeurs', descAide: "Assombrit aussi le texte de l'annonce.",
    auto: "Suivre l'ordinateur", autoAide: "Sombre seulement si ton système l'est.",
    cafe: 'Offrir un café', langue: 'Langue', maj: 'Maj', raccourci: 'pour basculer', nonOfficiel: 'Non officiel',
    projets: 'Mes autres projets', kyslo: 'Créer des affiches et flyers gratuitement', meca: 'Mes boutiques : impression 3D, pièces auto et moto',
    actif: 'activé', coupe: 'coupé'
  },
  en: {
    nom: 'Dark Mode for eBay', titre: 'Dark mode', basculer: 'Turn dark mode on or off',
    clair: 'eBay is light', sombre: 'eBay is dark', pause: 'Paused: your system is in light mode',
    teinte: 'Shade', anthracite: 'Charcoal', noir: 'Pure black', nuit: 'Midnight blue',
    photos: 'Photo brightness', photosAide: 'Hover over a photo to see it at 100%.',
    desc: 'Seller descriptions', descAide: 'Also darkens the listing text.',
    auto: 'Match my computer', autoAide: 'Dark only when your system is.',
    cafe: 'Buy me a coffee', langue: 'Language', maj: 'Shift', raccourci: 'to toggle', nonOfficiel: 'Unofficial',
    projets: 'My other projects', kyslo: 'Make posters and flyers for free', meca: 'My shops: 3D prints, car and motorcycle parts',
    actif: 'on', coupe: 'off'
  }
};
globalThis.EBN_LANGUE = (choix) => choix || (chrome.i18n.getUILanguage().toLowerCase().startsWith('fr') ? 'fr' : 'en');
