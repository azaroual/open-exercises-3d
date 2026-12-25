# Adding an exercise

An exercise is a small object: a start pose `a`, an end pose `b`, the equipment, the muscles and a few cues. The engine bends the joints, keeps the balance and animates it. No 3D software needed.

```
deno task check --only=chest                          # physical checks on src/exercises/chest.ts
deno task sheet sheets/chest.png '*' --only=chest     # contact sheets: start, middle, end × two angles. LOOK AT THEM.
```
`check` accepts ids or prefixes (`cable-*`). `sheet` options: `--size=220 --cols=2 --per=12 --views=0:5,90:5` (azimuth:elevation in degrees; 0 = front, 90 = its left side, 180 = back).

## Rules
1. **The movement must be right.** A wrong form is worse than a missing exercise. Passing `check` is not enough: look at every exercise on a contact sheet.
2. **Your own words.** Names, cues and poses are written from general training knowledge. Never copy text, pictures or animations from ExerciseDB or any other site. `tools/coverage.json` (names from the public-domain free-exercise-db) is only a checklist of what exists.
3. Cues: 3 or 4 short lines in simple French **and** English, 135 characters max each: set-up, way there, way back, and the mistake to avoid ("À éviter : …" / "Avoid: …"). French uses « tu ».
4. `id`: English, lowercase, words joined with `-`, equipment first when there are variants (`cable-fly-low`). Never rename an id once published.
5. `also`: other names people type, French and English. This is how the search finds it.
6. A different grip, bench angle, tool or stance is a variant and gets its own exercise; a different name for the very same movement goes in `also`.
7. `main`: 1 or 2 muscle groups that do the work; `help`: 0 to 4 that assist. Never the same muscle in both.

## Coordinates
Metres and degrees. The mannequin is 1.80 m, faces **+z**, y is up, its left is **+x**. In every leg / arm value, x means **outwards on that limb's own side**: the right side is mirrored for you. One value = both sides, or `{ l, r }`.

Landmarks when standing: shoulders y 1.43 (x .18), hips y .925 (x .09), knees y .50, chest surface z +.10, back z -.13. Upper arm .29, forearm .25, wrist → centre of the grip .08 (full reach .62). Thigh .43, shin .42.

## Building a pose
Start from `src/postures.ts`: `standing`, `hinged`, `seated`, `supine`, `prone`, `plank`, `forearmPlank`, `onAllFours`, `kneeling`, `hanging`. Then override. `src/exercises/models.ts` has one worked example per kind of position: copy the closest.

- **Pelvis.** Standing: give `bend` (knee flexion; the height follows) and `balance: true` (the hips move back or forth so that body + load stay above mid-foot). Otherwise give `pelvis: [x, y, z]`. Sitting on a surface at height h: y = h + .118. Lying on it: y = h + .112.
- **Trunk.** `lean`: 0 upright, 90 face down, -90 on the back. `spine: [lumbar, thoracic]` rounds (+) or arches (-). `twist`, `side`, `roll`, `turn`.
- **Head.** `neck: [neck, head]` bends it forward (+), `tilt` sideways to its left.
- **Legs.** `foot(w, out, z)` puts the foot on the floor (`tip` lifts the heel). Or joint angles `{ hip: [flexion, abduction, rotation], knee, ankle }` when the foot is free.
- **Arms.**
  - Joint angles `{ shoulder: [elevation, plane, rotation], elbow, grip }` for curls, raises, extensions: the hand then travels on a real arc. Elevation 0 = hanging, 90 = horizontal, 180 = overhead. Plane 0 = forwards, 90 = sideways, 180 = backwards, negative = across. With rotation 0 the elbow bends forwards when the arm hangs, upwards when it points forwards, backwards when it is overhead; for an arm out to the side, rotation 0 bends it forwards and rotation 90 bends it upwards. `grip`: 0 supinated, 90 neutral, 180 pronated. Add `bar: "x", width` when both hands hold one straight bar.
  - Hand target `{ hand: [x, y, z], palm, elbow, bar }` in the world for fixed supports (floor, pull-up bar, machine handles), or with `in: "chest"` / the helper `byChest` for presses and rows: [out, up, front] from the middle of the chest, where the shoulders are at [.18, .22, 0].
  - `along(w)` for a bar sliding along the legs.
  - `flat(x, z, y)` for an open hand on the floor or a surface.
  - `a` and `b` must describe a limb the same way (both joint angles, or both targets).
- `shrug` lifts the shoulder blades, `reach` pushes them forwards (+) or squeezes them back (-). Rows and pulls: squeeze (-8 to -14) at the end.
- `tempo`: `slow` (default), `fast`, `hold`, `flow`, `alt` (one side then the other; `b` describes the left side working), `cycle` (you write `pose: (d, t) => …` for running, cycling, jumping jacks; t goes 0 → 1 and must loop).
- `up: false` when a → b is the way down (squat, press from the top): the colours then glow on the way back.
- One-sided exercises: show the left side working, with `{ l, r }`.

## Equipment
See `Prop` in `src/types.ts`: barbell, EZ bar, Smith rails, dumbbells, kettlebells, plate, medicine ball, wheel, stick, cables (bar, rope, handles, ankle, V), bands, bench (any angle), pull-up bar, dip bars, rings, box, mat, ball, roller. Machines are built from `pad` (cushions; `on: "shinL"` makes one follow a bone), `rod` (frame) and `lever` (moving arm). Keep machines simple and recognisable. Cables: keep the pulley in front of or behind the body, not through it, and set `view.az` so that the post does not hide the movement.

Write small functions for families of variants (bench angle, grip, tool) instead of repeating yourself, but look at every variant.

## Typical mistakes
- Hands or feet that "cannot reach": the target is more than .62 m from the shoulder or .84 m from the hip.
- A bench press with the bar over the face, elbows at 90° from the body, a row with the trunk moving, a curl with the elbow drifting, knees caving in, a rounded back in a hinge.
- A body floating above the bench or the floor (the check only sees bodies that go *through* things).
- Bent arms at the top of a hang, or straight arms that hyper-extend.
