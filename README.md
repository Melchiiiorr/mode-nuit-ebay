# Mode nuit pour eBay

*English: an unofficial dark theme for eBay (Chrome, Edge, Brave, Opera). The interface is available in French and English. Download the repository, open `chrome://extensions`, turn on Developer mode and load the folder with "Load unpacked".*

Un thème sombre pour eBay, pour Chrome, Edge, Brave et Opera. Extension non officielle, sans lien avec eBay.

- Convertit les couleurs une par une : les photos, le logo et les bannières gardent les leurs
- Trois teintes : anthracite, noir pur, bleu nuit
- Luminosité des photos réglable
- Descriptions des vendeurs et graphiques de l'espace vendeur en sombre
- Éditeur d'annonce et impressions laissés en clair
- Interface en français et en anglais
- Raccourci `Alt + Maj + N`, ou suivi du thème de l'ordinateur

## Installation

1. Télécharge le dépôt (**Code > Download ZIP**) et décompresse-le dans un dossier que tu gardes.
2. Ouvre `chrome://extensions` et active le **Mode développeur**.
3. Clique sur **Charger l'extension non empaquetée** et choisis le dossier.
4. Recharge les onglets eBay déjà ouverts.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `engine.js` | Convertit les feuilles de style, les styles directs et les graphiques |
| `content.js` | Applique les réglages dès le début du chargement |
| `background.js` | Raccourci clavier, icône, lecture des feuilles de style bloquées |
| `settings.js` | Réglages par défaut |
| `textes.js`, `_locales/` | Textes en français et en anglais |
| `popup/` | Fenêtre de réglages |

Les réglages restent dans le navigateur. L'extension n'envoie aucune donnée.
Voir la [politique de confidentialité](CONFIDENTIALITE.md).

## Soutenir

L'extension est gratuite et complète. Si elle t'est utile, tu peux [m'offrir un café](https://ko-fi.com/melchiorczr).
