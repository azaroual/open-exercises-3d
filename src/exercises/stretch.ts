import type { Arm, Exercise, Leg, Muscle, Pose, Prop, V3 } from "../types.ts";
import { standing, seated, supine, onAllFours, hang, foot, flat, kneeling } from "../postures.ts";

function hold(id:string,en:string,fr:string,main:Muscle[],a:Pose,english:string,french:string,also:string[]=[],options:Partial<Exercise>={}):Exercise {
  return {id,en,fr,area:"stretch",main,gear:["bodyweight"],tempo:"hold",a,also,view:{az:48,el:9},
    steps:{en:[...english.split("|"),"Breathe easily, then release slowly. Stay short of pain."],fr:[...french.split("|"),"Respire calmement puis relâche doucement, sans douleur."]},...options};
}
const cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/** Open hand laid on something (world): where the palm faces, where the fingers point. */
const lay=(hand:V3,palm:V3,fingers:V3,elbow:V3=[1,-.3,-.3]):Arm=>({hand,open:true,palm,bar:cross(fingers,palm),wrist:0,elbow});
const loose=hang(90,{open:true});
/** Lying down: palms on the floor beside the hips. */
const palmsDown=flat(.27,.34,0,[1,0,.2]);
const reach=(angle:number,plane=7,elbow=7):Arm=>({shoulder:[angle,plane,0],elbow,open:true});
const chair:Prop={type:"box",size:[.5,.43,.48],pos:[0,0,0],soft:true};
const seat:Partial<Exercise>={gear:["bench"],props:[chair]};
const front={view:{az:16}};
function overhead(sit=false):Exercise {
  return hold(sit?"seated-overhead-stretch":"overhead-stretch",sit?"Seated overhead stretch":"Overhead stretch","Étirement vers le haut "+(sit?"assis":"debout"),["lats"],
    {...sit?seated():standing(),arms:reach(168),shrug:8},"Keep your ribs over your hips.|Reach both hands high without arching.","Aligne les côtes sur le bassin.|Allonge les bras vers le haut sans cambrer.",sit?["Chair upper body stretch"]:["Upward stretch"],
    sit?seat:{});
}
const leg=(angle:number,knee=4,ankle=0):Leg=>({hip:[angle,4,0],knee,ankle});
const wall:Prop={type:"box",size:[1,1.8,.05],pos:[0,0,.75]};
function calf(bent=false,elbows=false):Exercise {
  return hold(bent?"soleus-stretch":elbows?"wall-calf-forearms":"wall-calf-stretch",bent?"Standing soleus and Achilles stretch":elbows?"Calf stretch elbows against wall":"Calf stretch hands against wall",
    "Étirement du mollet au mur "+(bent?"genou fléchi":elbows?"sur les avant-bras":"jambe tendue"),["calves"],
    {pelvis:[0,bent?.763:.84,elbows?.23:.04],lean:elbows?24:16,legs:{l:foot(.13,0,elbows?.51:.33),r:foot(.13,0,(elbows?.23:.04)-(bent?.27:.42))},
      arms:{hand:[.22,elbows?1.58:1.36,elbows?.68:.71],palm:[0,0,1],open:true,elbow:[0,-1,1]}},
    "Face a wall in a split stance.|Keep the back heel planted and "+(bent?"bend":"straighten")+" that knee. Switch sides.",
    "Face au mur, décale les pieds.|Garde le talon arrière au sol et "+(bent?"plie":"tends")+" ce genou. Alterne.",!bent&&!elbows?["Standing gastrocnemius calf stretch"]:[],{props:[wall],view:{az:79}});
}
const longSeat=(spread:number,arms:Arm):Pose=>seated(.013,{lean:33,spine:[5,7],legs:{hip:[122,spread,0],knee:3},arms});
/** Both hands behind the raised left thigh. */
const behindThigh:Pose["arms"]={l:lay([.165,.375,.265],[-.35,.25,-1],[-1,.35,.2],[1,-.4,0]),r:lay([-.055,.365,.27],[-.15,.25,-1],[-1,.35,0],[1,-.4,0])};
const kneePad:Prop={type:"pad",size:[.5,.024,.38],pos:[0,.012,-.19]};
const folded=leg(130,133,20);
function hug(one=false):Exercise{
  const grip=lay([.105,.487,.12],[0,-1,-.1],[-1,0,.35],[1,0,.3]), other=lay([-.10,.492,.05],[0,-1,-.1],[-1,0,.35],[1,0,.3]);
  return hold(one?"one-knee-to-chest":"knees-to-chest",one?"One knee to chest":"Hug knees to chest",one?"Genou à la poitrine":"Genoux à la poitrine",
    ["glutes","lower-back"],supine(0,{legs:one?{l:folded,r:foot(.14,0,.7)}:folded,arms:one?{l:grip,r:other}:grip}),
    "Lie with your neck relaxed.|"+(one?"Hold one shin and bring the thigh toward your ribs. Repeat on the other side.":"Gather both knees gently toward your ribs."),
    "Sur le dos, relâche la nuque.|"+(one?"Tiens un tibia et ramène la cuisse vers les côtes. Alterne.":"Ramène doucement les deux genoux vers la poitrine."),one?["Lying glute"]:["Lower back curl"]);
}
const flow:Partial<Exercise>={tempo:"flow",seconds:6};
function legSwing(id:string,en:string,fr:string,angle:number,spread:number,main:Muscle[]):Exercise{
  const side=spread>0;
  const make=(d:number):Pose=>({pelvis:[-.084,.948,0],lean:3,legs:{l:{hip:[9+angle*d,11+spread*d,0],knee:10,ankle:-6},r:foot(.095,0,0)},arms:reach(70,90)});
  return hold(id,en,fr,main,make(0),"Balance on one foot, arms wide.|Raise the other leg "+(side?"sideways":angle>0?"forward":"back")+" and return slowly. Switch sides.",
    "En appui sur un pied, bras ouverts.|Lève la jambe "+(side?"sur le côté":angle>0?"devant":"derrière")+" et reviens sans élan. Alterne.",[],{...flow,b:make(1),view:{az:side?12:53}});
}
const behind=(...a:Parameters<typeof lay>):Arm=>({...lay(...a),in:"chest"} as Arm);
/** Point (or direction) of the head once the neck is bent, chest frame. */
const nod = ([x, y, z]: V3, [n1, n2]: [number, number], isDir = false): V3 => {
  const turn = (py: number, pz: number, deg: number) => { const a = deg*Math.PI/180, Y = isDir ? y : y - py, Z = isDir ? z : z - pz; y = Y*Math.cos(a) - Z*Math.sin(a) + (isDir ? 0 : py); z = Y*Math.sin(a) + Z*Math.cos(a) + (isDir ? 0 : pz); };
  turn(.39, .01, n2); turn(.28, -.015, n1); return [x, y, z];
};
/** Both hands behind the head, following the neck; elbows wide. */
const behindHead = (neck: [number, number] = [0, 0], elbow: V3 = [1, .1, .12]): Arm => {
  const a = 40*Math.PI/180, u: V3 = [Math.sin(a), 0, -Math.cos(a)], f: V3 = [-.95*Math.cos(a), .3, -.95*Math.sin(a)];
  return behind(nod([u[0]*.088 - f[0]*.045, .465 - f[1]*.045, u[2]*.088 - f[2]*.045 + .03], neck), nod([-u[0], 0, -u[2]], neck, true), nod(f, neck, true), elbow);
};
const bentArms=behindHead([0,0],[1,.1,-.2]);
function ahead(id:string,en:string,fr:string,angle:number,spread:number):Exercise{
  return hold(id,en,fr,["hamstrings","lower-back"],standing({lean:angle,bend:17,legs:foot(spread,7),arms:reach(angle),neck:[12,10],spine:[7,6]}),
    "Stand with knees unlocked.|Fold from the hips, letting your hands hang toward the feet.","Debout, déverrouille les genoux.|Bascule depuis les hanches en laissant les bras tomber vers les pieds.");
}
const crossed:Leg={hip:[77,27,74],knee:110,ankle:3};
const hipStand:Pose={pelvis:[0,.786,0],lean:2,legs:{l:foot(.14,4,.34),r:foot(.14,5,-.51,{tip:43})},arms:loose};
export const stretch:Exercise[]=[
  hold("chin-to-chest","Chin to chest stretch","Étirement de la nuque",["traps"],standing({neck:[25,18],arms:loose}),"Relax both shoulders.|Let the chin drop gently toward the chest.","Relâche les épaules.|Laisse le menton descendre vers le sternum."),
  overhead(),overhead(true),
  hold("standing-lateral-stretch","Standing lateral stretch","Étirement latéral debout",["obliques","lats"],standing({side:26,arms:{l:lay([.192,.765,.03],[-1,0,0],[0,-1,.1],[1,0,-.4]),r:reach(170)}}),
    "Stand with both feet planted.|Reach one arm over your head to the opposite side. Repeat both ways.","Garde les deux pieds au sol.|Passe un bras au-dessus de la tête vers le côté opposé. Alterne.",["Overhead lat"],front),
  hold("overhead-triceps","Overhead triceps stretch","Étirement du triceps au-dessus de la tête",["triceps","lats"],standing({arms:{l:reach(166,12,138),r:lay([-.165,1.822,.06],[.2,-1,0],[-1,-.1,-.2],[.5,1,0])}}),
    "Raise one elbow beside your head.|Let the hand drop behind your neck and hold that elbow with the other hand. Switch sides.","Monte un coude près de la tête.|Laisse descendre la main derrière la nuque, tiens le coude avec l’autre main. Alterne.",["Triceps stretch","Overhead triceps"]),
  hold("cross-arm-stretch","Cross-body shoulder stretch","Étirement de l’arrière de l’épaule",["rear-delts"],standing({arms:{l:reach(92,-63),r:lay([.013,1.455,.170],[.455,0,-.89],[-.5,.8,-.25],[.45,-1,.3])}}),
    "Keep one shoulder low.|Bring that arm across your chest, supporting the upper arm. Switch sides.","Garde l’épaule basse.|Ramène le bras devant la poitrine, soutiens-le au-dessus du coude. Alterne.",["Shoulder stretch"],front),
  hold("chest-opener","Chest and front of shoulder stretch","Ouverture des pectoraux et des épaules",["chest","front-delts"],standing({arms:reach(76,108),reach:-10}),
    "Stand tall with arms out.|Draw the arms slightly back without flaring your ribs.","Debout, écarte les bras.|Recule un peu les bras sans ouvrir les côtes.",[]),
  hold("upper-back-stretch","Upper back stretch","Étirement du haut du dos",["upper-back"],standing({arms:reach(96,-14),spine:[4,17],reach:14,neck:[8,5]}),
    "Extend both arms forward.|Spread the shoulder blades and round your upper back gently.","Tends les bras devant toi.|Écarte les omoplates en arrondissant doucement le haut du dos.",["Middle back stretch"]),
  calf(),calf(true),calf(false,true),
  hold("seated-hamstring","Seated floor hamstring stretch","Étirement des ischios assis au sol",["hamstrings"],longSeat(5,lay([.15,.15,.70],[0,-1,-.1],[-.1,-.1,1])),"Sit on the floor, legs long.|Hinge forward with soft knees and a long spine.","Assieds-toi au sol, jambes allongées.|Bascule vers l’avant, dos long et genoux souples.",["Seated hamstring","Seated hamstring and calf stretch","Toe touchers"]),
  hold("straddle","The straddle","Étirement en grand écart assis",["adductors","hamstrings"],longSeat(43,flat(.15,.60,0,[1,.2,-.4],4)),"Sit with legs comfortably apart.|Tip the pelvis forward between the thighs.","Assis, écarte les jambes sans forcer.|Bascule le bassin vers l’avant entre les cuisses.",["Adductor","Adductor/groin"],front),
  hold("chair-hamstring","Chair leg extended stretch","Étirement de la cuisse sur chaise",["hamstrings"],seated(.43,{pelvis:[0,.562,.155],lean:27,legs:{l:leg(87.5,3),r:foot(.15,6,.37)},arms:{l:lay([.12,.425,.50],[0,-.86,-.51],[0,-.51,.86]),r:lay([.145,.565,.48],[0,-1,-.1],[-.1,-.1,1])}}),
    "Sit near the edge, one heel forward.|Lean over the long leg from your hips. Switch.","Assieds-toi au bord, un talon devant.|Incline-toi vers la jambe allongée depuis les hanches. Alterne.",[],seat),
  hold("lying-hamstring","Lying hamstring stretch","Étirement des ischios sur le dos",["hamstrings"],supine(0,{spine:[5,20],neck:[8,8],legs:{l:leg(107),r:foot(.14,0,.71)},arms:behindThigh}),
    "Lie with one foot planted, hands behind the other thigh.|Raise that thigh and gently straighten that knee. Switch.","Sur le dos, un pied au sol, mains derrière l’autre cuisse.|Lève cette cuisse puis tends le genou sans forcer. Alterne.",["Leg-up hamstring stretch","Hamstring stretch"]),
  hold("hamstring-90-90","90/90 hamstring","Extension du genou à 90° de hanche",["hamstrings"],supine(0,{spine:[5,20],neck:[8,8],legs:{l:leg(107,90),r:foot(.14,0,.71)},arms:behindThigh}),
    "Lie back, both hands holding one thigh upright.|Straighten that knee, then bend it again. Switch.","Sur le dos, tiens une cuisse à la verticale avec les deux mains.|Tends puis replie ce genou. Change de côté.",[],{tempo:"flow",seconds:6,b:supine(0,{spine:[5,20],neck:[8,8],legs:{l:leg(107),r:foot(.14,0,.71)},arms:behindThigh})}),
  hug(),hug(true),
  hold("cat-cow","Cat stretch and cow","Dos rond et dos creux",["lower-back","upper-back"],onAllFours({lean:92,legs:leg(92,88,62),spine:[-9,-8],neck:[-8,-7]}),
    "Stack shoulders over hands, hips over knees.|Round your back as you exhale, then ease into a gentle arch.","Mains sous les épaules, genoux sous les hanches.|Arrondis le dos en soufflant puis creuse-le légèrement.",["Cat stretch"],{tempo:"flow",seconds:7,b:onAllFours({lean:68,legs:leg(68,88,62),spine:[13,17],neck:[15,12]})}),
  hold("child-pose","Child’s pose","Posture de l’enfant",["lats","lower-back"],{pelvis:[0,.326,-.37],lean:103,spine:[4,3],neck:[-5,-3],legs:{hip:[160,12,0],knee:145,ankle:62},arms:flat(.2,.745,0,[1,-.4,0])},
    "Kneel with knees comfortably apart.|Reach forward as you settle your hips toward the heels.","À genoux, écarte légèrement les genoux.|Avance les mains en ramenant le bassin vers les talons.",["Child's pose"]),
  hold("kneeling-hip-flexor","Kneeling hip flexor stretch","Étirement du fléchisseur de hanche à genou",["quads"],kneeling({pelvis:[0,.485,0],arms:{l:lay([.13,.572,.33],[0,-1,0],[-.25,0,1]),r:lay([-.075,.575,.25],[0,-1,0],[-.6,0,1])},legs:{l:foot(.13,0,.47),r:leg(-19,71,62)}}),
    "Kneel on one knee with the other foot forward.|Tuck your pelvis slightly and squeeze the rear glute. Switch sides.","Un genou au sol, pied opposé devant.|Rentre légèrement le bassin et serre la fesse arrière. Alterne.",["Runner's stretch"],{props:[kneePad]}),
  hold("quad-stretch","Standing quad stretch","Étirement du quadriceps debout",["quads"],{pelvis:[-.08,.943,0],arms:{l:{hand:[.072,.868,-.285],bar:"z",palm:[-1,0,0],elbow:[.5,0,-1]},r:loose},reach:{l:-12,r:0},legs:{l:leg(-4,146,31),r:foot(.09,0,0)}},
    "Stand near a support and bend one knee.|Hold that ankle behind you, keeping knees close. Switch.","Près d’un appui, plie un genou.|Tiens la cheville derrière toi, genoux rapprochés. Alterne.",["Quad stretch"]),
  hold("torso-rotation","Torso rotation","Rotation du buste",["obliques"],standing({arms:reach(87,89),twist:-36}),
    "Stand tall with arms wide.|Turn slowly from side to side, keeping hips forward.","Debout, écarte les bras.|Tourne lentement de chaque côté, bassin de face.",["Spinal stretch"],{tempo:"flow",seconds:8,b:standing({arms:reach(87,89),twist:36})}),
  hold("seated-spinal-twist","Seated spinal twist","Rotation du dos sur chaise",["obliques","lower-back"],seated(.43,{twist:38,side:7,lean:-3,shrug:{l:-8,r:0},arms:{l:flat(.20,-.15,.43,[.3,0,-1],140),r:lay([-.12,.605,.31],[0,-1,0],[-1,0,.35],[1,-.2,0])}}),
    "Sit tall, one hand on the opposite thigh, the other behind you.|Rotate your chest gently, keeping both hips down. Switch.","Assieds-toi, une main sur la cuisse opposée, l’autre derrière toi.|Tourne doucement le thorax sans décoller les fesses. Alterne.",["Chair lower back stretch"],seat),
  legSwing("front-leg-raises","Front leg raises","Balancé avant de jambe",66,0,["hamstrings"]),
  legSwing("rear-leg-raises","Rear leg raises","Balancé arrière de jambe",-21,0,["quads"]),
  legSwing("side-leg-raises","Side leg raises","Balancé latéral de jambe",0,41,["adductors"]),
  hold("dynamic-chest","Dynamic chest stretch","Ouverture dynamique des bras",["chest","front-delts"],standing({arms:reach(88,-12),reach:9}),
    "Stand with both arms forward.|Open to the sides and close slowly without arching.","Debout, bras devant toi.|Ouvre de chaque côté puis referme doucement sans cambrer.",["Dynamic back stretch"],{...flow,b:standing({arms:reach(88,105),reach:-9})}),
  hold("elbows-back","Elbows back","Ouverture des coudes",["chest"],standing({arms:bentArms,reach:-11}),
    "Place hands near your ears.|Draw elbows apart without pulling your neck.","Place les mains près des oreilles.|Écarte les coudes sans tirer sur la nuque.",["Behind head chest stretch"],front),
  hold("arm-circles","Arm circles","Cercles de bras",["front-delts","side-delts"],standing(),
    "Extend both arms to the sides.|Trace circles from the shoulders. Reverse the direction.","Tends les bras sur les côtés.|Dessine des cercles depuis les épaules. Inverse le sens.",[],
    {tempo:"cycle",seconds:3,pose:(_,t)=>standing({arms:reach(90+26*Math.cos(t*2*Math.PI),82+22*Math.sin(t*2*Math.PI))})}),
  hold("shoulder-circles","Shoulder circles","Roulements d’épaules",["traps","upper-back"],standing({arms:loose}),
    "Stand with arms loose.|Roll the shoulders up, back, down and forward.","Debout, relâche les bras.|Monte les épaules, recule-les, abaisse-les puis avance-les.",[],
    {tempo:"cycle",seconds:4,pose:(_,t)=>standing({arms:loose,shrug:14*Math.cos(t*2*Math.PI),reach:-13*Math.sin(t*2*Math.PI)})}),
  hold("shoulder-raise","Shoulder raise","Mobilisation verticale des épaules",["traps"],standing({arms:loose,shrug:-8}),
    "Relax both arms.|Lift your shoulders toward your ears and release gradually.","Relâche les bras.|Monte les épaules vers les oreilles puis laisse-les redescendre.",[],{...flow,b:standing({arms:loose,shrug:18})}),
  ahead("standing-toe-touch","Standing toe touches","Flexion debout vers les pieds",91,.108),
  hold("standing-hip-flexors","Standing hip flexors","Étirement debout des fléchisseurs de hanche",["quads"],hipStand,
    "Take a long split stance, back heel lifted.|Tuck the pelvis and tighten the rear glute. Switch sides.","En grande fente, talon arrière levé.|Rentre le bassin et serre la fesse arrière. Change de côté."),
  hold("lying-groin","Lying bent leg groin stretch","Papillon allongé",["adductors"],supine(0,{arms:reach(67,89),legs:{foot:[.028,.014,.74],roll:-67,knee:[1,.3,0]}}),
    "Lie with soles touching.|Let the knees fall apart without pressing down.","Sur le dos, joins les plantes des pieds.|Laisse les genoux s’écarter sans appuyer.",["Intermediate groin stretch"]),
  hold("figure-four","Ankle on the knee","Étirement du piriforme en quatre",["glutes"],supine(0,{legs:{l:crossed,r:foot(.14,0,.7)},arms:palmsDown}),
    "Lie back with one ankle across the other thigh.|Open the raised knee gently and switch sides.","Sur le dos, pose une cheville sur la cuisse opposée.|Laisse le genou s’ouvrir puis change de côté.",["Figure four stretch"]),
  hold("seated-glute","Seated glute stretch","Étirement assis du fessier",["glutes"],seated(.43,{lean:16,legs:{l:{hip:[121,31,90],knee:120},r:foot(.14,0,.41)},arms:{l:lay([.285,.667,.315],[0,-1,0],[-.2,0,1],[1,-.2,-.6]),r:lay([.06,.652,.35],[0,-1,0],[-.5,0,1],[1,-.2,-.6])}}),
    "Sit tall with one ankle across your opposite thigh.|Tip forward at the hips without pushing the knee. Switch sides.","Assis, croise une cheville sur la cuisse opposée.|Penche-toi depuis les hanches sans pousser le genou. Alterne.",[],seat),
  hold("seated-biceps","Seated biceps stretch","Étirement assis du biceps et de l’épaule",["biceps","front-delts"],seated(.012,{lean:-24,arms:flat(.23,-.29,0,[.1,0,-1],145),legs:foot(.14,5,.55)}),
    "Sit with palms behind you and fingers angled back.|Lift the chest gently, keeping elbows soft.","Assieds-toi, mains derrière toi, doigts orientés en arrière.|Ouvre doucement la poitrine, coudes souples.",["Seated front deltoid"]),
  hold("kneeling-forearm","Kneeling forearm stretch","Étirement des avant-bras à genoux",["forearms"],onAllFours({arms:flat(.21,.275,0,[.15,-1,-1],165)}),
    "Start on all fours, palms flat, fingers angled toward knees.|Shift back a little without lifting your palms.","À quatre pattes, mains à plat, doigts vers les genoux.|Recule légèrement sans lever les paumes."),
  hold("standing-biceps","Standing biceps stretch","Étirement du biceps debout",["biceps","front-delts"],standing({arms:reach(32,169,4),reach:-10}),
    "Stand tall with straight arms near your sides.|Reach both hands behind your hips without arching.","Debout, bras longs le long du corps.|Recule les mains derrière le bassin sans cambrer."),
];
