# Courtside

Apprendre à lire un match de basket par l'animation interactive.

```bash
npm install
npm run dev
```

## Architecture

```
src/
  engine/        Moteur, indépendant du contenu
    types.ts       Modèle d'une scène : acteurs, keyframes, ballon, étapes, notation
    interpolate.ts Trajectoires spline (Catmull-Rom) + accélérations, ballon, passes, tirs
    useTimeline.ts Horloge déterministe : lecture, ralenti, image par image, étapes, mode guidé
    rig.ts         Silhouettes articulées (gestes) : poses clés, cinématique inverse, caméra 3/4
  court/
    Court.tsx      Demi-terrain NBA aux cotes officielles (pieds), zones surlignables
    Stage.tsx      Rendu d'une scène à l'instant t : joueurs, ballon, traces, notation de coach
    MoveStage.tsx  Vue gros plan des gestes : silhouettes, appuis numérotés, trajet du ballon, panier
    SeasonStage.tsx Classement, play-in et tableau des play-offs
  audio/
    narration.ts   Narration audio synchronisée sur les étapes (voir ci-dessous)
  content/
    modules.ts     Les 9 modules et leurs leçons
    glossary.ts    Chaque terme défini simplement (+ analogie football)
    scenes/        Une scène = un fichier de données, sans code d'animation
      moves/       Gestes techniques (poses clés des silhouettes)
  ui/            Rail, Transport, ContextPanel, RichText (glossaire), Overlays
  views/         HomeView, LessonView
```

Tout l'affichage est une fonction pure du temps `t`. Ajouter une leçon revient
à écrire un fichier dans `content/scenes/` et à le brancher dans `modules.ts`.

Dans les textes, `[[terme]]` ou `[[texte affiché|clé]]` renvoie au glossaire.

## Narration audio (ElevenLabs)

1. Le script de chaque étape est `step.narration`, ou à défaut `step.body`
   sans balisage (`narrationScript()` dans `audio/narration.ts`).
2. Déposez les fichiers dans `public/audio/<sceneId>/<stepId>.mp3`,
   par exemple `public/audio/pick-and-roll/screen.mp3`.
3. Déclarez-les dans `public/audio/manifest.json` :

```json
{ "files": { "pick-and-roll/screen": "pick-and-roll/screen.mp3" } }
```

Chaque scène a aussi une annonce, `<sceneId>/intro` : le titre de la leçon puis
son résumé, lus image figée avant la première étape (Espace ou → pour la passer).

Sans fichier, la narration est simplement indisponible : l'application reste
entièrement utilisable. L'audio suit la lecture, la pause et la vitesse (min. 0,5×).

## Couleurs

L'orange est réservé au ballon (et aux passes, qui sont son trajet). L'interface
utilise le bleu NBA comme accent ; les mots-clés du glossaire sont en rouge.
Attaque en blanc (lettres rouges), défense en bleu, dans toutes les scènes.

## Narration : génération

1. `npx esbuild scripts/narration-scripts.ts --bundle --platform=node --format=esm --outfile=/tmp/ns.mjs && node /tmp/ns.mjs`
   produit les textes oraux (`audio-scripts/narration.json`, relecture dans `narration.md`).
   Les termes anglais sont réécrits « à la française » pour être prononcés à l'anglaise :
   dictionnaire `ENGLISH` dans `src/audio/spoken.ts`.
2. `python3 scripts/generate-narration.py` génère avec Voicebox (serveur local) et range les
   fichiers dans `public/audio/`. Seuls les textes nouveaux ou modifiés sont régénérés.
3. `python3 scripts/align-narration.py` (lancé automatiquement après la génération) repère
   dans chaque piste le début et la fin de chaque phrase, d'après les silences.
   Le texte de l'étape s'allume ainsi phrase par phrase, au rythme réel de la voix.
4. Pendant la lecture, chaque étape est ralentie pour durer à peu près autant que sa phrase,
   puis attend la fin de la voix avant de passer à la suivante.
5. La barre de progression est en temps d'écoute (animation, puis fin de la voix) : se déplacer dans
   la barre ou changer d'étape recale la voix au même endroit (`onJump` et `seekVoice` dans `narration.ts`).

## Sons

Les bruitages (rebonds, passes, filet, cercle, sifflet, appuis, buzzer,
joueur mis en avant, écran, zone allumée) sont synthétisés en direct avec la Web Audio API (`src/audio/sfx.ts`) :
aucun fichier. Ils sont déduits automatiquement des données de chaque scène
(`src/audio/sceneSounds.ts`) et ne jouent qu'en lecture continue. Touche `B`.

## Lecture

Par défaut, les étapes s'enchaînent sans pause. En fin de scène, la scène jouable
suivante se lance après 5 s (annulable avec Échap). Le thème (clair aux couleurs
NBA/WNBA, ou sombre) et l'enchaînement sont mémorisés dans le navigateur.

## Écrans

- Moins de 1024 px : terrain, commandes compactes, puis explication qui défile (côte à côte sur un téléphone en paysage).
- Moins de 1280 px : le menu des leçons est un tiroir. À partir de 1280 px : trois colonnes.

La disposition du lecteur est dans `index.css` (`.player…`). Sur petit écran, les scènes en terrain
entier suivent le ballon (`cameraTop` dans `Stage.tsx`).

## Raccourcis

`Espace` lecture · `← →` étapes · `, .` image par image · `R` début · `S` vitesse ·
`A` enchaîner la scène suivante · `G` mode guidé (pause à chaque étape) · `T` traces · `N` notation · `B` sons · `M` narration · `1–5` / `⇧1–5` suivre un joueur · `?` aide
