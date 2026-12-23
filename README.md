# Garage

Entretenir soi-même une **Peugeot 107 1.4 HDi** (même base que la Citroën C1 et la Toyota Aygo) ou une **Fiat Panda 2 (169) 1.2 essence** : la voiture en 3D, en fil de fer, et une fiche pas à pas derrière chaque pièce. Appli Android, sans réseau, sans compte, sans publicité.

<img src="captures/1-choix.png" width="200"> <img src="captures/2-dessous-107.png" width="200"> <img src="captures/3-habitacle-panda.png" width="200">

- Touchez le capot, une porte, une roue ou un pare-chocs : la voiture s'ouvre à cet endroit.
- Moteur, habitacle, roues et dessous en 3D, avec le nom de chaque pièce.
- Fiches : vidange, freins, suspension, éclairage, batterie, courroies, embrayage et plus, avec des vues éclatées et des liens vers des vidéos en français.
- Recherche : tapez « vidange » ou « ampoule ».
- Vos propres photos peuvent être ajoutées aux fiches. Elles restent dans le téléphone.

## À savoir

La forme des voitures est calculée d'après des photos et les dimensions officielles. Les pièces cachées sont à leur place habituelle, pas mesurées. Vérifiez toujours les références et les couples de serrage dans la documentation de votre voiture ; en cas de doute, confiez la réparation à un professionnel. Ce projet n'est lié ni à Fiat, ni à Peugeot, ni à Citroën, ni à Toyota.

## Construire depuis le code

Toute l'appli est dans `android/app/src/main/assets/` : `index.html` (écrans), `voitures3d.js` et `moteur3d.js` (dessins 3D), `eclates*.js` (vues éclatées), `data.js` (fiches). Aucune dépendance.

`python android/build_apk.py` construit l'APK (JDK 17, Gradle 8, SDK Android). Pour essayer sur un PC, ouvrez `index.html` dans un navigateur.

## Licence

MIT, voir `LICENSE`.
