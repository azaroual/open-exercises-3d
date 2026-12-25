# open-exercises-3d

**<!--n-->1301<!--/n--> exercices de musculation montrés par un mannequin 3D que l'on tourne au doigt. Les muscles qui travaillent s'allument. Gratuit, licence MIT, marche sans connexion.**

[Read in English](README.md)

![Un squat vu de tous les côtés, avec à droite une traction, un vis-à-vis aux poulies, une presse à cuisses et un développé épaules en mouvement](docs/demo.gif)

- Un seul moteur et un seul mannequin pour tous les exercices : même style partout, dessiné en direct (le GIF ci-dessus n'est qu'un aperçu).
- On tourne, on zoome, on met en pause, on ralentit, on avance dans le mouvement, on isole un muscle.
- Noms et consignes en **français et en anglais**, muscles, matériel et une image par exercice.
- Tout est fait ici : le corps est calculé par du code, les mouvements sont de petits objets texte. Aucun scan, aucune capture de mouvement, aucun texte, image ou animation repris d'une autre base d'exercices.
- Léger : environ <!--mb-->14<!--/mb--> Mo en tout, dont 3 Mo pour le lecteur et le mannequin. Ni serveur, ni compte, ni clé.

## Essayer

```
git clone https://github.com/azaroual/open-exercises-3d
cd open-exercises-3d
python3 -m http.server 8000
```
Puis ouvrir <http://localhost:8000/demo/>.

## L'utiliser dans une page

Copie le dossier `dist/` sur ton site, puis :

```html
<script type="module" src="dist/player.js"></script>
<exercise-3d exercise="barbell-squat" style="height:420px"></exercise-3d>
```

Pour tout piloter soi-même (pause, ralenti, angle, muscle), voir l'exemple de code du [README anglais](README.md#use-it-in-a-page). `catalog.json` contient les noms, muscles, matériel et consignes, et `thumbs/<id>.webp` une image par exercice : de quoi faire une liste sans charger la 3D.

## Ce qui est couvert

<!--table-->
| Zone | Exercices |
|---|---|
| Bras | 194 |
| Dos | 190 |
| Abdos et gainage | 175 |
| Épaules | 161 |
| Pectoraux | 145 |
| Jambes | 134 |
| Étirements | 79 |
| Corps entier | 55 |
| Cardio | 51 |
| Avant-bras | 28 |
| Mollets | 28 |
| Fessiers | 22 |
| Échauffement, haut du corps | 18 |
| Échauffement, bas du corps | 18 |
| Cou | 3 |
<!--/table-->

![Quelques exercices](docs/preview.webp)

**En cours de construction** : des exercices sont encore ajoutés. Pas couvert : natation, chaînes, la plupart des épreuves « strongman ». Chaque mouvement passe des contrôles automatiques (portée, sol, matériel, équilibre, poignets, avant-bras). Une relecture à l'œil suit, pas encore finie pour les plus récents, et aucun kinésithérapeute ne les a validés : **la bibliothèque montre comment se fait un mouvement, ce n'est pas un avis médical ni un coaching.** Si un exercice semble faux, ouvre un ticket avec son identifiant.

## Ajouter ou corriger un exercice

Un exercice = une position de départ, une position d'arrivée, le matériel, les muscles et quelques consignes. Aucun logiciel 3D nécessaire. Voir [CONTRIBUTING.md](CONTRIBUTING.md) (en anglais).

## Licence

[MIT](LICENSE) : tu peux l'utiliser, la modifier et vendre ce que tu fais avec, en gardant la mention de licence. Elle contient three.js, aussi sous licence MIT : voir [THIRD_PARTY.md](THIRD_PARTY.md).
