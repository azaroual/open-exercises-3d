// The exercise format. Metres, degrees. The mannequin is 1.80 m, faces +z, y is up, its left is +x.
// LIMBS ARE MIRRORED FOR YOU: in every leg/arm value, x means "outwards, on this limb's own side". Give one value for both sides, or { l, r }.
export type V3 = [number, number, number];
export type Sides<T> = T | { l: T; r: T };

export type Leg =
  /** Foot placed in the world: [x, height of the sole, z of the ankle]. The knee bends towards `knee` (default: where the toes point). */
  | { foot: V3; out?: number; tip?: number; roll?: number; knee?: V3 }
  /** Joint angles: hip [flexion, abduction, external rotation], knee flexion, ankle plantar flexion. */
  | { hip: V3; knee: number; ankle?: number };

export type Arm =
  /** Hand placed in the world (or in the chest frame): centre of the grip. `elbow`: direction the elbow points to, in the chest frame. */
  | { hand: V3; in?: "world" | "chest"; elbow?: V3; palm?: V3; bar?: "x" | "y" | "z" | V3; open?: boolean; wrist?: number }
  /** Joint angles. shoulder [elevation 0 = arm hanging … 90 = horizontal … 180 = overhead, plane 0 = forwards / 90 = sideways / 180 = backwards / negative = across the body, external rotation], elbow flexion, grip 0 = supinated / 90 = neutral / 180 = pronated. */
  | { shoulder: V3; elbow: number; grip?: number; bar?: "x" | "y" | "z" | V3; width?: number; open?: boolean; wrist?: number };

/** Straight arms holding a bar that slides along the legs (deadlifts, shrugs): the shoulder angle is found for you. gap = extra distance to the legs. */
export type Drag = { drag: number; width: number; elbow?: number; grip?: number };

export type Pose = {
  /** Pelvis centre in the world. y can be replaced by `bend` (knee flexion, feet on the ground), z by `balance`. */
  pelvis?: V3;
  bend?: number;                 // knee flexion in degrees; the pelvis height follows
  balance?: boolean | number;    // true: hips move back/forward so that body + load stay above mid-foot (number: above this z)
  lean?: number;                 // trunk pitch: 0 upright, 90 face down, -90 lying on the back
  roll?: number;                 // trunk roll towards its left (90 = lying on its left side… with lean 0)
  turn?: number;                 // heading, around the vertical axis
  spine?: [number, number];      // extra flexion (+) / arch (-): lumbar, thoracic
  twist?: number; side?: number; // trunk rotation to its left, lateral bend to its left
  neck?: [number, number];       // extra flexion: neck, head (default: keeps looking ahead)
  tilt?: number;                 // head bent sideways, to its left
  shrug?: Sides<number>; reach?: Sides<number>; // shoulder blades: up (+), forwards (+) / squeezed back (-)
  legs: Sides<Leg>; arms: Sides<Arm | Drag>;
};

export type Prop =
  | { type: "barbell"; at?: "hands" | "back" | "front" | "hips" | V3; plates?: "big" | "small" | "none"; ez?: boolean; length?: number; side?: "l" | "r"; camber?: number } // side = held in one hand; camber = how far the middle drops (m)
  | { type: "dumbbells"; side?: "l" | "r" }                          // one in each hand (or one side)
  | { type: "dumbbell"; hold: "goblet" | "between" }                 // one dumbbell held with both hands: against the chest / hanging from the hands
  | { type: "kettlebell"; side?: "l" | "r" | "both" | "pass"; hold?: "hang" | "rack" | "up"; towel?: number }  // one per side, or a single one held with both hands; hold up = always in line with the forearm (upside down when the forearm is vertical)
  | { type: "plate" } | { type: "medball"; r?: number } | { type: "trapbar" } | { type: "ropes"; to: V3 } | { type: "wheel" } | { type: "stick"; length?: number }
  | { type: "cable"; from: V3; grip: "bar" | "rope" | "handle" | "ankle" | "v"; side?: "l" | "r"; width?: number } // from = pulley, x mirrored for handles
  | { type: "band"; from: V3 | "feet"; side?: "l" | "r"; to?: "hands" | "ankles" }
  | { type: "bench"; pos?: V3; angle?: number; seat?: number; height?: number; length?: number; turn?: number } // angle of the backrest: 0 flat, 90 upright
  | { type: "pullup"; y: number; z?: number } | { type: "dipbars"; x: number; y: number; z?: number } | { type: "rings" }
  | { type: "box"; size: V3; pos: V3; turn?: number; soft?: boolean } | { type: "mat"; turn?: number; z?: number } | { type: "ball"; r?: number; pos: V3; follow?: "feet" } | { type: "roller"; pos: V3; along?: "x" | "z" }
  | { type: "pad"; size: V3; pos: V3; on?: string; tilt?: number }   // cushion; `on` = bone name: pos is then given on the resting body
  | { type: "rod"; from: V3 | string; to: V3 | string; r?: number; band?: boolean; cloth?: boolean }  // metal tube; string = "handL", "handR", "hands", "footL", "footR", "feet" or a bone name
  | { type: "lever"; pivot: V3; to: "hands" | "feet"; r?: number; side?: "l" | "r" }   // machine arm from a fixed pivot (x mirrored) to each hand / foot
  | { type: "dome"; pos: V3; r?: number; flip?: boolean }           // half ball on the floor, round side up (flip: flat side up); 22 cm high
  | { type: "tire"; pos: V3; r?: number; hinge?: number }            // truck tyre lying flat; hinge = z of the far edge it turns on, the near edge then follows the hands
  | { type: "hammer" }                                               // sledgehammer in both hands, the left one nearer to the head
  | { type: "stairs"; land: V3; rise?: number; run?: number }        // revolving stairs: two steps go by in a cycle; land = where the left foot lands at t = 0
  | { type: "smith"; side?: "l" | "r" };                                               // guide rails for a barbell held in the hands / on the back

export type Muscle = "chest" | "front-delts" | "side-delts" | "rear-delts" | "biceps" | "triceps" | "forearms" | "abs" | "obliques" | "traps" | "upper-back" | "lats" | "lower-back" | "glutes" | "quads" | "adductors" | "hamstrings" | "calves" | "shins" | "abductors";
export type Area = "chest" | "back" | "shoulders" | "arms" | "forearms" | "legs" | "glutes" | "calves" | "core" | "cardio" | "stretch" | "full-body" | "neck" | "warmup-upper" | "warmup-lower";
export type Gear = "bodyweight" | "barbell" | "ez-bar" | "dumbbell" | "kettlebell" | "cable" | "machine" | "smith" | "band" | "ball" | "medball" | "bench" | "pullup-bar" | "dip-bars" | "box" | "wheel" | "rings" | "roller" | "plate" | "stick";

export type Exercise = {
  id: string; fr: string; en: string; also?: string[];              // also: other names people search for (fr or en)
  area: Area; gear: Gear[]; main: Muscle[]; help?: Muscle[];
  /** Start and end of the movement (a → b → a), or any function of d (0…1) and t (0…1 over the whole cycle). */
  a?: Pose; b?: Pose; pose?: (d: number, t: number) => Pose;
  partner?: { pose: (d: number, t: number) => Pose; at: V3; turn?: number }; // a second person: pose in its own frame, then placed at `at` and turned (180 = facing the first one)
  /** slow = 4.4 s controlled rep; fast = explosive; hold = static; flow = continuous back and forth; alt = one side, then the other (b is for the left side, mirrored for the right); cycle = you drive everything from t. */
  tempo?: "slow" | "fast" | "hold" | "flow" | "alt" | "cycle"; seconds?: number;
  /** true when a → b is the effort (curl, press from the chest…); false when a → b is the way down (squat, bench press from the top). Default true. */
  up?: boolean;
  props?: Prop[]; load?: number;                                     // load: kg, used for balance (default depends on props)
  steps: { fr: string[]; en: string[] };                             // 3 or 4 short cues: set-up, way there, way back, mistake to avoid
  view?: { az?: number; el?: number; y?: number; h?: number; w?: number; z?: number }; // camera: angle (deg), what to frame
};
