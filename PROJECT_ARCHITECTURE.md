# Le Village Numérique Résistant — Architecture du projet

**Équipe :** CodeNuit — Le Village Numérique Résistant
**Branche :** `main`
**Type :** site éducatif statique, multi-pages, sans backend

CodeNuit est un nom d'équipe de projet ; il ne désigne pas une société ni une entité
juridique enregistrée, et aucun nom individuel n'est attribué dans ce document.

---

## 1. Objet

Sensibiliser élèves, enseignants, familles et collectivités aux principes du NIRD :

- **N**umérique **I**nclusif
- **N**umérique **R**esponsable
- **N**umérique **D**urable

Le site encourage l'indépendance numérique, les logiciels libres, la protection des
données, la réparation des équipements et la sobriété.

---

## 2. Technologies réellement utilisées

| Technologie | Usage réel |
|---|---|
| HTML5 | 9 pages statiques (1 accueil + 8 pages internes) |
| CSS3 natif | 3 feuilles : `tokens.css` (variables), `base.css` (réinitialisation), `components.css` (composants). Variables `--*`, grid, flexbox, media queries. |
| JavaScript ES Modules | 11 fichiers dans `js/`, chargés par `<script type="module">` |
| JSON + `fetch` | 4 jeux de données dans `data/` |
| LocalStorage | Progression sous la clé `vnr.progress` |
| Google Fonts (CDN) | Nunito, Inter, Space Mono, Material Symbols Outlined — référencées par URL, non redistribuées |
| Git / GitHub | Versionnement local et dépôt distant |

**Absent du projet, vérifié :** Tailwind CSS ou tout framework CSS, framework JS,
bundler, transpileur, backend, base de données, service payant, fichier de police local,
collection d'icônes locale.

**Dépendances :** aucune. Le seul fichier npm est `package.json`, réduit à
`{"type": "module"}` pour permettre l'exécution des tests Node sur les modules ES natifs.
Il n'y a ni `node_modules`, ni étape de build.

---

## 3. Structure réelle du dépôt

```text
village-numerique-resistant/
├── index.html                  Page d'accueil
├── pages/                      8 pages internes
│   ├── village.html
│   ├── missions.html
│   ├── quiz.html
│   ├── simulateur.html
│   ├── solutions.html
│   ├── badges.html
│   ├── communaute.html
│   └── contribuer.html
├── css/
│   ├── tokens.css
│   ├── base.css
│   └── components.css
├── js/
│   ├── app.js                  Amorçage de la progression
│   ├── navigation.js           Menu desktop et mobile
│   ├── storage.js              Lecture/écriture et validation du LocalStorage
│   ├── progress.js             Calcul des XP, niveaux, pourcentages
│   ├── badges.js               Définition et conditions des 6 badges
│   ├── badges-page.js          Rendu de la page Badges
│   ├── missions.js             Rendu et validation des missions
│   ├── quiz.js                 Moteur de quiz
│   ├── simulateur.js           Moteur du simulateur
│   ├── solutions.js            Rendu du catalogue de solutions
│   └── village.js              VIDE — aucun import, aucun contenu (réservé)
├── data/
│   ├── missions.json           3 missions × 7 étapes
│   ├── quiz-questions.json     80 questions, 8 thèmes
│   ├── simulateur.json         3 scénarios × 3 choix
│   └── solutions.json          24 fiches, 6 catégories
├── assets/images/              5 illustrations SVG (provenance non vérifiée)
│   ├── hero-village.svg
│   ├── community.svg
│   ├── mission-computers.svg
│   ├── mission-data.svg
│   └── mission-software.svg
├── test-validation.mjs         Suite de 16 tests important réellement js/storage.js
├── test-validation.js          Ancienne suite recopiant la logique (non recommandée)
├── package.json                {"type": "module"} — aucune dépendance
├── LICENSE                     GNU GPL-3.0-or-later (texte officiel intégral)
├── CONTENT-LICENSE.md          CC BY-SA 4.0 pour le contenu pédagogique
├── THIRD-PARTY-NOTICES.md      Ressources tierces et incertitudes de provenance
├── PROJECT_ARCHITECTURE.md     Ce document
├── README.md                   Présentation et lancement
├── .gitignore
└── code.html                   Export original Google Stitch, référence visuelle uniquement
```

**Remarques sur la structure**

- `code.html` est l'export original de Google Stitch : il sert uniquement de **référence
  visuelle**. Ce n'est pas la page d'entrée (c'est `index.html`) et il n'est couvert ni
  par la GPL-3.0-or-later ni par la CC BY-SA 4.0 ; ses droits de réutilisation restent à
  vérifier.
- `js/village.js` est un fichier **vide de 0 octet**, importé par aucun module : il ne
  fait pas partie du fonctionnement actuel.
- Quatre dossiers vides subsistent localement, hérités d'une arborescence prévue :
  `css/pages/`, `assets/icons/`, `assets/fonts/`, `docs/`. Git ne versionne pas les
  dossiers vides ; ils n'apparaîtront donc pas dans un clone. Ils peuvent être supprimés
  ou utilisés plus tard.
- `.claude/`, `.freebuff/` et `artifacts/` existent localement mais sont **exclus de Git**
  par `.gitignore`.

---

## 4. Pages et fonctionnalités réelles

| Page | Contenu / fonction |
|---|---|
| `index.html` | Présentation, trois piliers NIRD, aperçu des missions, appels à l'action, modale « Rejoindre ». |
| `pages/village.html` | Univers du village et explication des trois piliers. |
| `pages/missions.html` | 3 missions de 7 étapes ; validation étape par étape ; progression sauvegardée. |
| `pages/quiz.html` | 8 thèmes, 80 questions, session de 10 questions, explication après chaque réponse, meilleur score conservé. |
| `pages/simulateur.html` | 3 scénarios de décision scolaire, 3 choix par scénario, conséquence, résultat et sources citées. |
| `pages/solutions.html` | 24 fiches réparties en 6 catégories, avec licence, limites et sources. |
| `pages/badges.html` | 6 badges, conditions de déblocage et progression XP. |
| `pages/communaute.html` | Initiatives collectives et ressources. |
| `pages/contribuer.html` | Moyens de contribuer, informations de licence et attribution. |

### Missions

Trois missions de **7 étapes** chacune (`data/missions.json`), soit 21 étapes :

1. Sauver les ordinateurs — 250 XP
2. Découvrir les logiciels libres — 400 XP
3. Protéger les données de l'école — 550 XP

Les étapes se valident une par une ; les XP sont attribués à la **complétion de la
mission**, pas à chaque étape. **Aucun défi final** n'est implémenté.

### Quiz

`data/quiz-questions.json` contient 80 questions réparties en 8 thèmes. Une session
sélectionne les **10 premières questions du thème choisi**, **sans tirage aléatoire ni
mélange** (`js/quiz.js`, `questions.slice(0, 10)`). Chaque réponse est expliquée. Le
meilleur score est conservé ; les XP ne sont crédités qu'en cas d'amélioration.
Barème : 10 XP par bonne réponse, plafond 100 XP.

### Simulateur

`data/simulateur.json` (version 2.0) contient **3 scénarios**, chacun avec **3 choix**.
Chaque choix porte une conséquence, un résultat et des sources. Le simulateur affiche une
progression interne et des zones `aria-live`.

### Solutions

`data/solutions.json` (version 1.0) contient **24 fiches** réparties en **6 catégories** :
systèmes et logiciels libres, outils éducatifs et bureautiques, accessibilité et
inclusion, protection des données, réemploi et réparation, gouvernance scolaire.
22 fiches sont marquées « vérifié » et 2 « partiel » ; la date `lastReviewed` est
`2026-11-29`.

---

## 5. Progression, stockage et intégrité des données

- Clé LocalStorage : **`vnr.progress`**
- Version de schéma : **`SCHEMA_VERSION = 1`**
- Aucune migration automatique n'est implémentée : un schéma inconnu est rejeté par la
  validation.
- `js/storage.js` fournit `readProgress`, `writeProgress`, `initProgress`,
  `resetProgress`, `createDefaultProgress`, `validateProgress` et les constantes
  `MISSION_IDS`, `STEPS_PER_MISSION`, `STORAGE_KEY`, `SCHEMA_VERSION`.
- Toute lecture est validée avant usage : une corruption du LocalStorage ne doit pas
  empêcher le chargement de la page.
- Aucune synchronisation entre onglets : il n'existe aucun écouteur `storage` ni
  `BroadcastChannel`.

---

## 6. Système XP et badges

### Répartition

| Source | XP |
|---|---|
| Missions (250 + 400 + 550) | 1 200 |
| Quiz (meilleur score × 10, plafond 100) | 100 |
| Badges | 900 |
| **Total** | **2 200** |

### Badges (`js/badges.js`)

| Badge | Condition de déblocage | XP |
|---|---|---|
| Premier pas | Première étape terminée dans n'importe quelle mission | 50 |
| Réparateur du village | Mission 1 terminée | 100 |
| Gardien du Libre | Mission 2 terminée | 150 |
| Protecteur des données | Mission 3 terminée | 200 |
| Champion NIRD | Meilleur score au quiz ≥ 9/10 | 250 |
| Héros du village | Les trois missions terminées | 150 |

Les badges sont recalculés à chaque affichage par `getUnlockedBadges()` à partir de
l'état réel de progression. Le tableau `progress.badges` du LocalStorage **n'est pas** la
source de vérité du calcul XP (`getBadgeXp()`).

### Règles de non-duplication

- Les XP sont dérivés de l'état enregistré, jamais incrémentés au clic.
- `completeStep()` ignore une étape déjà validée.
- `recordQuizResult()` ne crédite que la différence si le score s'améliore.
- `syncBadges()` existe dans `js/progress.js` mais **n'est jamais appelée** : les badges
  sont attribués au chargement des pages concernées, sans notification en direct.

---

## 7. Accessibilité

- `lang="fr"` sur les pages ; lien d'évitement vers `#main-content`.
- Styles `:focus-visible` globaux.
- `alt` sur les 5 illustrations SVG et sur les images de contenu.
- `aria-expanded` sur le bouton du menu mobile.
- Zones `aria-live` sur le simulateur et les solutions ; **absentes** sur les missions et
  le quiz.
- `prefers-reduced-motion` respecté dans les CSS et dans `hero-village.svg`.
- Points faibles connus : piège de focus incomplet dans la modale de l'accueil, focus non
  replacé après certaines actions, `aria-label` posé sur des `div`.

---

## 8. Lancement local

Le site doit être servi par HTTP : l'ouverture directe en `file://` empêche le `fetch` des
fichiers JSON.

```bash
python -m http.server 8080
```

Sous Windows, si `python` renvoie vers le Microsoft Store (alias non installé), utiliser
`py -m http.server 8080`.

Puis ouvrir <http://localhost:8080/>. Aucun port n'est imposé par le code ; tout serveur
statique convient.

---

## 9. Tests

- `test-validation.mjs` importe **le vrai module** `js/storage.js` et exécute **16 cas**
  de validation (progression vide, étapes valides, incohérences `completed`/nombre
  d'étapes, doublons, identifiants inconnus, types invalides, indépendance des missions).
  Exécution : `node test-validation.mjs`.
- `test-validation.js` **recopie** la logique de validation au lieu de l'importer : il
  peut passer au vert alors que le module réel a changé. Il est conservé pour historique
  mais **n'est pas la validation de référence**.
- Aucun test d'interface, de rendu ou de navigateur n'existe.

---

## 10. Licences et provenance

| Périmètre | Licence | Référence |
|---|---|---|
| Code source original (HTML structurel, CSS, JavaScript) | GNU GPL-3.0-or-later | `LICENSE` — <https://www.gnu.org/licenses/gpl-3.0.html> |
| Contenu pédagogique original (missions, questions, scénarios, fiches, textes) | CC BY-SA 4.0 | `CONTENT-LICENSE.md` — <https://creativecommons.org/licenses/by-sa/4.0/> |
| Ressources tierces (polices et icônes Google Fonts, logiciels cités, sources externes) | Licences propres de chaque tiers | `THIRD-PARTY-NOTICES.md` |

**Éléments explicitement hors licences du projet :**

- `code.html` — export original Google Stitch, référence visuelle ; droits de
  réutilisation à vérifier.
- Les **5 illustrations SVG** de `assets/images/` — **provenance et droits de
  redistribution non vérifiés** ; aucune métadonnée d'auteur ou de licence dans les
  fichiers ; aucune licence du projet ne leur est appliquée et leur création n'est pas
  attribuée à CodeNuit.
- Les polices et icônes chargées par CDN, dont les licences doivent être vérifiées.

L'attribution `CodeNuit — Le Village Numérique Résistant` couvre le code et les contenus
originaux ; elle ne s'étend ni aux SVG, ni à `code.html`, ni aux ressources tierces.

---

## 11. Déploiement

**Le projet n'est pas déployé.** Aucune URL publique, aucun domaine, aucune
configuration d'hébergement, aucun workflow d'intégration continue n'existe dans le
dépôt. GitHub Pages, Cloudflare Pages ou Netlify restent des options non mises en œuvre.

---

## 12. Limites connues

1. `index.html` : structure HTML désormais équilibrée (fermeture `</div>` manquante
   corrigée), mais le document n'a pas été revalidé par un validateur externe.
2. Quiz : pas de tirage aléatoire, les 10 premières questions du thème sont toujours
   servies dans le même ordre.
3. Pas de synchronisation entre onglets.
4. `syncBadges()` jamais appelée : pas de notification de badge en direct.
5. Gestion d'erreur inégale : simulateur et solutions affichent un message explicite ;
   les missions se contentent d'un `console.warn` et le quiz n'intercepte pas les échecs
   de `fetch`.
6. Encodages hétérogènes : BOM UTF-8 et fins de ligne CRLF ou LF selon les fichiers
   (`index.html` en BOM + CRLF, plusieurs pages en BOM + LF, `data/missions.json` avec
   BOM). `JSON.parse` hors navigateur échoue sur `data/missions.json` ; `fetch` le tolère.
7. `js/village.js` vide et inutilisé.
8. Couverture responsive partielle : captures existantes à 360, 390, 768, 1440 et
   1 920 px, sans revalidation de tous les parcours.
9. Aucun test d'interface ni de non-régression visuelle automatisé.
10. Contenu pédagogique à visée informative : les fiches citent des sources externes et
    ne constituent pas un conseil juridique.

---

## 13. Règle de développement

Le développement est progressif. Une phase n'est considérée comme terminée qu'après :
vérification du code, tests fonctionnels, vérification responsive, rapport de fin de phase
et validation explicite avant la phase suivante.
