# Défi Pompes à deux — dossier de passation

En ligne : https://p5wmt65pvz-wq.github.io/memoclass/pompes/
Propriétaire : Adrien (16 ans, parle français, messages dictés, réponses courtes).
Créé le 22/12/2026. Ce fichier résume tout ce qu'il faut pour reprendre dans une nouvelle conversation.

## L'idée
Inspirée d'une vidéo de son Google Drive (défi pompes entre amis) : chaque jour une pompe de plus
(jour 1 = 1 pompe, jour 2 = 2…). Deux amis font le défi ensemble ; le premier qui rate un jour a perdu.
C'est une **appli** (pas un jeu) pour compter, garder les comptes et comparer, entre amis.

## Ce qui existait en v2 (toujours là, voir v3 plus bas)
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
- `persos.js` : branché en v3 (voir plus bas) — 8 persos à collectionner dessinés en SVG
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


## v3 du 22/12/2026 (nuit) : données à l'abri, plusieurs amis, guide, persos
### Ne jamais perdre les données (fait)
- `navigator.storage.persist()` demandé à chaque geste utile (bienvenue, fin de séance, ajout d'ami, récupération) ;
  état affiché dans Réglages › « Mes données en sécurité ».
- **Plusieurs amis** : `E.amis[id] = {id, nom, e, vu, ajoute, archive, att}` ; `e` = copie complète de l'état de l'ami
  (prénom, jours, début, gage, heure, persos, compagnon, liste de ses amis). `E.choix` = ami comparé (puces sur
  l'accueil et dans Stats). Chacun garde son propre premier jour (`debOf(j)`) : le début et le gage ne se synchronisent plus.
- **Migration** v2 → v3 (`E.v=3`) : `E.pote`/`E.relie` deviennent un ami, `pompes.attente` sa file de vidéos, l'ancien
  état est recopié tel quel dans `localStorage` `pompes.etat.v2`. Anciennes vidéos `pote:…` attribuées à `E.ancien`.
- **Sauvegarde croisée** : à chaque connexion, message `salut`/`etat` = `{e: mon état, toi: ma copie de ton état}` ;
  `fusionMoi()` ne fait qu'ajouter (max par jour, persos, amis manquants), jamais retirer. Compatible avec l'ancienne version.
- **Reconnexion automatique** à chaque ami (`appelle()` toutes les 15 s, onglet visible). Code à 6 chiffres une seule fois par ami.
- **Retirer un ami = l'archiver** (`archive`), son historique reste ; « Rajouter » (Réglages, sans code) ou un nouveau code
  le remet avec tout son historique. Un ami archivé n'est plus contacté (connexion refusée).
- **Clé de récupération** = l'identifiant de l'appli (`E.id` sans `pompes-`, ~20 chiffres, `cleAff()`), affichée dans
  Réglages avec « Me l'envoyer » (partage / courriel), « Enregistrer » (.txt), « Copier ». « Récupérer mes données »
  (bienvenue ou Réglages) : on reprend cet identifiant (`E.restaure`), le premier ami qui ouvre l'appli renvoie tout
  (pompes, persos, liste d'amis, puis les vidéos via `mesVideos`) ; on se reconnecte ensuite aux autres amis tout seul.
  Limite : un ami doit ouvrir l'appli ; si l'ancien appareil est encore ouvert avec la même clé, message et nouvel essai.
  Sécurité : quiconque connaît l'identifiant (tes amis) pourrait se faire passer pour toi ; acceptable entre amis, écrit dans les mentions.
- **Fichier de sauvegarde** (JSON avec état complet + vidéos en base64) et restauration (aussi depuis l'écran de bienvenue).
- **Conseil écran d'accueil** (carte sur l'accueil, « Plus tard » = 7 jours) : Safari efface après 7 jours sans visite.
- `mentions-legales.html` mis à jour (données échangées, copie chez les amis, clé, fichier, stockage persistant).

### Guide, persos, animations (fait)
- Guide de départ en 5 étapes présenté par Braise (`dGuide`, `GUIDE`), une seule fois (`E.guideVu`), « Passer »,
  « Revoir le guide » dans Réglages. Les anciens joueurs ne le voient pas imposé.
- Onglet **Persos** : collection (`rendrePersos`), conditions `OBJ` / `progresPersos()` (Nuage = `E.moi.unCoup`, Glaçon =
  jours réussis le même jour qu'au moins un ami), déblocage gardé dans `E.moi.persos` (sauvegardé chez les amis),
  fenêtre « Nouveau perso débloqué ! » (`dPerso`), choix du compagnon (`E.compagnon`).
- **Compagnon** qui se balade en bas de l'écran (`#compagnon`, `balade()`, transform seulement), parle quand on le
  touche (`parle()`), désactivable (Réglages, `E.sansCompagnon`), immobile si « réduire les animations ».
- **Coach pendant la séance** (`#coach`, `coach()`) : « Plus qu'une ! », « Plus que 3 ! », humeurs effort/joie. Il est
  dans l'interface, pas dans le canvas `#vue` : il n'apparaît pas dans la vidéo.
- Animations : entrée des onglets en cascade avec ressort (`.vue.on>*`, `--ressort`), pastille de navigation qui glisse
  (`#navInd`), chiffres qui défilent et sautent (`compteur`, `saute`), fenêtres qui montent, cartes qui se soulèvent au survol.
- Fluidité : onglets cachés en `content-visibility:hidden` (repli `display:none`), préchauffés pendant un temps mort
  (`prechauffe`), Stats et Persos calculés à l'avance (`plusTard`), animations des Stats étalées sur plusieurs images.

### Tests (tous passés le 22/12 au soir)
`python3 -m http.server 8131` à la racine de memoclass, `npm i axe-core` dans `tests/`, puis :
- `node verif.cjs` : axe-core 0 défaut (bienvenue, récupération, guide, accueil, stats, persos, nouveau perso,
  réglages, ajouter un ami, mentions), 0 hôte externe, 0 erreur HTTP/console, hors connexion OK.
- `node pompes.cjs` : comptage, liaison par code, direct, vidéo mp4, 390 px sans débordement.
- `node donnees.cjs` (17 vérifications) : 3 appareils reliés, copies croisées, vidéo transmise, puces ; Lucas vide
  tout son navigateur puis récupère avec sa clé via Adrien (pompes, amis, vidéo) et se reconnecte seul à Emma ;
  retrait puis rajout sans code ; sauvegarde fichier, effacement, restauration ; migration de l'ancien format.
- `node fluide.cjs` : processeur ×4, 1366×768 et 390 px, ~630 images, 0 au-delà de 50 ms (pire 50,0 ms = 3 images d'écran).
- `node stats.cjs`, `node persos.cjs` : captures.

## Demandes d'Adrien pas encore faites (à reprendre)
1. **Rivalité** — propositions à lui faire choisir (rien de codé) :
   - Semaine : celui qui fait le plus de pompes dans la semaine gagne (les pompes en plus comptent), classement entre amis.
   - Duel en direct : deux amis lancent une séance en même temps, le compteur de l'autre s'affiche en grand.
   - Bouclier : gagné tous les 7 jours, il sauve une série si on rate un jour.
   - Défi surprise du jour (ex. « 5 pompes lentes en plus »).
   - Handicap pour celui qui est derrière (ses pompes en plus comptent double).
   - Trophées et classement entre tous les amis.
2. **Comptes en ligne** (sauvegarde même si tout le monde perd son téléphone) : il faut un serveur (Supabase ou Firebase,
   gratuit) dont le compte doit être ouvert par un parent (Adrien a 16 ans), et une mise à jour de la confidentialité
   (données sur un serveur, RGPD, mineurs). Pas fait : à décider avec lui.
3. **Site multi-défis** (idée du 22/12) : choisir son défi (pompes, abdos, gainage…), promu par les vidéos « défi » de
   début janvier ; mesurer la demande avec « commente DÉFI » + lien en bio. Rappel programmé vendredi 25/12 à 10 h 07.
4. Jamais testé sur de vrais téléphones : `storage.persist()` sur Safari iPhone, partage de la clé, reconnexion entre
   plusieurs vrais appareils, fichier de sauvegarde lourd (beaucoup de vidéos).

Règles : il veut un design chaleureux, simple, intuitif, entre amis ; pas de « pote », « machin » ;
textes ni trop longs ni trop courts ; tout gratuit et réversible se fait sans lui demander.
