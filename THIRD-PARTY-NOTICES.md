# Notices relatives aux ressources tierces

Ce document recense les éléments de ce dépôt qui **n'appartiennent pas** au contenu
original du projet, ou dont la titularité n'est pas documentée. Il ne prétend pas
que l'ensemble des fichiers du dépôt relève d'une même licence.

**Principe appliqué :** aucune licence, aucun auteur et aucune date ne sont inventés.
Lorsque la provenance n'est pas établie, la mention porte explicitement « à vérifier ».

---

## 1. Polices et icônes chargées par CDN (non redistribuées dans le dépôt)

Les 9 pages HTML chargent les polices et icônes depuis Google Fonts au moment de
l'affichage. **Aucun fichier de police n'est stocké dans le dépôt** (aucun `.woff`,
`.woff2`, `.ttf`).

| Ressource | Usage | Auteur / éditeur | Licence identifiée dans le dépôt | Source | Action |
|---|---|---|---|---|---|
| **Nunito** (700, 800, 900) | Titres | Non documenté dans le dépôt ; service Google Fonts | **Non établie dans le dépôt — à vérifier** | <https://fonts.google.com/specimen/Nunito> | Vérifier la licence sur la fiche officielle et l'indiquer ici |
| **Inter** (400–700) | Texte courant | Non documenté dans le dépôt ; service Google Fonts | **Non établie dans le dépôt — à vérifier** | <https://fonts.google.com/specimen/Inter> | Idem |
| **Space Mono** (400, 700) | Éléments techniques / code | Non documenté dans le dépôt ; service Google Fonts | **Non établie dans le dépôt — à vérifier** | <https://fonts.google.com/specimen/Space+Mono> | Idem |
| **Material Symbols Outlined** | Icônes d'interface | Non documenté dans le dépôt ; service Google Fonts | **Non établie dans le dépôt — à vérifier** | <https://fonts.google.com/icons> | Idem |

Remarque : ces ressources sont **référencées par URL**, pas incorporées au dépôt. Leur
redistribution n'est donc pas en cause ici, mais leur usage doit respecter les conditions du service et la licence propre à chaque famille.

**Statut : à vérifier avant toute publication.** Aucune licence n'est affirmée dans ce
document pour ces quatre familles ; les conditions du service Google Fonts et la licence
propre à chaque police ou jeu d'icônes doivent être consultées sur leurs pages officielles
et consignées ici avant une mise en ligne publique.

---

## 2. Logiciels et services cités dans le contenu pédagogique (non redistribués)

Les données (`data/solutions.json`, `data/simulateur.json`, `data/quiz-questions.json`)
mentionnent des logiciels libres, des distributions et des services publics à titre
**documentaire**. Aucun de ces logiciels n'est inclus, copié ni distribué par ce dépôt.

| Élément cité | Nature de la mention | Licence indiquée dans les données | Source citée dans les données | Action |
|---|---|---|---|---|
| LibreOffice | Fiche outil bureautique | MPL 2.0 (telle qu'enregistrée dans `data/solutions.json`) | `https://www.libreoffice.org` | Conserver la mention ; vérifier avant toute reproduction de logo |
| Nextcloud | Fiche outil de collaboration | AGPLv3 (telle qu'enregistrée dans les données) | `https://nextcloud.com` | Idem |
| Debian | Fiche système d'exploitation | Aucune licence globale unique ; composants sous licences diverses (Contrat social, DFSG) | `https://www.debian.org` | Idem |
| Fedora | Fiche système d'exploitation | GPL v2 ou ultérieure pour la distribution comme œuvre collective, selon les données | `https://fedoraproject.org` | Idem |
| Linux Mint | Fiche système d'exploitation | Aucune licence globale publiée selon les données | `https://linuxmint.com` | Idem |
| Emmabuntüs | Fiche système d'exploitation | Non confirmée (statut « partiel » dans les données) | `https://emmabuntus.org` | **À vérifier** |
| KeePassXC, Cryptomator | Fiches sécurité des données | GPLv3 / GPLv3 selon les données | `https://keepassxc.org`, `https://cryptomator.org` | Conserver les mentions |
| NVDA | Fiche accessibilité | GPL v2 ou ultérieure selon les données | `https://www.nvaccess.org` | Idem |
| Thorium Reader | Fiche lecture / accessibilité | BSD 3-Clause selon les données | `https://thorium.edrlab.org` | Idem |
| OpenBoard, Digiboard | Fiches outils éducatifs | Non confirmée dans le dépôt | `https://openboard.ch`, `https://digiboard.app` | **À vérifier** |
| Subtitle Edit | Fiche sous-titrage | Non confirmée dans le dépôt | `https://subtitleedit.github.io` | **À vérifier** |
| Envie, Ecologic | Fiches réemploi | Non applicable (structures, non logiciels) | `https://www.envie.org`, `https://www.ecologic-france.com` | Vérifier l'usage des marques |

Les licences ci-dessus sont **celles déclarées dans les données du projet** ; elles ne
sont pas vérifiées dans le cadre de ce dépôt et peuvent évoluer. Se référer aux sites
officiels.

---

## 3. Sources documentaires externes citées

Les données contiennent **174 références URL** vers des sources publiques, notamment :

- CNIL, Légifrance, service-public.gouv.fr, economie.gouv.fr, ecologie.gouv.fr
- ADEME et agirpourlatransition.ademe.fr, quefairedemesdechets.ademe.fr
- cyber.gouv.fr, cybermalveillance.gouv.fr, meservices.cyber.gouv.fr
- education.gouv.fr, eduscol.education.gouv.fr, accessibilite.numerique.gouv.fr
- nird.forge.apps.education.fr, ecoresponsable.numerique.gouv.fr
- UNESCO, ARCEP, CIGREF, data.gouv.fr, INRIS/INRS
- gnu.org, debian.org, fedoraproject.org, mozilla.org, github.com, codeberg.org

| Ressource | Nature | Licence | Action |
|---|---|---|---|
| Ces publications et pages web | **Liens** et résumés rédigés ; aucun texte intégral reproduit n'a été identifié dans l'audit | Droit d'auteur de leurs auteurs respectifs ; conditions propres à chaque site | Conserver les liens ; vérifier les conditions de réutilisation si des extraits devaient être ajoutés |

---

## 4. `code.html` — provenance non établie

| Fichier | Taille | Nature | Provenance | Licence |
|---|---|---|---|---|
| `code.html` | 1 383 147 o | Maquette HTML monofichier historique (seul fichier déjà suivi par Git) | **Non documentée dans le dépôt** (aucun auteur, aucune mention de licence) | **Aucune — à vérifier** |

`code.html` n'est **pas** couvert par la GNU GPL-3.0-or-later ni par la CC BY-SA 4.0.
Il est conservé en l'état, sans modification, et sa situation doit être tranchée par le
détenteur des droits.

---

## 5. Illustrations SVG — provenance et droits de redistribution non vérifiés

| Fichier | Taille | Nature | Métadonnées d'auteur / licence |
|---|---|---|---|
| `assets/images/hero-village.svg` | 11 133 o | Illustration isométrique dessinée en SVG | **Aucune** (`<metadata>`, bloc `dc:`, commentaire de crédit : absents) |
| `assets/images/community.svg` | 2 321 o | Illustration « village autour du phare » | **Aucune** |
| `assets/images/mission-computers.svg` | 2 807 o | Illustration de mission | **Aucune** |
| `assets/images/mission-data.svg` | 2 734 o | Illustration de mission | **Aucune** |
| `assets/images/mission-software.svg` | 2 849 o | Illustration de mission | **Aucune** |

Ces fichiers ne contiennent aucune référence externe autre que l'espace de noms SVG
standard (`http://www.w3.org/2000/svg`). Aucun outil générateur ni signature n'y figure.

**Statut de ces cinq fichiers : provenance et droits de redistribution non vérifiés.**

- Aucune licence ne leur est **attribuée** : ni la GNU GPL-3.0-or-later du code, ni la
  CC BY-SA 4.0 du contenu pédagogique, ni une licence Creative Commons quelconque.
- Leur création n'est **pas** attribuée à CodeNuit. L'attribution de l'équipe couvre le
  code et les textes originaux, pas ces illustrations.
- Le dépôt ne permet pas d'établir leur origine (aucun auteur, aucune source, aucune
  métadonnée). Ils sont conservés à leur emplacement pour ne pas casser l'affichage du
  site, sans préjuger de leurs droits.
- Toute réutilisation en dehors du site, toute redistribution ou publication doit
  attendre la confirmation du détenteur des droits.

Les cinq fichiers concernés sont :

1. `assets/images/hero-village.svg`
2. `assets/images/community.svg`
3. `assets/images/mission-computers.svg`
4. `assets/images/mission-data.svg`
5. `assets/images/mission-software.svg`

---

## 6. Ressources absentes du dépôt

Aucune des catégories suivantes n'est présente (vérifié) : fichiers de police, bibliothèque
JavaScript tierce, framework CSS, image bitmap, vidéo, audio, fichier `.env`, clé ou
certificat. Aucune dépendance n'est déclarée ou requise à l'exécution.
