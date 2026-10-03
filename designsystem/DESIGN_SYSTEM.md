# AXIUM Market — Design System

> **Version 1.0** — Octobre 2026  
> Système de design unifié pour **AXIUM Market** ([www.axium.cd](https://www.axium.cd) / `axiummarket@gmail.com`).  
> Aligné sur l'identité graphique officielle : **03. Couleurs et typographie** & **04. Mockups et illustrations**.

---

## 01. COLORS (Palette Officielle)

La palette chromatique d'AXIUM Market repose sur le contraste puissant et chaleureux entre le **Jaune Ocre Ambré** de la flèche montante, le **Brun Chocolat Sombre** des lettres du logo, et la fraîcheur lumineuse du **Bleu Glacier**.

### Primary — Ambre Solaire / Jaune Ocre Axium
Couleur maîtresse d'accentuation, de dynamisme et de mise en valeur (issue de la flèche du logo).

| Échelon | Code HEX | R, G, B | Usage UI |
| :--- | :--- | :--- | :--- |
| **Primary 500** | `#E19F00` | `225, 159, 0` | **Couleur officielle charte**, Boutons CTA, focus, badges majeurs |
| **Primary 400** | `#F8BF2A` | `248, 191, 42` | États de survol clair, accents énergiques |
| **Primary 300** | `#FCD566` | `252, 213, 102` | Bordures actives, sélections légères |
| **Primary 200** | `#FDE495` | `253, 228, 149` | Surbrillances, fonds de tags doux |
| **Primary 100** | `#FEF0BF` | `254, 240, 191` | Arrière-plans subtils, alertes douces |
| **Primary 50** | `#FFF9E6` | `255, 249, 230` | Survol de lignes de tableau, badges légers |

### Brand Dark & Neutrals — Chocolat Profond & Encre
Couleur maîtresse des textes, titres et fonds de marque sombres (issue des lettres `axium`).

| Échelon | Code HEX | R, G, B | Usage UI |
| :--- | :--- | :--- | :--- |
| **Brand 900** | `#291313` | `41, 19, 19` | Texte haute emphase, mode sombre profond |
| **Brand 800** | `#432323` | `67, 35, 35` | **Couleur officielle charte**, Texte principal, logos sombres, navbar prestige |
| **Brand 700** | `#5A3333` | `90, 51, 51` | Texte secondaire sombre, bordures contrastées |
| **Neutral 500** | `#774646` | `119, 70, 70` | Sous-titres, libellés de métadonnées |
| **Neutral 300** | `#B87B7B` | `184, 123, 123` | Bordures de cartes, séparateurs de contenu |
| **Neutral 200** | `#E8CACA` | `232, 202, 202` | Filets de séparation, fonds désactivés |
| **Neutral 100** | `#F5ECEC` | `245, 236, 236` | Fonds de cartes neutres |
| **White** | `#FFFFFF` | `255, 255, 255` | Fond de base des cartes, surface principale |

### Glacier — Cyan Givré & Surfaces Fraîches
Couleur signature des fonds de vitrines, bandeaux publicitaires et mockups textiles.

| Échelon | Code HEX | R, G, B | Usage UI |
| :--- | :--- | :--- | :--- |
| **Glacier 100** | `#E8FFFE` | `232, 255, 254` | **Couleur officielle charte**, Arrière-plan Hero, cartes premium, fond rafraîchissant |
| **Glacier 200** | `#CFF7F5` | `207, 247, 245` | Bordures de cartes Glacier, états survolés |
| **Glacier 300** | `#B0ECE9` | `176, 236, 233` | Badges turquoise doux, accents aquatiques |

### Functional & WhatsApp Soft

| Rôle | Teinte | Usage |
| :--- | :--- | :--- |
| **WhatsApp Soft** | `rgba(16, 185, 129, 0.10)` / `#047857` | Boutons WhatsApp stylisés soft avec icône `FaWhatsapp` |
| **Success** | `#10B981` / `#ECFDF5` | Statut "En stock", commerçant vérifié |
| **Warning** | `#E19F00` / `#FFFBEB` | Alertes de stock faible, modération |
| **Error** | `#EF4444` / `#FEF2F2` | "Épuisé", erreurs formulaires |

---

## 02. TYPOGRAPHY (Polices de Caractères)

Conformément à la planche officielle *03. Couleurs et typographie* :

```css
/* Pour tous les textes courants, paragraphes et titres */
font-family: "Altone Trial", "Altone", var(--font-montserrat), "Plus Jakarta Sans", sans-serif;

/* Pour les chiffres, prix, métriques et caractères spéciaux */
font-family: "Century Gothic", "Questrial", "Montserrat", sans-serif;
```

- **Altone Trial** : Typographie géométrique moderne, chaleureuse, ronde et ouverte. Confère une personnalité accueillante et contemporaine.
- **Century Gothic** : Typographie géométrique aux proportions parfaites pour les prix, les numéros de commande, les coordonnées téléphoniques et les caractères spéciaux (`1 2 3 4 5 6 7 8 9 0 ! @ # $ % ^ & *`).

---

## 03. TYPE SCALE (Échelle Typographique)

| Style | Police | Taille / Hauteur | Poids | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Display 1** | Altone | `48px / 56px` | Bold (800) | Titre d'accueil Hero, bannières d'impact |
| **Display 2** | Altone | `36px / 44px` | Bold (700) | Titres de grandes sections |
| **Heading 1** | Altone | `28px / 36px` | SemiBold (700) | Titres de fiches produit, en-têtes boutiques |
| **Heading 2** | Altone | `22px / 30px` | SemiBold (600) | Titres de modales, sous-sections |
| **Heading 3** | Altone | `18px / 26px` | Medium (600) | Titres de cartes d'articles |
| **Body Large** | Altone | `16px / 24px` | Regular (400) | Paragraphes d'introduction, lead text |
| **Body** | Altone | `14px / 20px` | Regular (400) | Descriptions d'articles, textes courants |
| **Numbers & Price** | Century Gothic | `16px - 24px` | Bold (700) | **Prix des produits**, pourcentages, métriques |
| **Small** | Altone / Century | `12px / 16px` | Regular (400) | Mentions légales, badges, dates, sous-titres |
| **Tiny** | Century Gothic | `10px / 14px` | Medium (500) | Micro-indicateurs de statut |

---

## 04. SPACING SYSTEM (Unité de base : 4px)

| Pas | Valeur | Rem | Usage Type |
| :--- | :--- | :--- | :--- |
| **1** | `4px` | `0.25rem` | Écartement micro (icône et texte) |
| **2** | `8px` | `0.5rem` | Padding interne des badges, gap éléments serrés |
| **3** | `12px` | `0.75rem` | Padding des boutons compacts, marges internes |
| **4** | `16px` | `1rem` | Padding standard des cartes et inputs |
| **6** | `24px` | `1.5rem` | Espacement entre sections de cartes |
| **8** | `32px` | `2rem` | Gouttières de grilles (grid gap) |
| **12** | `48px` | `3rem` | Séparation entre blocs de la page d'accueil |
| **16** | `64px` | `4rem` | Marges supérieures des grandes rubriques |

---

## 05. RADIUS & SHADOWS

### Radius (Arrondis)
- **`4px` (xs)** : Micro-badges, séparateurs
- **`8px` (sm)** : Badges de catégories, étiquettes
- **`12px` (md)** : Boutons standards, champs de saisie (inputs), sélecteurs
- **`16px` (lg)** : Cartes produits, cartes boutiques, fenêtres modales
- **`24px` (xl)** : Grandes bannières Hero, conteneurs principaux
- **`Full` (circle)** : Pastilles de favoris, avatars, pilules de filtres

### Shadows (Ombres portées teintées de terre d'ombre `#432323`)
- **Sm** : `0 1px 2px 0 rgba(67, 35, 35, 0.05)` (surélévation légère)
- **Md** : `0 4px 12px -2px rgba(67, 35, 35, 0.08)` (cartes au repos)
- **Lg** : `0 12px 24px -4px rgba(67, 35, 35, 0.12)` (survol des cartes, modales)
- **Primary Glow** : `0 8px 20px -4px rgba(225, 159, 0, 0.35)` (bouton CTA principal)

---

## 06. ICONS (Spécifications Iconographiques)

- **Style** : Lignes épurées (Outline) avec remplissage contextuel (Filled).
- **Grille de référence** : `24x24px` (ou `20x20px` sur mobile).
- **Épaisseur de trait (stroke)** : `2px` constant avec terminaisons arrondies (`round line caps`).
- **Icône WhatsApp** : Utilisation exclusive du glyphe officiel vectoriel (`FaWhatsapp`) plutôt qu'une bulle générique.

---

## 07. BUTTONS (Boutons d'Action)

| Type | Fond (Default) | Texte | Bordure | Effet Hover |
| :--- | :--- | :--- | :--- | :--- |
| **Primary** | `#E19F00` | `#432323` (Bold) | Aucune | `#C28300` + scale(0.98) |
| **Brand Dark** | `#432323` | `#FFFFFF` | Aucune | `#291313` |
| **Secondary** | `rgba(225, 159, 0, 0.12)` | `#996400` | `1px solid rgba(225, 159, 0, 0.25)` | Fond `#E19F00` + texte `#432323` |
| **Soft WhatsApp** | `rgba(16, 185, 129, 0.10)` | `#047857` | `1px solid rgba(16, 185, 129, 0.25)` | Fond `#059669` + texte `#FFFFFF` |
| **Ghost** | Transparent | `#432323` | Aucune | `rgba(67, 35, 35, 0.06)` |

**Dimensions recommandées** :
- `Height: 42px` (standard), `Height: 32px` (compact/xs), `Height: 48px` (grand CTA).
- `Radius: 12px` (`rounded-xl`).

---

## 08. INPUTS (Champs de Saisie)

- **Hauteur** : `44px`
- **Rayon** : `12px` (`rounded-xl`)
- **Fond** : `#FFFFFF` (ou `rgba(232, 255, 254, 0.30)` sur sections claires)
- **Bordure au repos** : `1px solid rgba(67, 35, 35, 0.15)`
- **Focus** : Bordure `#E19F00` avec halo doux `0 0 0 3px rgba(225, 159, 0, 0.20)`

---

## 09. BADGES & TAGS

- **Badge Prix** : Police `Century Gothic`, gras, couleur `#432323` ou `#E19F00`.
- **Badge En vedette** : Fond `#E19F00`, texte `#432323`, gras.
- **Badge Rupture** : Fond `#EF4444`, texte `#FFFFFF`.
- **Badge Vendeur Vérifié** : Fond `rgba(16, 185, 129, 0.12)`, texte `#047857` avec icône `CheckCircle`.

---

## 10. STATUS & INDICATORS

- 🟢 **Disponible / En stock** : Vert émeraude `#10B981`
- 🟡 **Stock faible / En attente** : Ambre doré `#E19F00`
- 🔴 **Rupture de stock** : Rouge corail `#EF4444`
- 🔵 **Vitrine officielle** : Cyan profond `#0D9488`

---

## 11. CARDS (Composants Cartes)

### Carte Produit (`ProductCard`)
- **Rayon** : `16px` (`rounded-2xl`)
- **Fond** : `#FFFFFF`
- **Bordure** : `1px solid rgba(67, 35, 35, 0.08)`
- **Survol** : Bordure `#E19F00` (opacité 60%), translation `-2px`, ombre `0 8px 24px -4px rgba(67, 35, 35, 0.08)`
- **Sur la page d'accueil** : Seul le prix est affiché au bas de la carte, pour une pureté visuelle maximale.

### Carte Boutique (`ShopCard`)
- En-tête avec bannière douce, logo en vignette arrondie `12px`, nom en `Altone SemiBold`, badge de statut et bouton WhatsApp soft.

---

## 12. PRINCIPES DIRECTEURS DU DESIGN

1. **Chaleur & Confiance Locale**  
   L'association du chocolat `#432323` et de l'ambre `#E19F00` évoque le commerce de proximité, la solidité et l'élégance sans froideur technologique.
2. **Fraîcheur & Respiration**  
   L'apport du fond givré `#E8FFFE` illumine les compositions et évite toute lourdeur visuelle.
3. **Clarté & Efficacité**  
   Chaque produit et information essentielle (prix, disponibilité, boutique) est lisible en un coup d'œil, sans fioritures superflues.
4. **Douceur d'Interaction ("Soft")**  
   Toutes les transitions (boutons WhatsApp, badges, survols) adoptent des teintes douces et des micro-animations discrètes (`transition: all 0.2s ease`).

---

*Document de référence généré pour AXIUM Market — Kinshasa, RDC.*
