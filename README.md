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

## Mettre à jour
1. Modifier le fichier Figma, puis réexporter les pages modifiées en PNG 1920 × 1080 dans `pages/` (mêmes noms : `01.png` … `16.png`).
2. `git commit` puis `git push` : Vercel redéploie automatiquement.

## Lancer en local
```
npx serve .
```

© 2026 Nova Inspection Bâtiment
