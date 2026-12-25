# open-exercises-3d

**<!--n-->1500<!--/n--> exercices de musculation montrés par un mannequin 3D que l'on tourne au doigt. Les muscles qui travaillent s'allument. Gratuit, licence MIT, marche sans connexion.**

**[Essayer la démo en ligne](https://azaroual.github.io/open-exercises-3d/)** · [Read in English](README.md)

![Un squat vu de tous les côtés, avec à droite une traction, un vis-à-vis aux poulies, une presse à cuisses et un développé épaules en mouvement](docs/demo.gif)

- Un seul moteur et un seul mannequin pour tous les exercices : même style partout, dessiné en direct (le GIF ci-dessus n'est qu'un aperçu).
- On tourne, on zoome, on met en pause, on ralentit, on avance dans le mouvement, on isole un muscle.
- Noms et consignes en **français et en anglais**, muscles, matériel et une image par exercice.
- Tout est fait ici : le corps est calculé par du code, les mouvements sont de petits objets texte. Aucun scan, aucune capture de mouvement, aucun texte, image ou animation repris d'une autre base d'exercices.
- Léger : environ <!--mb-->16<!--/mb--> Mo en tout, dont 3 Mo pour le lecteur et le mannequin. Ni serveur, ni compte, ni clé.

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
| Bras | 264 |
| Jambes | 192 |
| Dos | 190 |
| Abdos et gainage | 177 |
| Épaules | 161 |
| Pectoraux | 153 |
| Étirements | 105 |
| Corps entier | 61 |
| Cardio | 52 |
| Mollets | 42 |
| Avant-bras | 35 |
| Fessiers | 24 |
| Échauffement, bas du corps | 22 |
| Échauffement, haut du corps | 19 |
| Cou | 3 |
<!--/table-->

![Quelques exercices](docs/preview.webp)

Pas encore couvert : natation, chaînes, la plupart des épreuves « strongman ». S'il en manque un, ouvre une « issue ». Chaque mouvement passe des contrôles automatiques (portée, sol, matériel, équilibre, poignets, avant-bras). Ils ont ensuite été regardés un par un sur images fixes, mais aucun kinésithérapeute ne les a validés : **la bibliothèque montre comment se fait un mouvement, ce n'est pas un avis médical ni un coaching.** Si un exercice semble faux, ouvre un ticket avec son identifiant.

## Ajouter ou corriger un exercice

Un exercice = une position de départ, une position d'arrivée, le matériel, les muscles et quelques consignes. Aucun logiciel 3D nécessaire. Voir [CONTRIBUTING.md](CONTRIBUTING.md) (en anglais).

## Licence

[MIT](LICENSE) : tu peux l'utiliser, la modifier et vendre ce que tu fais avec, en gardant la mention de licence. Elle contient three.js, aussi sous licence MIT : voir [THIRD_PARTY.md](THIRD_PARTY.md).
