# Cahier de normes graphiques — Nova Inspection Bâtiment (NIB)

Version web du guide d’identité visuelle de Nova Inspection Bâtiment, conçu dans Figma.

## Contenu
- 16 pages : présentation de la marque, logo, couleurs, typographie, éléments graphiques, imagerie, do’s & don’ts, applications, mockups.
- Mode présentation plein écran (flèches du clavier, balayage sur mobile, Échap pour quitter).
- Téléchargements : PDF complet, logo SVG et PNG, codes couleur copiables.

## Structure
```
index.html   page principale
styles.css   styles (couleurs et typographie de la marque)
app.js       sommaire, mode présentation, copie des couleurs
pages/       les 16 pages exportées depuis Figma (1920 × 1080)
assets/      PDF, logos, favicon
vercel.json  configuration Vercel (site statique)
```

## Mettre à jour depuis Figma (automatique)
Le workflow **« Mettre à jour depuis Figma »** (`.github/workflows/sync-figma.yml`) exporte les 16 pages depuis Figma, régénère le PDF, puis pousse le résultat : Vercel redéploie le site dans la minute.

- **À la demande** : onglet **Actions** du dépôt → *Mettre à jour depuis Figma* → **Run workflow**.
- **Chaque nuit** (vers 3 h, heure de Paris) : il ne publie que si le fichier Figma a été modifié.
- Prérequis : un secret GitHub `FIGMA_TOKEN` (jeton d'accès personnel Figma, lecture seule sur *File content*).

Les pages exportées sont listées dans `scripts/figma-pages.json` (identifiants des frames, dans l'ordre). Si vous **ajoutez, supprimez ou réordonnez** des pages dans Figma, mettez à jour cette liste ainsi que le tableau `PAGES` de `app.js`. Une simple modification du contenu d'une page ne demande rien.

En local : `cd scripts && npm ci && FIGMA_TOKEN=… node sync-figma.mjs` (`--force` pour exporter même sans changement, `--pdf-only` pour seulement refaire le PDF).

Mise à jour manuelle : réexporter les pages en PNG 1920 × 1080 dans `pages/` (`01.png` … `16.png`), `node scripts/sync-figma.mjs --pdf-only`, puis `git commit` et `git push`.

## Lancer en local
```
npx serve .
```

© 2026 Nova Inspection Bâtiment
