# Direction visuelle : la porte du coffre

Un grand cadran à plat occupe le fond. Des panneaux de verre passent devant et le déforment sur leurs bords.

## Principes
- Le cadran sert vraiment : il tourne jusqu'à la lettre de la fiche ouverte, ses lettres mènent dans la liste, et celles sans fiche sont éteintes. Verrouillé, il les montre toutes pour ne rien révéler.
- Couleurs à plat, aucun dégradé visible. Une couleur d'accent, pour l'action principale et l'état actif. Le corail ne sert qu'aux suppressions et aux erreurs.
- Verre liquide désactivable dans Réglages > Apparence (panneaux unis à la place).
- Peu de mouvement : le cadran, et une légère pression sur les boutons. Rien si le système demande moins d'animations.
- Les actions sont des mots, pas des icônes.

## Couleurs
| Thème | Fond | Accent | Texte sur accent |
|---|---|---|---|
| Noir (défaut) | `#000000` | `#ffffff` | `#000000` |
| Rose | `#42202f` | `#ffb3cd` | `#3a0a1e` |
| Glace | `#15324f` | `#a5d8ff` | `#04233f` |
| Citron | `#3a3812` | `#f3e36b` | `#2b2700` |

La clé et les fenêtres affichées dans les sites reprennent le thème choisi.

## Typographie
- Interface : police du système. Titres en gras, serrés.
- Cadran, identifiants et mots de passe : JetBrains Mono, sinon la police à chasse fixe du système. Chiffres et symboles en couleur pour relire sans confondre.

## Fichiers
`cadran.js` (cadran), `verre.js` (lentilles), `generateur.js` (générateur, partagé entre la vue et la fenêtre d'une fiche).
