// Building blocks of the abdominal exercises.
import type { Arm, Exercise, Leg, Pose, V3 } from "../types.ts";
import { foot, supine, hanging, kneeling, seated, standing, hang, flat, plank, onAllFours } from "../postures.ts";

export const leg = (hip: number, knee = 5): Leg => ({ hip: [hip, 3, 0], knee, ankle: 16 });
export const arm = (angle: number): Arm => ({ shoulder: [angle, 5, 0], elbow: 6, open: true });
export const cross = (a: V3, b: V3): V3 => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
/** Open hand laid on something. Chest frame: where the palm faces, where the fingers point. */
export const lay = (hand: V3, palm: V3, fingers: V3, elbow: V3): Arm => ({ hand, in: "chest", open: true, palm, bar: cross(fingers, palm), wrist: 0, elbow });
/** Point (or direction) of the head once the neck is bent, chest frame. */
export const nod = ([x, y, z]: V3, [n1, n2]: [number, number], isDir = false): V3 => {
  const turn = (py: number, pz: number, deg: number) => { const a = deg*Math.PI/180, Y = isDir ? y : y - py, Z = isDir ? z : z - pz; y = Y*Math.cos(a) - Z*Math.sin(a) + (isDir ? 0 : py); z = Y*Math.sin(a) + Z*Math.cos(a) + (isDir ? 0 : pz); };
  turn(.39, .01, n2); turn(.28, -.015, n1); return [x, y, z];
};
/** Both hands behind the head, following the neck; elbows wide. */
export const behindHead = (neck: [number, number] = [0, 0], elbow: V3 = [1, .1, .12]): Arm => {
  const a = 40*Math.PI/180, u: V3 = [Math.sin(a), 0, -Math.cos(a)], f: V3 = [-.95*Math.cos(a), .3, -.95*Math.sin(a)];
  return lay(nod([u[0]*.088 - f[0]*.045, .465 - f[1]*.045, u[2]*.088 - f[2]*.045 + .03], neck), nod([-u[0], 0, -u[2]], neck, true), nod(f, neck, true), elbow);
};
export const ears = behindHead();
/** Lying on the floor: palms down beside the hips. */
export const palmsDown = flat(.27, .34, 0, [1, 0, .2]);
/** Palms pressed together in front of the chest. */
export const clasped = (up: number, front: number): Arm => lay([.004, up, front], [-1, 0, 0], [0, .25, 1], [1, -1, 0]);
/** Both fists stacked on one handle, arms rising by `up` degrees (0 = straight ahead), chest frame. */
export const stacked = (up: number, far: number, across = 0): Pose["arms"] => {
  const a = up*Math.PI/180, axis: V3 = [0, Math.cos(a), -Math.sin(a)], at = (k: number): V3 => [0, .18 + far*Math.sin(a) + k*axis[1], far*Math.cos(a) + k*axis[2]], hand = (k: number, x: number): Arm => { const p = at(k); return { hand: [x, p[1], p[2]], in: "chest", bar: axis, palm: [-1, 0, 0], elbow: [.7, -1, -.4] }; };
  return { l: hand(.044, across), r: hand(-.044, -across) };
};
export const base = (id:string, en:string, fr:string, english:string, french:string, options:Partial<Exercise>): Exercise => ({
  id, en, fr, area:"core", gear:["bodyweight"], main:["abs"], help:["obliques"],
  steps:{en:english.split("|"), fr:french.split("|")}, view:{az:65,el:13}, ...options
});
export function raise(id:string,en:string,fr:string, bent=false, alt=false): Exercise {
  const high = leg(bent?110:92,bent?95:6);
  return base(id,en,fr,
    "Hang with an active grip.|"+(alt?"Bring one knee up, then switch.":bent?"Draw both knees toward the chest.":"Lift both legs to horizontal.")+"|Lower slowly without swinging.",
    "Suspends-toi, épaules engagées.|"+(alt?"Monte un genou puis change de côté.":bent?"Monte les genoux vers la poitrine.":"Monte les jambes à l’horizontale.")+"|Redescends sans te balancer.",
    {gear:["pullup-bar"], props:[{type:"pullup",y:2.28}], tempo:alt?"alt":"slow", a:hanging(2.28,.28,1.148), b:hanging(2.28,.28,1.152,{legs:alt?{l:high,r:leg(4,12)}:high, spine:[4,0]})});
}
export function rope(position:"kneeling"|"standing"|"seated", twist=false): Exercise {
  const seat = position==="seated", stand = position==="standing";
  const curl = (): Pose => (seat?seated():stand?standing({bend:20}):kneeling({pelvis:[0,.505,0],legs:{hip:[39,5,0],knee:108,ankle:62}}));
  return base(twist?"cable-oblique-crunch":stand?"standing-rope-crunch":seat?"seated-cable-crunch":"cable-crunch",
    twist?"Kneeling cable crunch with alternating oblique twists":stand?"Standing rope crunch":seat?"Cable seated crunch":"Cable crunch",
    (twist?"Crunch oblique":"Crunch")+" à la poulie "+(seat?"assis":stand?"debout":"à genoux"),
    "Hold the high rope beside your temples.|Curl your ribs toward "+(twist?"the opposite hip, alternating sides.":"your pelvis.")+"|Uncurl slowly without pulling with your arms.",
    "Garde la corde haute près des tempes.|Enroule le buste vers "+(twist?"la hanche opposée en alternant.":"le bassin.")+"|Déroule doucement sans tirer avec les bras.",
    {gear:["cable"],also:!seat&&!stand&&!twist?["Rope crunch"]:[],tempo:twist?"alt":"slow",
      props:seat?[{type:"cable",from:[0,2.25,1.25],grip:"rope"},{type:"box",size:[.5,.43,.42],pos:[0,0,0],soft:true}]:[{type:"cable",from:[0,2.3,1.35],grip:"rope"},...stand?[]:[{type:'pad' as const,size:[.5,.025,.34] as [number,number,number],pos:[0,.012,.12] as [number,number,number]}]],
      pose:d=>({...curl(),lean:seat?5:21, spine:[24*d,26*d],twist:twist?22*d:0,neck:[6,5],arms:{hand:[.12,.53,.14],in:"chest",elbow:[.3,-.6,.8],palm:[-1,0,0],bar:[-.5,.85,.25]}})});
}
/** Holding the edges of the bench beside the head. */
export const benchTop: Arm = { hand: [.158, .398, -.50], bar: "z", palm: [-1, 0, 0], elbow: [1, 1, .6] };
export function floorRaise(bench=false): Exercise {
  const h=bench?.43:0;
  return base(bench?"bench-leg-raise":"leg-raise",bench?"Flat bench lying leg raise":"Leg raise", "Relevé de jambes "+(bench?"sur banc":"au sol"),
    (bench?"Lie on the bench and hold it beside your head, legs long.":"Lie back with your legs long, palms down.")+"|Raise both legs until nearly vertical.|Lower only as far as your back stays down.",
    (bench?"Allongé sur le banc, tiens-le de chaque côté de la tête, jambes longues.":"Allonge-toi, jambes longues, paumes au sol.")+"|Monte les jambes presque à la verticale.|Redescends tant que tes lombaires restent en appui.",
    {gear:[bench?"bench":"bodyweight"],props:bench?[{type:"bench"}]:[{type:"mat"}],a:supine(h,{legs:leg(14),arms:bench?benchTop:palmsDown}),b:supine(h,{legs:leg(88),arms:bench?benchTop:palmsDown})});
}
export const table = leg(90,90);
export function curl(id:string,en:string,fr:string, arms:Pose["arms"], legs?:Pose["legs"], twist=0, sit=0): Exercise {
  const start = supine(0,{arms,...legs?{legs}:{},twist:0});
  return base(id,en,fr,
    "Lie back and brace your belly.|"+(twist?"Turn one shoulder toward the opposite knee.":sit?"Roll up toward your thighs.":"Lift your shoulder blades as you exhale.")+"|Roll down slowly without tugging your head.",
    "Sur le dos, serre le ventre.|"+(twist?"Rapproche une épaule du genou opposé.":sit?"Enroule le buste vers les cuisses.":"Décolle les épaules en soufflant.")+"|Déroule sans tirer sur la tête.",
    {a:start,b:{...start,...arms===ears?{arms:behindHead([7,4])}:{},pelvis:[0,.112+sit*.00052,.25],twist,lean:-90+sit,spine:[19,19],neck:[7,4]},tempo:twist?"alt":"slow",main:twist?["obliques","abs"]:["abs"],help:twist?[]:["obliques"]});
}
export function twist(plate=false): Exercise {
  return base(plate?"plate-twist":"russian-twist",plate?"Plate twist":"Russian twist","Rotation russe"+(plate?" avec disque":""),
    "Sit tall, lean back and brace.|Turn your ribs and hands together.|Pass through center to change sides without rounding.",
    "Assieds-toi et incline le buste en arrière.|Tourne les côtes et les mains ensemble.|Repasse au centre puis alterne, dos long.",
    {gear:[plate?"plate":"bodyweight"],props:plate?[{type:"plate"}]:[],main:["obliques"],help:["abs"],tempo:"alt",
      pose:d=>seated(.014,{lean:-32,twist:40*d,neck:[4,4],arms:plate?{hand:[.18,.03,.38],in:"chest",bar:"y",palm:[-1,0,0],elbow:[1,-1,0]}:clasped(.04,.36)})});
}
export function tuck(bench=false): Exercise {
  return base(bench?"bench-leg-pull-in":"leg-pull-in",bench?"Seated flat bench leg pull-in":"Leg pull-in","Repli des jambes assis "+(bench?"sur banc":"au sol"),
    "Sit "+(bench?"at the end of the bench, holding its edges":"with hands behind you")+", feet lifted.|Bring your knees and chest closer.|Extend under control without dropping your heels.",
    "Assieds-toi "+(bench?"au bout du banc, mains sur les bords":"mains derrière toi")+", pieds levés.|Rapproche poitrine et genoux.|Déplie sans laisser tomber les talons.",
    {also:bench?["Flat bench leg pull-in"]:["Seated leg tucks"],gear:[bench?"bench":"bodyweight"],props:bench?[{type:"bench",pos:[0,0,-.42]}]:[{type:"mat",z:.1}],
      pose:d=>seated(bench?.43:.018,{lean:-45+11*d,spine:[4*d,5*d],neck:[4,4],arms:bench?{hand:[.158,.398,-.26],bar:"z",palm:[-1,0,0],elbow:[.5,.1,-1]}:flat(.21,-.27,0,[.5,0,-1]),legs:leg(66+56*d,10+88*d)})});
}
export function rollout(bar=false): Exercise {
  return base(bar?"barbell-ab-rollout":"ab-wheel-rollout",bar?"Barbell ab rollout":"Ab wheel rollout", "Déploiement à "+(bar?"la barre":"la roue"),
    "Kneel with hands below shoulders.|Roll forward, hips and shoulders moving together.|Pull back before your lower back arches.",
    "À genoux, mains sous les épaules.|Roule en avançant hanches et épaules ensemble.|Reviens avant de creuser le dos.",
    {gear:[bar?"barbell":"wheel"],also:[bar?"Barbell ab rollout - on knees":"Ab roller"],up:false,help:["lats","front-delts"],
      props:bar?[{type:"barbell"},{type:"pad",size:[.48,.018,.32],pos:[0,.009,0]}]:[{type:"wheel"}],pose:d=>{
        const angle=60*d, a=angle*Math.PI/180, lean=(bar?56:66)+(bar?21:13)*d, t=lean*Math.PI/180;
        const py=.084+.43*Math.cos(a), pz=.43*Math.sin(a), y=bar?.225:.095, drop=py+.50*Math.cos(t)-y; // arms straight all along: the hands follow the shoulders
        return {pelvis:[0,py,pz],lean,neck:[-5,-4],spine:[3-2*d,4-2*d],legs:{hip:[lean-angle,3,0],knee:90-angle,ankle:62},
          arms:{hand:[bar?.24:.115,y,pz+.50*Math.sin(t)+Math.sqrt(Math.max(.001,.655**2-drop**2))],bar:"x",palm:[0,-1,0],elbow:[1,-.3,-.6]}};
      }});
}
export function pulley(id:string,en:string,fr:string,height:number,rotate=false): Exercise {
  const chop=height!==0, sign=Math.sign(height);
  return base(id,en,fr,
    "Stand side-on to the stack, both hands on one handle.|"+(chop?"Sweep "+(sign>0?"down":"up")+" and across your torso, arms almost straight.":rotate?"Press forward and turn away from the pulley.":"Press forward while resisting the pull.")+"|Return slowly, hips steady. Repeat on the other side.",
    "De profil à la poulie, les deux mains sur la même poignée.|"+(chop?(sign>0?"Descends":"Monte")+" en diagonale devant le buste, bras presque tendus.":rotate?"Tends les bras et tourne à l’opposé de la poulie.":"Tends les bras en résistant à la rotation.")+"|Reviens lentement, bassin stable. Fais les deux côtés.",
    {gear:["cable"],main:["obliques"],help:["abs","front-delts"],view:{az:chop?-22:-28},props:[{type:"cable",from:[1.35,1.33+height,chop?.85:.55],grip:"bar",width:.17}],
      pose:d=>standing({bend:chop?18+(sign>0?16*d:14*(1-d)):21,lean:chop?6+(sign>0?12*d:12*(1-d)):2,legs:foot(.2,12),twist:chop?43-84*d:rotate?2-38*d:1,arms:chop?stacked(sign>0?46-92*d:-46+92*d,.565):stacked(-6,.21+.375*d)})});
}
export function support(bent:boolean): Exercise {
  return base(bent?"dip-bar-knee-raise":"dip-bar-leg-raise",bent?"Knee/hip raise on parallel bars":"Parallel bar leg raise","Relevé de "+(bent?"genoux":"jambes")+" aux barres parallèles",
    "Support yourself on straight arms.|"+(bent?"Draw both knees up.":"Lift both legs to horizontal.")+"|Lower without swinging or shrugging.",
    "En appui bras tendus.|"+(bent?"Ramène les genoux vers toi.":"Lève les jambes à l’horizontale.")+"|Redescends sans élan ni haussement d’épaules.",
    {gear:["dip-bars"],props:[{type:"dipbars",x:.29,y:1.04}],help:["triceps"],pose:d=>({pelvis:[0,1.161,-.03],arms:{hand:[.29,1.04,0],bar:"z",elbow:[.2,0,-1]},legs:leg(4+(bent?104:88)*d,bent?12+78*d:5)})});
}
export const ballGrip:Arm=lay([.123,.08,.255],[-1,0,0],[.1,.35,1],[1,-1,.1]);
export const ballLoad:Partial<Exercise>={gear:["medball"],props:[{type:"medball"}]};
export function fold(straight=false):Exercise{
  return base(straight?"v-up":"cocoon",straight?"Jackknife sit-up":"Cocoons",straight?"Relevé en V":"Enroulement groupé",
    "Lie long, arms overhead.|"+(straight?"Lift your trunk and legs to meet in a V.":"Curl up and fold the knees toward the chest.")+"|Open out slowly, keeping the back supported.",
    "Allonge-toi, bras au-dessus de la tête.|"+(straight?"Monte jambes et buste ensemble pour former un V.":"Enroule le buste en ramenant les genoux.")+"|Déplie doucement en contrôlant le bas du dos.",
    {also:straight?["V sit-up"]:[],a:supine(0,{arms:arm(164),legs:leg(13)}),b:supine(0,{pelvis:[0,.134,.25],lean:straight?-55:-77,spine:[19,17],legs:leg(straight?93:122,straight?6:110),arms:arm(straight?94:51)})});
}
export const sideLine:Pose={pelvis:[0,.512,0],roll:64.6,legs:{l:{hip:[0,1,0],knee:3},r:{hip:[0,-7,0],knee:3}},arms:{l:flat(.51,0),r:{shoulder:[114,90,0],elbow:4,open:true}}};
export const near = flat(.27, .30, 0, [1, 0, .2]), raised:Pose=supine(0,{legs:leg(87),arms:near});
export function sideLoad(weighted:boolean):Exercise{
  return base(weighted?"weighted-ball-side-bend":"barbell-side-bend",weighted?"Weighted ball side bend":"Barbell side bend","Inclinaison latérale avec "+(weighted?"ballon lesté":"barre"),
    "Stand tall with a light load.|Bend gently to one side without twisting.|Straighten and change sides.",
    "Debout, charge légère.|Incline-toi légèrement sans tourner.|Reviens droit et change de côté.",
    {main:["obliques"],help:["abs"],view:{az:18},tempo:"alt",up:false,load:6,...weighted?ballLoad:{gear:["barbell"],props:[{type:"barbell",at:"back",plates:"none"}]},
      pose:d=>standing({side:21*d,arms:weighted?ballGrip:{hand:[.39,.264,-.098],in:"chest",bar:"x",elbow:[.35,-1,-.35]}})});
}
