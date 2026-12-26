# Dark Mode for eBay

An unofficial dark theme for eBay, for Chrome, Edge, Brave and Opera. Not affiliated with eBay. [Version française plus bas](#français).

- Converts colours one by one: photos, the logo and banners keep theirs
- Three shades: charcoal, pure black, midnight blue
- Adjustable photo brightness
- Dark seller descriptions and Seller Hub charts
- The listing editor and printouts stay light
- Interface in English and French
- `Alt + Shift + N` to toggle, or match your computer's theme

## Install

1. Download the repository (**Code > Download ZIP**) and unzip it in a folder you will keep.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the folder.
4. Reload any open eBay tabs.

## Files

| File | Role |
| --- | --- |
| `engine.js` | Converts style sheets, inline styles and charts |
| `content.js` | Applies the settings as the page starts loading |
| `background.js` | Keyboard shortcut, icon, style sheets the page cannot read |
| `settings.js` | Default settings |
| `textes.js`, `_locales/` | English and French text |
| `popup/` | Settings window |

Settings stay in your browser and no data is sent. See the [privacy policy](PRIVACY.md).

The extension is free and complete. If you find it useful, you can [buy me a coffee](https://ko-fi.com/melchiorczr).

## Français

Un thème sombre non officiel pour eBay. L'interface est en français et en anglais.

1. Télécharge le dépôt (**Code > Download ZIP**) et décompresse-le dans un dossier que tu gardes.
2. Ouvre `chrome://extensions` et active le **Mode développeur**.
3. Clique sur **Charger l'extension non empaquetée** et choisis le dossier.
4. Recharge les onglets eBay déjà ouverts.

Raccourci : `Alt + Maj + N`.
