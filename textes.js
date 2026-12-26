/* Textes de l'interface, en français et en anglais */
globalThis.EBN_TEXTES = {
  fr: {
    nom: 'Mode nuit pour eBay', titre: 'Mode nuit', basculer: 'Activer ou couper le mode nuit',
    clair: 'eBay est en clair', sombre: 'eBay est en sombre', pause: 'En pause : ton système est en clair',
    teinte: 'Teinte', anthracite: 'Anthracite', noir: 'Noir pur', nuit: 'Bleu nuit',
    photos: 'Luminosité des photos', photosAide: 'Survole une photo pour la voir à 100 %.',
    desc: 'Descriptions des vendeurs', descAide: "Assombrit aussi le texte de l'annonce.",
    auto: "Suivre l'ordinateur", autoAide: "Sombre seulement si ton système l'est.",
    cafe: 'Offrir un café', langue: 'Langue', maj: 'Maj', raccourci: 'pour basculer', nonOfficiel: 'Non officiel',
    actif: 'activé', coupe: 'coupé'
  },
  en: {
    nom: 'Night Mode for eBay', titre: 'Night mode', basculer: 'Turn night mode on or off',
    clair: 'eBay is light', sombre: 'eBay is dark', pause: 'Paused: your system is in light mode',
    teinte: 'Shade', anthracite: 'Charcoal', noir: 'Pure black', nuit: 'Midnight blue',
    photos: 'Photo brightness', photosAide: 'Hover over a photo to see it at 100%.',
    desc: 'Seller descriptions', descAide: 'Also darkens the listing text.',
    auto: 'Match my computer', autoAide: 'Dark only when your system is.',
    cafe: 'Buy me a coffee', langue: 'Language', maj: 'Shift', raccourci: 'to toggle', nonOfficiel: 'Unofficial',
    actif: 'on', coupe: 'off'
  }
};
globalThis.EBN_LANGUE = (choix) => choix || (chrome.i18n.getUILanguage().toLowerCase().startsWith('fr') ? 'fr' : 'en');
