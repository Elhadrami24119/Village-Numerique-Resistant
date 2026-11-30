# Le Village Numérique Résistant

**CodeNuit — Le Village Numérique Résistant**

Site web pédagogique statique consacré à la démarche **NIRD** — *Numérique Inclusif,
Responsable et Durable* — dans le contexte scolaire : réemploi du matériel, logiciels
libres, protection des données, sobriété numérique et accessibilité.

Le site est un support d'apprentissage autonome : il propose des missions guidées, un
quiz, un simulateur de décision et un catalogue de solutions concrètes, avec une
progression sauvegardée localement dans le navigateur.

> **État du projet :** application statique locale. Aucun hébergement en production
> n'est configuré ni vérifié dans ce dépôt.

---

## Fonctionnalités disponibles

| Fonctionnalité | Description réelle |
|---|---|
| **Missions** | 3 missions de 7 étapes chacune (`data/missions.json`). Les étapes se valident une par une ; les XP sont attribués à la complétion de la mission : 250, 400 ou 550 XP selon sa difficulté. |
| **Quiz** | 80 questions réparties en 8 thèmes (`data/quiz-questions.json`). Une session présente 10 questions et affiche une explication après chaque réponse. 10 XP par bonne réponse, plafonnés à 100 XP ; seul le meilleur score est conservé. |
| **Simulateur** | 3 scénarios de décision scolaire, 3 choix par scénario, avec conséquence, résultat et sources citées (`data/simulateur.json`). |
| **Catalogue de solutions** | 24 fiches réparties en 6 catégories : systèmes et logiciels libres, outils éducatifs, accessibilité, protection des données, réemploi, gouvernance (`data/solutions.json`). |
| **Badges** | 6 badges débloqués automatiquement selon la progression réelle (`js/badges.js`) : première étape validée, mission terminée, score au quiz ≥ 9/10, trois missions terminées. Chaque badge attribue de 50 à 250 XP. |
| **Progression** | Niveau, XP cumulés (plafond 2 200 = 1 200 missions + 900 badges + 100 quiz), pourcentage d'avancement et historique, persistés dans le `localStorage` du navigateur. |
| **Navigation** | 9 pages, menu responsive avec ouverture/fermeture accessible (`aria-expanded`). |
| **Accessibilité** | Lien d'évitement, styles de focus visibles, attributs `alt` sur les illustrations, zones `aria-live` sur le simulateur et les solutions. |

---

## Technologies réellement utilisées

- **HTML5** sémantique, sans framework ni templating.
- **CSS3** natif : variables personnalisées (`css/tokens.css`), grilles et flexbox,
  media queries. Aucun framework CSS (pas de Tailwind ni de Bootstrap).
- **JavaScript** natif en modules ES (`<script type="module">`), sans bundler, sans
  transpilation et sans `npm`.
- **JSON** chargé par `fetch` pour les contenus (`data/`).
- **Web Storage** (`localStorage`, clé `vnr.progress`, schéma de version 1) pour la
  progression.
- **Polices et icônes** : Google Fonts (Nunito, Inter, Space Mono) et Material Symbols,
  chargées par CDN — voir [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).

**Aucune dépendance n'est nécessaire.** Le projet ne contient qu'un `package.json`
minimal (`{"type": "module"}`, aucun paquet déclaré), pas de `node_modules` et aucune
étape de build. Ce fichier ne sert qu'à faire exécuter les tests Node sur les modules ES
natifs ; il n'est pas chargé par le site.

---

## Lancer le projet en local

Les données étant chargées par `fetch`, le site **doit** être servi par un serveur HTTP
(l'ouverture directe des fichiers via `file://` est bloquée par le navigateur).

```bash
# Depuis la racine du dépôt
python -m http.server 8080
```

Sous Windows, si la commande `python` ouvre le Microsoft Store (alias non installé,
cas de la machine de développement actuelle), utiliser le lanceur Python :

```bash
py -m http.server 8080
```

Puis ouvrir : <http://localhost:8080/>

Tout autre serveur statique équivalent fonctionne (par exemple `npx serve`,
`php -S localhost:8080`, ou l'extension « Live Server » d'un éditeur). Aucun port
n'est imposé par le code.

---

## Structure des répertoires

```text
village-numerique-resistant/
├── index.html                  Page d'accueil
├── pages/                      8 pages internes
│   ├── village.html            Présentation de la démarche NIRD
│   ├── missions.html           Missions guidées
│   ├── quiz.html               Quiz thématique
│   ├── simulateur.html         Simulateur de décision
│   ├── solutions.html          Catalogue de solutions
│   ├── badges.html             Badges et progression
│   ├── communaute.html         Ressources et acteurs
│   └── contribuer.html         Contribution et licence
├── css/
│   ├── tokens.css              Variables de design (couleurs, espacements, typographie)
│   ├── base.css                Réinitialisation et styles de base
│   └── components.css          Composants d'interface
├── js/
│   ├── app.js                  Amorçage de la progression sur les pages
│   ├── navigation.js           Menu desktop et mobile
│   ├── storage.js              Lecture/écriture et validation du localStorage
│   ├── progress.js             Calcul des XP, niveaux et pourcentages
│   ├── badges.js               Définition et conditions des 6 badges
│   ├── badges-page.js          Rendu de la page Badges
│   ├── missions.js             Rendu et validation des missions
│   ├── quiz.js                 Moteur de quiz
│   ├── simulateur.js           Moteur du simulateur
│   ├── solutions.js            Rendu du catalogue de solutions
│   └── village.js              Fichier vide, non importé (réservé)
├── data/
│   ├── missions.json           3 missions × 7 étapes
│   ├── quiz-questions.json     80 questions, 8 thèmes
│   ├── simulateur.json         3 scénarios × 3 choix
│   └── solutions.json          24 fiches, 6 catégories
├── assets/images/              5 illustrations SVG (provenance non vérifiée)
├── package.json                Déclaration ES modules pour Node (aucune dépendance)
├── test-validation.mjs         Suite de 16 tests important réellement js/storage.js
├── test-validation.js          Ancienne suite recopiant la logique (non recommandée)
├── PROJECT_ARCHITECTURE.md     Documentation d'architecture (partiellement obsolète)
├── LICENSE                     GNU GPL-3.0 (texte officiel intégral)
├── CONTENT-LICENSE.md          CC BY-SA 4.0 pour le contenu pédagogique
├── THIRD-PARTY-NOTICES.md      Ressources tierces et éléments à vérifier
├── README.md                   Ce document
└── code.html                   Maquette monofichier historique — non couverte par les licences
```

Dossiers présents localement mais **volontairement exclus de Git** : `.claude/`,
`.freebuff/`, `artifacts/` (captures de recette d'une phase antérieure) — voir
`.gitignore`.

---

## Licences et ressources tierces

| Périmètre | Licence |
|---|---|
| **Code source original** (HTML structurel, CSS, JavaScript) | **GNU GPL-3.0-or-later** — texte intégral dans [`LICENSE`](LICENSE) ; référence officielle : <https://www.gnu.org/licenses/gpl-3.0.html> |
| **Contenu pédagogique original** (textes des missions, questions, scénarios, fiches, pages rédactionnelles) | **CC BY-SA 4.0** — voir [`CONTENT-LICENSE.md`](CONTENT-LICENSE.md) ; référence officielle : <https://creativecommons.org/licenses/by-sa/4.0/> |
| **Ressources tierces** (polices et icônes Google Fonts, logiciels cités, sources externes) | Chacune conserve ses droits et sa licence propres — voir [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) |

Points explicitement **non** couverts :

- `code.html` : provenance et droits non établis ; il reste en l'état et n'est couvert
  par aucune des deux licences ci-dessus.
- Les 5 illustrations `assets/images/*.svg` (`hero-village.svg`, `community.svg`,
  `mission-computers.svg`, `mission-data.svg`, `mission-software.svg`) : **provenance et
  droits de redistribution non vérifiés**. Aucune métadonnée d'auteur ou de licence n'y
  figure ; elles ne sont couvertes ni par la GPL-3.0-or-later ni par la CC BY-SA 4.0, et
  leur création n'est **pas** attribuée à CodeNuit.
- Les ressources tierces ne reçoivent **jamais** automatiquement la GPL ou la CC BY-SA.

**Attribution :** `CodeNuit — Le Village Numérique Résistant` pour le code et les
contenus originaux. CodeNuit est un nom d'équipe de projet : il ne désigne pas une
société ni une entité juridique enregistrée, et aucun nom individuel n'est attribué.
L'attribution de contenus produits par d'autres contributeurs reste à confirmer avec eux.

---

## Limites connues

Ces limites sont constatées dans le code actuel ; elles sont documentées ici pour éviter
toute promesse de fonctionnalité non tenue.

1. **`index.html` : balise `</div>` manquante** pour le conteneur principal — la structure
   HTML de l'accueil n'est pas parfaitement équilibrée (les navigateurs rattrapent l'erreur).
2. **Pas de mélange des questions du quiz** : la session prend les 10 premières questions
   filtrées, sans tirage aléatoire.
3. **Pas de synchronisation entre onglets** : la progression est écrite dans
   `localStorage`, mais aucun écouteur `storage` ne met à jour un onglet déjà ouvert.
4. **Notifications de badges incomplètes** : la fonction de synchronisation des badges
   (`syncBadges()` dans `js/progress.js`) n'est jamais appelée ; l'attribution se fait
   au chargement des pages concernées.
5. **Gestion d'erreur inégale** : le simulateur et les solutions affichent un message
   d'erreur explicite ; les missions se contentent d'un avertissement en console et le
   quiz n'intercepte pas les échecs de `fetch`.
6. **Encodages hétérogènes** : plusieurs fichiers comportent un BOM UTF-8 et/ou des fins
   de ligne CRLF. `data/missions.json` contient un BOM, ce qui empêche `JSON.parse` en
   dehors du navigateur (`fetch` le tolère).
7. **Tests partiels** : `node test-validation.mjs` exécute 16 cas sur le **vrai** module
   `js/storage.js` (16/16 conformes), mais aucune interface, aucun rendu ni aucun parcours
   navigateur n'est couvert. `test-validation.js` recopie la logique et ne doit pas servir
   de validation de référence.
8. **`js/village.js` est vide** et n'est importé par aucune page.
9. **`PROJECT_ARCHITECTURE.md` est partiellement obsolète** : il mentionne Tailwind, des
   dossiers inexistants, un « défi final » et un mélange des réponses qui ne sont pas
   implémentés.
10. **Couverture responsive partielle** : des captures de recette existent pour 360, 390,
    768, 1440 et 1 920 px, mais l'affichage n'a pas été revalidé sur tous les parcours.
11. **Aucun déploiement** : pas de configuration d'hébergement, pas de domaine, pas de CI.
12. **Contenu à visée pédagogique** : les fiches citent des sources externes ; elles ne
    constituent pas un conseil juridique et leurs liens peuvent évoluer.
