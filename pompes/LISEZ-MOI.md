# Défi Pompes à deux — dossier de passation

En ligne : https://p5wmt65pvz-wq.github.io/memoclass/pompes/
Propriétaire : Adrien (16 ans, parle français, messages dictés, réponses courtes).
Créé le 22/12/2026. Ce fichier résume tout ce qu'il faut pour reprendre dans une nouvelle conversation.

## L'idée
Inspirée d'une vidéo de son Google Drive (défi pompes entre amis) : chaque jour une pompe de plus
(jour 1 = 1 pompe, jour 2 = 2…). Deux amis font le défi ensemble ; le premier qui rate un jour a perdu.
C'est une **appli** (pas un jeu) pour compter, garder les comptes et comparer, entre amis.

## Ce qui existe (v2, en ligne)
- `index.html` : toute l'appli, un seul fichier. Thème clair et chaleureux (`--bg:#fff7ef`, orange `--fire`,
  vert pour le partenaire), polices Bricolage Grotesque + Inter (servies par le site, `polices/`).
- Accueil : « Salut Prénom 👋 », anneau du jour, série 🔥, un seul gros bouton « Filmer mes pompes »,
  lien « Pas de caméra ? Compter en touchant l'écran », carte « Vous deux aujourd'hui », bouton
  « Relancer » (partage d'un texte, ou WhatsApp sur ordinateur), invitation par code à 6 chiffres.
- Caméra : MediaPipe Pose Landmarker lite (servi par le site, `lib/`), angle du coude (descente < 100°,
  remontée > 150°, corps horizontal). Traits verts/rouges qui suivent le corps (canvas `#squel`, PAS
  enregistré) + petit message de cadrage au-dessus des boutons (`#conseil`).
- Vidéo : canvas `#vue` (image miroir + **seulement le compteur en haut à droite**), MediaRecorder mp4.
  Après « Terminer » : aperçu, « Envoyer » (menu de partage du téléphone : WhatsApp, Snap…), « Enregistrer ».
  On ne peut pas viser un numéro WhatsApp avec une vidéo jointe depuis un site (limite de WhatsApp).
- Partenaire : PeerJS 1.5.5 (`lib/peerjs.min.js`), code temporaire `pompes-code-XXXXXX`, puis identifiants
  fixes ; compteur en direct, état et vidéos de preuve (morceaux de 64 Ko) échangés directement.
- Stats : duel animé, « À retenir », « Face à face » (👑), barres 14 jours, courbe cumulée, objectif de
  l'année, calendrier, vidéos de preuve.
- Appli installable : `manifest.webmanifest`, `sw.js` (cache `pompes-v3`, hors connexion, rappel
  `periodicsync`), rappel quotidien en `.ics`, notifications.
- Données : `localStorage` `pompes.etat`, IndexedDB `pompes`/`videos`, `pompes.attente`. Ne pas renommer.
- `mentions-legales.html` : page propre au défi (éditeur anonyme LCEN art. 1-1 II, hébergeur GitHub,
  santé, données, cookies, conditions, crédits et licences).
- `persos.js` : **prêt mais pas encore branché** — 8 persos à collectionner dessinés en SVG
  (`persoSVG(id, humeur)`, humeurs `''`, `'joie'`, `'effort'`). Planche : `tests/persos.cjs`.

## Grande vérification du 22/12/2026 (tout passé)
- Aucun appel à un serveur extérieur au chargement ni à la caméra (polices, MediaPipe, modèle, PeerJS
  hébergés sur le site). Seule la liaison entre amis contacte 0.peerjs.com et stun.l.google.com
  (écrit dans les mentions légales).
- Accessibilité (axe-core, WCAG 2.1 AA) : 0 défaut sur bienvenue, accueil, stats, réglages, mentions.
- HTML (html-validate) : 0 erreur hors styles en ligne ; `#zone` reste une zone tactile `role="button"`.
- Caméra réelle (faux appareil Chromium) : détection chargée en ~4 s, message de cadrage correct.
- Hors connexion : l'appli se rouvre. Manifeste et icônes valides. 0 erreur console, 0 erreur HTTP.
- Liaison à deux, compteur en direct, vidéo mp4 avec compteur : `tests/pompes.cjs`.
- Fluidité (processeur ×4, 1366×768) : 0 image au-delà de 50 ms.

Tests (`tests/`) : servir le dépôt (`python3 -m http.server 8131` à la racine de memoclass), puis
`npm i axe-core` dans `tests/` et `node verif.cjs`, `node pompes.cjs`, `node stats.cjs`.

## Demandes d'Adrien pas encore faites (à reprendre)
1. **Guide de départ** : la première fois seulement, sautable, étape par étape, super simple,
   présenté par un petit perso.
2. **Animations** façon Liquid Glass d'Apple : survols, entrée des onglets, chiffres qui apparaissent
   et bougent (ex. onglet Stats), plus de vie partout. S'inspirer d'autres sites/applis.
3. **Récompenses = persos à collectionner** (`persos.js` prêt : Braise offert, Pépin 3 jours, Bloc 7 jours,
   Patate 100 pompes, Nuage tout en une fois, Bulle 500, Glaçon 7 jours réussis à deux, Le Roi 30 jours).
   Un **petit perso qui se balade** à l'écran et accompagne partout ; pendant la vidéo il **encourage**
   (« Allez, plus qu'une ! »). Références de style : Duolingo (formes rondes, gros yeux, peu de détails),
   Finch (animal qui grandit avec tes habitudes).
4. **Rivalité** : il veut plus de compétition et demande des **propositions** (pas encore choisies) :
   celui qui fait le plus de pompes dans la semaine (les pompes en plus comptent), duel en direct,
   bouclier qui sauve une série, défi surprise du jour, handicap pour celui qui est derrière, trophées.
5. **PRIORITÉ N°1 — ne jamais perdre les données** (messages du 22/12, très insistant : « sinon le site
   est inutile »). Exigences : fermer l'onglet, vider l'appli ou changer de téléphone ne doit rien faire perdre ;
   pas besoin de retaper le code de l'ami après ; **plusieurs amis en même temps** ; supprimer un ami par
   erreur puis le rajouter = tout l'historique revient ; « tout avoir, jamais rien perdre ».
   Faits : fermer l'onglet n'efface rien (localStorage/IndexedDB restent). Risques réels : vider les données du
   navigateur, navigation privée, éviction si l'espace manque (parer avec `navigator.storage.persist()`),
   et Safari qui efface le stockage d'un site non utilisé depuis 7 jours sauf s'il est ajouté à l'écran
   d'accueil (WebKit, 2020).
   Plan sans serveur : persist() ; chaque appareil garde une copie complète des données de tous ses amis
   (et chaque ami garde la tienne = sauvegarde croisée) ; **clé de récupération** personnelle (affichée une
   fois, à garder) qui permet de tout récupérer auprès de n'importe quel ami en ligne ; amis en liste
   (`E.amis`), suppression = archivage, re-ajout = historique restauré ; sauvegarde/restauration par fichier.
   Pour une vraie garantie « même si tout le monde perd son téléphone » : sauvegarde en ligne (Supabase ou
   Firebase, gratuit) — compte à ouvrir par un parent (Adrien a 16 ans) et confidentialité à mettre à jour.
   **Comptes** (message du 22/12) : « crée un compte, que ça sauvegarde les données de chacun ».
   Il faut un serveur (Supabase ou Firebase, gratuit) dont le compte doit être au nom d'un parent
   (Adrien a 16 ans), et mettre à jour la confidentialité (données sur un serveur, RGPD, mineurs).
   Alternative sans serveur : sauvegarde/restauration par fichier ou code.
6. **Site multi-défis** (idée du 22/12) : choisir son défi (pompes, abdos, gainage…), plusieurs styles,
   promu par les vidéos « défi » début janvier ; mesurer la demande avec « commente DÉFI » + lien en bio
   (un lien dans un Short n'est pas cliquable). Rappel programmé vendredi 25/12 à 10 h 07.

Règles : il veut un design chaleureux, simple, intuitif, entre amis ; pas de « pote », « machin » ;
textes ni trop longs ni trop courts ; tout gratuit et réversible se fait sans lui demander.
