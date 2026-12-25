import { extra } from "./extra.ts";
import { mirror, mix, plank } from "../postures.ts";
import { chest } from "./chest.ts";
import type { Arm, Exercise, Prop } from "../types.ts";
import { floor, bench, aboveHand, type PressOpt, arc, press as buildPress, fly as buildFly, type FlyOpt, decline, incline, onBall, over, belly, pushPose, flat, foot, seated, standing, blend, behind } from "./chest-kit.ts";

const slope = incline();
const ball = onBall();
const raised = onBall(26);

function press(id: string, en: string, fr: string, options: PressOpt): Exercise {
  const base = buildPress(id, en, fr, options);
  if (id.startsWith("cable-") && options.mode === "single") {
    base.steps.fr[1] = "Ramène la poignée près de la poitrine, paume vers le buste.";
    base.steps.en[1] = "Lower the handle beside your chest with the palm facing in.";
  }
  if (options.grip !== "under") return base;
  // Tuck the elbows towards the waist to keep the forearms supinated.
  const tuck = (arm: Arm): Arm => "hand" in arm ? { ...arm, elbow: [.06, -1, -.45] } : arm;
  return { ...base, pose: (d,t) => {
    const p = base.pose!(d,t);
    const arms = p.arms as Arm | {l:Arm;r:Arm};
    return {...p, arms: "l" in arms ? {...arms,l:tuck(arms.l)} : tuck(arms)};
  }};
}

function fly(id: string, en: string, fr: string, options: FlyOpt): Exercise {
  const base = buildFly(id, en, fr, options);
  if (options.mode === "single") {
    base.steps.fr[2] = "Ramène la main au-dessus du sternum sans tourner le buste. Change de côté.";
    base.steps.en[2] = "Sweep the hand back above your sternum without twisting. Switch sides.";
  }
  return base;
}

function ballPullover(single: boolean): Exercise {
  return {
    id: single ? "dumbbell-ball-single-pullover" : "dumbbell-ball-pullover",
    en: single ? "One-arm Swiss ball pullover" : "Swiss ball pullover",
    fr: single ? "Pull-over à un bras sur ballon" : "Pull-over avec haltère sur ballon",
    area: "chest", gear: ["ball","dumbbell"], main: ["chest","lats"], help: ["triceps","abs"], up: false,
    pose: d => ball.pose(single ? { l: over(92 + 70*d, .602 + .025*d, .17), r: belly } : over(92 + 70*d, .594 + .04*d,.038)),
    props: [...ball.props, single ? {type:"dumbbells",side:"l"} : {type:"dumbbell",hold:"between"}],
    view: {az:67,el:13},
    steps: {
      fr: [ball.set[0], single ? "Tiens un haltère au-dessus de l’épaule, main libre sur le ventre." : "Tiens un haltère à deux mains au-dessus du sternum.", "Recule la charge vers la tête puis ramène-la en gardant les coudes souples.", "À éviter : cambrer le dos."],
      en: [ball.set[1], single ? "Hold one dumbbell above your shoulder and rest the other hand on your belly." : "Hold one dumbbell in both hands over your chest.", "Sweep the weight back toward your head and return with a soft elbow bend.", "Avoid: arching your lower back."]
    }
  };
}

function scapular(incline: boolean, plus = false): Exercise {
  const support = incline ? { h: .33, z: .57 } : {};
  return {
    id: plus ? "push-up-plus" : incline ? "box-scapular-push-up" : "scapular-push-up",
    en: plus ? "Push-up plus" : incline ? "Incline scapular push-up" : "Scapular push-up",
    fr: plus ? "Pompes avec protraction" : incline ? "Pompes scapulaires inclinées" : "Pompes scapulaires",
    area: "chest", gear: incline ? ["bodyweight","box"] : ["bodyweight"],
    main: ["chest"], help: plus ? ["triceps","abs","front-delts"] : ["abs","front-delts"],
    props: incline ? [{type:"box",pos:[0,0,.66],size:[.98,.33,.32]}] : [{type:"mat"}],
    pose: d => {
      const glide = plus ? Math.max(0, 4*d - 3) : d;
      const bend = plus ? Math.max(0,1 - d/.75) : 0;
      return pushPose(bend, {...support, reach: .549 + (incline ? .065 : .075)*glide}, {reach: -12 + 30*glide});
    },
    view: {az:120,el:17},
    steps: {
      fr: [incline ? "Mains sur une marche, aligne le corps." : "Prends appui sur les mains et les pointes des pieds.", plus ? "Depuis le bas de la pompe, tends les bras puis écarte les omoplates." : "Bras tendus, repousse le support pour écarter les omoplates.", "Rapproche les omoplates en contrôlant la descente.", "À éviter : hausser les épaules."],
      en: [incline ? "Set your hands on a step and straighten your body." : "Support yourself on hands and toes.", plus ? "From the bottom of a push-up, straighten your arms, then spread the shoulder blades." : "Keep the elbows straight and press away to spread your shoulder blades.", "Let the shoulder blades draw together as you lower.", "Avoid: shrugging."]
    }
  };
}

function seatedPress(band: boolean): Exercise {
  return {
    id:band?"band-seated-chest-press":"cable-seated-chest-press",
    fr:band?"Développé assis aux élastiques":"Développé pectoral assis aux poulies",
    en:band?"Seated band chest press":"Seated cable chest press",
    area:"chest",gear:[band?"band":"cable","bench"],main:["chest"],help:["front-delts","triceps"],
    pose:d=>{
      const hand=blend([.34,.08,.19],[.16,.16,.595],d);
      return seated(.43,{legs:foot(.2,10,.39),reach:-7+9*d,arms:{hand,in:"chest",elbow:behind(hand,[0,0,1]),bar:"x",palm:[0,-1,0]}});
    },
    props:[{type:"bench",angle:0,turn:90},band?{type:"band",from:[1.04,.55,-.77]}:{type:"cable",grip:"handle",from:[1.04,.55,-.77]}],
    view:{az:46,el:13},
    steps:{fr:["Assieds-toi entre les deux points d’ancrage, pieds au sol.","Pousse devant le sternum en rapprochant les mains.","Ramène les coudes près des côtes.","À éviter : décoller les pieds."],en:["Sit between the anchors with feet planted.","Press forward from chest height and bring your hands closer.","Draw the elbows back beside the ribs.","Avoid: lifting your feet."]}
  };
}

function parallelDip(wide: boolean, assisted: boolean): Exercise {
  const base = chest.find(e=>e.id==="dip-bars-chest-dip")!;
  const width = wide ? .355 : .265;
  return {
    ...base, id: assisted ? wide ? "machine-wide-assisted-dip" : "machine-assisted-dip" : "dip-bars-wide-dip",
    fr: assisted ? wide ? "Dips assistés prise large" : "Dips assistés à genoux" : "Dips prise large",
    en: assisted ? wide ? "Wide assisted chest dip" : "Kneeling assisted chest dip" : "Wide chest dip",
    gear: assisted ? ["machine"] : ["dip-bars"], also:[],
    pose:d=>{
      const p=base.pose!(d,d);
      return {...p,arms:{...p.arms as Extract<Arm,{hand:unknown}>,hand:[width,1.13,0]},
        ...(assisted ? {legs:{hip:[16+15*d,0,0],knee:90,ankle:30}}:{})};
    },
    props: assisted ? [{type:"dipbars",x:width,y:1.13},{type:"pad",size:[.39,.08,.31],pos:[0,.405,-.11],on:"thighL"},{type:"pad",size:[.06,.32,.06],pos:[0,.22,-.11],on:"thighL"},{type:"rod",from:[0,0,-.2],to:[0,.43,-.2],r:.055}] : [{type:"dipbars",x:width,y:1.13}],
    steps:{
      fr:[assisted ? "Pose les genoux sur le coussin et incline le buste." : "Prends les barres écartées et penche le buste.", ...base.steps.fr.slice(1)],
      en:[assisted ? "Kneel on the support pad and lean forward." : "Grip the wide bars and lean forward.", ...base.steps.en.slice(1)]
    }
  };
}

function reachPush(target: "forward"|"chest"|"shoulder"): Exercise {
  const high = target === "forward", across = target === "shoulder";
  return {
    id:high?"push-up-arm-raise":across?"push-up-shoulder-tap":"push-up-chest-tap",
    fr:high?"Pompes avec bras tendu devant":across?"Pompes avec toucher d’épaule":"Pompes avec toucher de poitrine",
    en: high?"Push-up with forward reach":across?"Shoulder tap push-up":"Chest tap push-up",
    area:"chest",gear:["bodyweight"],main:["chest"],help:["triceps","front-delts","obliques"],tempo:"cycle",seconds:8,
    pose:(_,t)=>{
      t=(t+.12)%1; const u=t*2%1, lift=Math.sin(Math.PI*Math.max(0,(u-.48)/.52))**2;
      const p=pushPose(Math.sin(Math.PI*Math.min(1,u/.48))**2,{w:.215,apart:.215,reach:.587});
      const a=lift*Math.PI/2,b=2*a, c=Math.cos(a),s=Math.sin(a);
      const arm:Arm={hand:high?[.215,.002+.645*(1-c),.64+.622*s]:blend([.215,.002,.64],across?[-.15,.46,.625]:[.015,.429,.58],lift),open:true,
        palm:high?[0,-1,0]:[-c*Math.sin(b),-Math.cos(b),-s*Math.sin(b)],bar:high?[1,0,0]:[c*Math.cos(b),-Math.sin(b),s*Math.cos(b)],wrist:0,elbow:[.65,-.6,-1+(high?0:2*lift)]};
      const pose={...p,arms:{l:arm,r:p.arms as Arm}};
      return t<.5?pose:mirror(pose);
    },view:{az:35,el:9},
    steps:{
      fr:["Écarte les pieds et fais une pompe.",high?"Tends un bras vers l’avant sans tourner le bassin.":across?"Touche l’épaule opposée avec une main.":"Touche le sternum avec une main.","Repose la main et redescends. Alterne les côtés.","À éviter : creuser les reins."],
      en:["Spread your feet and perform a push-up.",high?"Reach one arm forward with hips square.":across?"Tap the opposite shoulder with one hand.":"Tap your breastbone with one hand.","Plant the hand again and lower. Alternate sides.","Avoid: sagging at the waist."]
    }
  };
}

function leverPress(close: boolean): Exercise {
  const seat = chest.find(e=>e.id==="machine-chest-press")!;
  return {
    ...seat,id:close?"machine-close-chest-press":"machine-standing-chest-press",
    en:close?"Close-grip machine press":"Standing machine chest press",
    fr:close?"Presse pectorale prise serrée":"Presse pectorale debout",also:[],
    pose:d=>{
      const hand=close ? blend([.21,.06,.24],[.10,.17,.59],d) : blend([.36,.1,.18],[.24,.19,.59],d);
      const arms:Arm={hand,in:"chest",bar:"x",palm:[0,-1,0],elbow:behind(hand,[0,0,1])};
      return close ? seated(.43,{lean:-8,legs:foot(.21,12,.39),arms,reach:-6}) : standing({bend:21,lean:7,legs:{l:foot(.16,8,.27),r:foot(.16,10,-.27)},arms,reach:-6+10*d});
    },
    props: close ? seat.props : [{type:"lever",pivot:[.36,.06,.66],to:"hands"},{type:"rod",from:[-.42,.06,.66],to:[.42,.06,.66]},...[-1,1].map(s=>({type:"box" as const,pos:[.36*s,0,.57] as [number,number,number],size:[.09,.08,.51] as [number,number,number]}))],
    steps:{fr:[close?"Saisis les poignées intérieures, coudes près des côtes.":"Décale les pieds et saisis les poignées à hauteur de poitrine.","Pousse devant toi sans hausser les épaules.","Reviens lentement sans prendre d’élan.","À éviter : écarter les coudes à angle droit."],en:[close?"Take the inner handles with elbows near the ribs.":"Stagger your feet and grip the handles at chest height.","Press forward with shoulders down.","Return slowly without rocking.","Avoid: flaring the elbows straight out."]}
  };
}

export const list: Exercise[] = [
  press("dumbbell-neutral-decline-press", "Neutral-grip decline dumbbell press", "Développé décliné haltères prise neutre", { on: decline, grip: "neutral" }),
  press("dumbbell-single-incline-press", "Single-arm incline dumbbell press", "Développé incliné à un haltère", { on: slope, mode: "single" }),
  press("dumbbell-single-decline-press", "Single-arm decline dumbbell press", "Développé décliné à un haltère", { on: decline, mode: "single" }),
  press("dumbbell-alternating-incline-press", "Alternating incline dumbbell press", "Développé incliné alterné avec haltères", { on: slope, mode: "alt" }),
  press("dumbbell-reverse-press", "Reverse-grip dumbbell press", "Développé couché haltères en supination", { grip: "under" }),
  press("dumbbell-single-reverse-press", "One-arm reverse dumbbell press", "Développé couché à un haltère en supination", { grip: "under", mode: "single" }),
  press("barbell-wide-reverse-press", "Wide reverse-grip bench press", "Développé couché barre en supination large", { grip: "under", w: .39 }),
  press("barbell-reverse-incline-press", "Reverse-grip incline press", "Développé incliné barre en supination", { grip: "under", on: slope }),
  press("barbell-reverse-decline-press", "Reverse-grip decline press", "Développé décliné barre en supination", { grip: "under", on: decline }),
  press("smith-reverse-press", "Reverse-grip Smith bench press", "Développé couché guidé en supination", { grip: "under" }),
  press("smith-reverse-incline-press", "Reverse-grip incline Smith press", "Développé incliné guidé en supination", { grip: "under", on: slope }),
  press("smith-reverse-decline-press", "Reverse-grip decline Smith press", "Développé décliné guidé en supination", { grip: "under", on: decline }),
  press("smith-close-reverse-decline-press", "Close reverse-grip decline Smith press", "Développé décliné guidé en supination serrée", { grip: "under", on: decline, w: .21 }),
  press("smith-wide-press", "Wide-grip Smith bench press", "Développé couché guidé prise large", { w: .44, top: [.44, .085, .54] }),
  press("smith-wide-decline-press", "Wide-grip decline Smith press", "Développé décliné guidé prise large", { w: .44, on: decline, top: [.44, -.049, .472] }),
  press("cable-single-incline-press", "Single-arm incline cable press", "Développé incliné à une poulie", { on: slope, mode: "single" }),
  press("cable-decline-press", "Decline cable press", "Développé décliné aux poulies", { on: decline }),
  press("cable-single-decline-press", "Single-arm decline cable press", "Développé décliné à une poulie", { on: decline, mode: "single" }),
  press("cable-ball-press", "Cable press on a Swiss ball", "Développé aux poulies sur ballon", { on: ball }),
  press("cable-ball-single-press", "One-arm cable press on a Swiss ball", "Développé à une poulie sur ballon", { on: ball, mode: "single" }),
  press("cable-ball-single-incline-press", "Incline one-arm cable press on a Swiss ball", "Développé incliné à une poulie sur ballon", { on: raised, mode: "single" }),
  press("dumbbell-ball-press", "Swiss ball dumbbell press", "Développé haltères sur ballon", { on: ball }),
  press("dumbbell-ball-single-press", "Swiss ball one-arm dumbbell press", "Développé à un haltère sur ballon", { on: ball, mode: "single" }),
  press("dumbbell-ball-incline-press", "Swiss ball incline dumbbell press", "Développé incliné haltères sur ballon", { on: raised }),
  press("dumbbell-ball-single-incline-press", "Swiss ball one-arm incline dumbbell press", "Développé incliné à un haltère sur ballon", { on: raised, mode: "single" }),
  fly("dumbbell-single-incline-fly", "One-arm incline fly", "Écarté incliné à un haltère", { on: slope, mode: "single" }),
  fly("dumbbell-single-decline-fly", "One-arm decline fly", "Écarté décliné à un haltère", { on: decline, mode: "single" }),
  fly("dumbbell-decline-fly-twist", "Rotating decline fly", "Écarté décliné avec rotation des haltères", { on: decline, twist: true }),
  fly("cable-decline-fly", "Decline cable fly", "Écarté décliné aux poulies", { on: decline, tool: "cable" }),
  fly("cable-single-decline-fly", "One-arm decline cable fly", "Écarté décliné à une poulie", { on: decline, tool: "cable", mode: "single" }),
  fly("dumbbell-ball-fly", "Swiss ball dumbbell fly", "Écarté haltères sur ballon", { on: ball }),
  fly("dumbbell-ball-single-fly", "Swiss ball one-arm fly", "Écarté à un haltère sur ballon", { on: ball, mode: "single" }),
  fly("dumbbell-ball-incline-fly", "Swiss ball incline fly", "Écarté incliné haltères sur ballon", { on: raised }),
  fly("dumbbell-ball-single-incline-fly", "Swiss ball one-arm incline fly", "Écarté incliné à un haltère sur ballon", { on: raised, mode: "single" }),
  fly("dumbbell-ball-one-leg-fly", "Single-leg Swiss ball fly", "Écarté sur ballon en appui sur un pied", { on: { ...onBall(0,true), set: ["Dos sur le ballon, tends une jambe en gardant les hanches hautes.", "Rest your back on the ball and straighten one leg with hips high."] } }),
  fly("cable-ball-incline-fly", "Swiss ball incline cable fly", "Écarté incliné aux poulies sur ballon", { on: raised, tool: "cable" }),
  fly("cable-ball-single-fly", "Swiss ball one-arm cable fly", "Écarté à une poulie sur ballon", { on: ball, tool: "cable", mode: "single" }),
  fly("cable-ball-single-incline-fly", "Swiss ball one-arm incline cable fly", "Écarté incliné à une poulie sur ballon", { on: raised, tool: "cable", mode: "single" }),
  ballPullover(false), ballPullover(true),
  scapular(false), scapular(true), scapular(false,true),
  {
    id:"box-deep-push-up",fr:"Pompes en déficit",en:"Deficit push-up",also:["Deep push-up"],
    area:"chest",gear:["box","bodyweight"],main:["chest"],help:["triceps","front-delts","abs"],up:false,
    pose:d=>pushPose(d*1.14,{w:.32,h:.12,z:.64,feet:.12}),
    props:[{type:"box",size:[.48,.12,.33],pos:[0,0,-.75]}, ...[-1,1].map(s=>({type:"box" as const,size:[.21,.12,.31] as [number,number,number],pos:[.32*s,0,.67] as [number,number,number]}))],
    view:{az:48,el:13},
    steps:{fr:["Pose les mains et les pieds sur des cales stables de même hauteur.","Descends le sternum entre les cales sans forcer.","Repousse en gardant le corps droit.","À éviter : laisser tomber le bassin."],
    en:["Set your hands and feet on stable blocks of equal height.","Lower your chest between the blocks within a comfortable range.","Press up with your body in one line.","Avoid: dropping your hips."]}
  },
  {
    id:"archer-push-up",fr:"Pompes archer",en:"Archer push-up",area:"chest",gear:["bodyweight"],main:["chest"],help:["triceps","front-delts","obliques"],tempo:"alt",up:false,
    pose:d=>{
      const p=pushPose(.86*d,{w:.54, reach:.602-.027*d, apart:.14});
      return {...p,pelvis:[.105*d,p.pelvis![1],p.pelvis![2]-.01*d],side:10*d,arms:{l:flat(.54,.65,0,[.85,-.55,-1],45),r:flat(.54,.65,0,[.85,-.55,-1],45)}};
    },view:{az:12,el:30},
    steps:{fr:["Mains très écartées, doigts vers l’extérieur.","Descends vers une main en tendant le bras opposé.","Reviens au centre et alterne.","À éviter : tourner les hanches."],en:["Set your hands far apart with fingers turned out.","Lower toward one hand as the opposite arm straightens.","Push back to centre and alternate.","Avoid: rotating the hips."]}
  },
  {
    id:"wall-push-up",fr:"Pompes au mur",en:"Wall push-up",area:"chest",gear:["bodyweight"],main:["chest"],help:["triceps","front-delts"],up:false,
    pose:d=>{
      const a=(11.5+11.5*d)*Math.PI/180;
      return {pelvis:[0,.073+.847*Math.cos(a),.847*Math.sin(a)],lean:11.5+11.5*d,neck:[0,0],legs:foot(.14,6,0),arms:{hand:[.27,1.35,.81],palm:[0,0,1],bar:"x",open:true,elbow:[.75,-.7,-1]}};
    },props:[{type:"box",size:[1.1,1.9,.05],pos:[0,0,.84]}],view:{az:103,el:8},
    steps:{fr:["Face au mur, pose les mains à hauteur des épaules.","Plie les coudes pour rapprocher la poitrine du mur.","Repousse le mur en gardant les talons au sol.","À éviter : plier les hanches."],en:["Stand facing a wall with hands at shoulder height.","Bend the elbows to bring your chest toward the wall.","Press away with heels planted.","Avoid: folding at the hips."]}
  },
  seatedPress(false),seatedPress(true),
  {
    id:"band-rotating-chest-press",en:"Rotating one-arm band press",fr:"Développé unilatéral avec rotation à l’élastique",
    area:"chest",gear:["band"],main:["chest"],help:["obliques","front-delts","triceps"],
    pose:d=>{
      const hand=blend([.32,.08,.18],[.15,.17,.59],d);
      return standing({lean:6,bend:23,twist:12-40*d,legs:{l:foot(.16,12,-.28),r:foot(.16,4,.21)},arms:{l:{hand,in:"chest",bar:"x",palm:[0,-1,0],elbow:behind(hand,[0,0,1])},r:belly}});
    },props:[{type:"band",from:[1.14,.86,-.9],side:"l"}],view:{az:44},
    steps:{fr:["Ancre l’élastique derrière toi et avance le pied opposé.","Pousse en tournant le buste vers le pied avant.","Reviens lentement puis change de côté.","À éviter : tirer avec le bas du dos."],en:["Anchor the band behind you and step forward with the opposite foot.","Press as you turn your chest toward the front foot.","Return slowly and switch sides.","Avoid: arching your lower back."]}
  },
  {
    id:"isometric-chest-squeeze",en:"Isometric chest squeeze",fr:"Pression isométrique des paumes",area:"chest",gear:["bodyweight"],main:["chest"],tempo:"hold",
    a:standing({arms:{hand:[.009,.12,.32],in:"chest",palm:[-1,0,0],bar:"z",open:true,elbow:[1,-.38,-.3]}}),
    steps:{fr:["Place les paumes l’une contre l’autre devant la poitrine.","Presse les mains en gardant les épaules basses.","Respire régulièrement puis relâche."],en:["Place your palms together in front of your chest.","Press inward with your shoulders down.","Keep breathing, then release."]},view:{az:32,el:10}
  },
  parallelDip(true,false),parallelDip(false,true),parallelDip(true,true),
  {
    id:"cable-single-low-reverse-fly",en:"One-arm bent-over cable reverse fly",fr:"Oiseau penché à une poulie basse",
    area:"shoulders",gear:["cable"],main:["rear-delts"],help:["upper-back"],
    pose:d=>standing({lean:73,bend:24,neck:[-6,-6],reach:{l:5-15*d,r:0},arms:{l:{shoulder:[68+13*d,3+79*d,0],elbow:18,grip:90},r:belly}}),
    props:[{type:"cable",grip:"handle",side:"l",from:[-.58,.08,.72]}],view:{az:24,el:30},
    steps:{fr:["Penche le buste et saisis la poignée du côté opposé.","Ouvre le bras sur le côté en gardant le coude souple.","Freine le retour puis change de bras.","À éviter : tourner les épaules."],en:["Hinge forward and take the opposite low handle.","Sweep the arm out to the side with a soft elbow.","Control the return and switch arms.","Avoid: rotating your torso."]}
  },
  {
    id:"dumbbell-incline-underhand-fly",en:"Incline scoop fly",fr:"Écarté incliné en supination",also:["Hyght fly"],
    area:"chest",gear:["bench","dumbbell"],main:["chest"],help:["front-delts","biceps"],
    pose:d=>slope.pose(arc(35+70*d,73-65*d,22,0,{},[-1,1,1])),
    props:[...slope.props,{type:"dumbbells"}],view:{az:22,el:24},
    steps:{fr:["Sur le banc incliné, laisse les bras près des hanches, paumes vers le haut.","Remonte les haltères en arc vers le haut du buste.","Redescends lentement en gardant les coudes souples.","À éviter : transformer le geste en curl."],en:["Lie on an incline with arms near the hips and palms up.","Scoop the weights up and in over your upper chest.","Lower slowly with a soft elbow bend.","Avoid: curling the weights."]}
  },
  {
    id:"ball-chest-stretch",fr:"Étirement des pectoraux sur ballon",en:"Swiss ball chest stretch",area:"stretch",gear:["ball"],main:["chest"],help:["front-delts"],tempo:"hold",
    a:ball.pose({shoulder:[82,93,0],elbow:9,grip:0,open:true}),props:ball.props,view:{az:28,el:32},
    steps:{fr:[ball.set[0],"Ouvre les bras sur les côtés, paumes vers le haut.","Respire sans forcer l’ouverture."],en:[ball.set[1],"Open the arms to the sides with palms up.","Breathe calmly without forcing the stretch."]}
  },
  reachPush("forward"),reachPush("chest"),reachPush("shoulder"),
  leverPress(false),leverPress(true),
  {
    id:"medball-push-up",fr:"Pompes mains sur ballon lesté",en:"Medicine ball push-up",
    area:"chest",gear:["medball","bodyweight"],main:["chest","triceps"],help:["abs","front-delts"],up:false,
    pose:d=>pushPose(d*.89,{w:.085,h:.215,z:.53},{arms:{hand:[.086,.222,.53],open:true,palm:[-.66,-.75,0],bar:[.75,-.66,0],elbow:[.32,-.6,-1]}}),
    props:[{type:"ball",r:.125,pos:[0,0,.53]}],view:{az:46,el:11},
    steps:{fr:["Pose les deux mains sur le haut du ballon, pieds écartés.","Descends la poitrine vers le ballon, coudes près du corps.","Repousse sans faire rouler le ballon.","À éviter : relâcher le ventre."],en:["Set both hands on top of the ball with feet apart.","Lower toward the ball with elbows near the ribs.","Press up without rolling the ball.","Avoid: letting your core go slack."]}
  },
  {
    id:"clap-push-up",fr:"Pompes claquées",en:"Clapping push-up",area:"chest",gear:["bodyweight"],main:["chest","triceps"],help:["front-delts","abs"],tempo:"cycle",seconds:1.9,
    pose:(_,t)=>{
      const x=Math.abs(t-.5);
      if(x>=.11){
        const depth=x<.25?(.25-x)/.14:(x-.25)/.25;
        return pushPose(.93*(x<.25?1-depth*depth:Math.cos(depth*Math.PI/2)**2),{w:.26});
      }
      const flight=1-(x/.11)**2,a=flight*Math.PI/2;
      return pushPose(0,{w:.26,h:.139*flight},{arms:{hand:[.26-.249*flight,.002+.245*flight,.64],palm:[-Math.sin(a),-Math.cos(a),0],bar:[Math.cos(a),-Math.sin(a),0],open:true,wrist:0,elbow:[.7,-.4,-1]}});
    },view:{az:25,el:8},
    steps:{fr:["Pars en planche, mains un peu plus larges que les épaules.","Descends puis pousse assez fort pour claquer les mains.","Replace les mains et amortis en pliant les coudes.","À éviter : atterrir bras raides."],en:["Start in a plank with hands just outside shoulder width.","Lower and drive hard enough to clap in the air.","Replace your hands and bend your elbows to absorb the landing.","Avoid: landing on locked elbows."]}
  },
  {
    id:"straight-bar-chest-dip",fr:"Dips sur barre droite",en:"Straight bar dip",area:"chest",gear:["bodyweight","pullup-bar"],main:["chest","triceps"],help:["front-delts"],up:false,
    pose:d=>({pelvis:[0,1.24-.21*d,-.16-.19*d],lean:18+26*d,neck:[-6,-6],legs:{hip:[34+43*d,4,0],knee:22,ankle:20},arms:{hand:[.31,1.13,0],bar:"x",palm:[0,-1,.3],elbow:[.45,-.3,-1]}}),
    props:[{type:"pullup",y:1.13}],view:{az:62,el:10},
    steps:{fr:["Prends appui sur la barre devant les hanches, mains en pronation.","Penche le buste en avant et fléchis les bras.","Repousse la barre pour remonter.","À éviter : balancer les jambes."],en:["Support yourself over a bar in front of your hips with an overhand grip.","Lean over the bar as you bend your arms.","Press down to rise above the bar.","Avoid: swinging the legs."]}
  },
];

function movement(
  id: string,
  en: string,
  fr: string,
  pose: NonNullable<Exercise["pose"]>,
  english: string,
  french: string,
  options: Partial<Exercise> = {},
): Exercise {
  return {
    id,
    en,
    fr,
    area: "chest",
    main: ["chest"],
    help: ["triceps", "front-delts", "abs"],
    gear: ["bodyweight"],
    up: false,
    pose,
    steps: { en: english.split("|"), fr: french.split("|") },
    view: { az: 58, el: 13 },
    ...options,
  };
}
const stepBox: Prop = { type: "box", size: [.94, .34, .45], pos: [0, 0, .48] };
function depthPush(incline: boolean): Exercise {
  const h = incline ? .34 : 0, z = incline ? .48 : .64;
  return movement(
    incline ? "box-depth-push-up" : "drop-push-up",
    incline ? "Incline depth jump push-up" : "Drop push-up",
    incline ? "Pompes sautées sur plan incliné" : "Pompes en contrebas",
    (_, t) => {
      const x = Math.abs(2 * t - 1), f = Math.max(0, 1 - ((x - .6) / .22) ** 2);
      const s = Math.min(1, Math.max(0, (x - .46) / .28)), drop = Math.max(0, 1 - x / .38);
      const level = h + .115 * s;
      return pushPose(.93 * drop, { z, h: level + .06 * f, w: .21 + .17 * s }, { arms: flat(.21 + .17 * s, z, level + .11 * f) });
    },
    "Start with palms on two low blocks.|Drop between them and bend your elbows on contact.|Spring back onto the blocks with soft elbows.",
    "Prends appui sur deux cales basses.|Lâche les cales et amortis entre elles en pliant les bras.|Repousse vivement pour revenir sur les cales.",
    {
      gear: ["box", "bodyweight"],
      tempo: "cycle",
      seconds: 2,
      props: [...(incline ? [stepBox] : []), ...[-1, 1].map((s): Prop => ({ type: "box", size: [.165, .115, .32], pos: [s * .38, h, z] }))],
    },
  );
}
list.push(
  movement(
    "ball-assisted-chest-stretch",
    "Partner chest stretch seated on a ball",
    "Étirement assis sur ballon avec partenaire",
    () => seated(.56, { legs: foot(.21, 12, .32), arms: { hand: [.59, 1.18, -.34], open: true, palm: [0, 1, 0], elbow: [1, -1, 0] } }),
    "Sit tall on a stable ball with arms spread.|Have a partner support your forearms gently from behind.|Keep breathing and signal when to ease off.",
    "Assieds-toi sur un ballon stable et ouvre les bras.|Ton partenaire soutient doucement tes avant-bras par derrière.|Respire et indique quand relâcher.",
    {
      area: "stretch",
      tempo: "hold",
      gear: ["ball"],
      help: ["front-delts"],
      props: [{ type: "ball", r: .285, pos: [0, 0, 0] }],
      partner: {
        at: [0, 0, -.7],
        pose: () => standing({ arms: { hand: [.55, 1.15, .31], palm: [0, 1, 0], open: true, elbow: [1, -1, 0] } }),
      },
      view: { az: 32, el: 12 },
    },
  ),
  press("barbell-guillotine-press", "Guillotine bench press", "Développé couché guillotine", {
    low: [.44, .242, .205],
    steps: {
      en: [
        "Use a light bar with safety stops and a wide grip.",
        "Lower slowly above the collarbones, leaving clearance.",
        "Press straight up without lifting your hips.",
      ],
      fr: [
        "Prends une barre légère en prise large avec des butées.",
        "Descends lentement au-dessus des clavicules en gardant une marge.",
        "Pousse à la verticale sans décoller les fesses.",
      ],
    },
  }),
  movement(
    "barbell-rolling-fly",
    "Rolling barbell floor fly",
    "Écarté au sol sur barres roulantes",
    (_, t) => {
      const d = Math.sin(Math.PI * t) ** 2;
      return pushPose(d, { h: .224, z: .57 }, {
        arms: { hand: [.26 + .48 * Math.sqrt(d), .224, .57], bar: "z", palm: [-1, -1, 0], elbow: [1, -.5, -1] },
      });
    },
    "Set two parallel barbells on equal round plates.|Brace in a plank and roll them apart with soft elbows.|Draw the bars together under your shoulders.",
    "Place deux barres parallèles sur des disques ronds identiques.|En planche, écarte les barres en roulant, coudes souples.|Ramène les barres sous tes épaules.",
    {
      tempo: "cycle",
      seconds: 4,
      gear: ["barbell"],
      props: [{ type: "barbell", length: 1.55, side: "l" }, { type: "barbell", length: 1.55, side: "r" }],
      view: { az: 22, el: 32, w: 2.55 },
    },
  ),
  movement(
    "box-reverse-push-up",
    "Reverse-grip incline push-up",
    "Pompes inclinées mains retournées",
    (d) => pushPose(d, { h: .34, z: .48, turn: 146 }),
    "Set your palms on a step, fingers angled back.|Lower with elbows close and hips in line.|Press away without forcing the wrists.",
    "Pose les mains sur une marche, doigts vers l’arrière.|Descends coudes serrés et corps aligné.|Repousse sans forcer sur les poignets.",
    { gear: ["bodyweight", "box"], props: [stepBox] },
  ),
  movement(
    "modified-hindu-push-up",
    "Modified Hindu push-up",
    "Pompes hindoues simplifiées",
    (d) => {
      const low = pushPose(.86);
      return d < .55
        ? mix(plank(-24, { arms: flat(.28, .64), neck: [0, 0], reach: 6 }, { hips: 69 }), low, d / .55)
        : mix(low, plank(41, { arms: flat(.28, .64), neck: [-16, -16], reach: -6 }, { hips: -36 }), (d - .55) / .45);
    },
    "Start with hips high and hands planted.|Sweep your chest low and lift the breastbone.|Reverse the sweep to raise your hips again.",
    "Pars bassin haut, mains ancrées.|Rase le sol avec la poitrine puis relève le sternum.|Refais le trajet à l’envers pour remonter les hanches.",
  ),
  movement(
    "clock-push-up",
    "Clock push-up",
    "Pompes en horloge",
    (_, t) => {
      const step = t * 4, i = Math.floor(step), u = step - i;
      const hand = (side: number, start: number) => {
        const f = Math.min(1, Math.max(0, (u - start) * 6)), a = (i + f) * Math.PI / 2;
        return flat(.29 + side * .132 * Math.sin(a), .64 + side * .145 * Math.cos(a), .05 * Math.sin(Math.PI * f));
      };
      return pushPose(Math.sin(Math.min(1, u * 1.5) * Math.PI) ** 2, { apart: .18, reach: .51 }, {
        arms: { l: hand(1, 2 / 3), r: hand(-1, 5 / 6) },
      });
    },
    "Start with one palm ahead of the other.|Do a push-up at each new hand position.|Step your hands around the dial between reps.",
    "Décale une main devant l’autre.|Fais une pompe à chaque nouvelle position.|Entre les répétitions, déplace les mains autour du cadran.",
    { tempo: "cycle", seconds: 10, view: { az: 26, el: 48 } },
  ),
  depthPush(false),
  movement(
    "planche-push-up",
    "Full planche push-up",
    "Pompes en planche complète",
    (d) => ({
      pelvis: [0, .418 - .202 * d, 0],
      lean: 90,
      spine: [2, 2],
      neck: [-10, -10],
      reach: 10,
      legs: { hip: [0, 1, 0], knee: 0, ankle: 55 },
      arms: flat(.24, .125, 0, [.4, -1, -.2], 30),
    }),
    "Lean beyond your palms and float both feet.|Bend your elbows while keeping your body level.|Push back to straight arms without dropping the hips.",
    "Avance les épaules et décolle les pieds.|Plie les coudes en gardant le corps horizontal.|Retends les bras sans laisser tomber le bassin.",
  ),
  depthPush(true),
  movement(
    "korean-dip",
    "Korean dip",
    "Dips coréens",
    (d) => ({
      pelvis: [0, 1.2 - .15 * d, .19 + .1 * d],
      lean: 7 + 12 * d,
      legs: { hip: [20, 4, 0], knee: 12, ankle: 25 },
      arms: { hand: [.31, 1.14, 0], bar: "x", palm: [0, -1, -.4], elbow: [.4, -.3, -1] },
    }),
    "Support yourself on a straight bar behind your hips.|Bend the elbows back as your hips move forward.|Push down through both hands to rise.",
    "Prends appui sur une barre derrière les hanches.|Fléchis les coudes vers l’arrière en avançant le bassin.|Pousse sur les deux mains pour remonter.",
    { gear: ["pullup-bar", "bodyweight"], props: [{ type: "pullup", y: 1.14 }] },
  ),
  movement(
    "standing-push-pull",
    "Standing bodyweight push and pull",
    "Poussée et tirage debout à vide",
    (d) =>
      standing({
        arms: { hand: blend([.28, .09, .16], [.2, .2, .6], d), in: "chest", palm: [0, 0, 1], open: true, elbow: [.4, -.3, -1] },
        reach: -10 + 20 * d,
      }),
    "Stand tall with open hands by your chest.|Push both palms forward and spread the shoulder blades.|Pull your elbows back against imaginary resistance.",
    "Debout, mains ouvertes près de la poitrine.|Pousse les paumes devant toi en écartant les omoplates.|Ramène les coudes comme si tu tirais une charge.",
    { up: true },
  ),
  movement(
    "superman-push-up",
    "Superman push-up",
    "Pompes Superman",
    (_, t) => {
      const x = Math.abs(t - .5), f = Math.max(0, 1 - (x / .125) ** 2);
      if (!f) return pushPose(.94 * Math.sin((x - .125) * Math.PI / .375) ** 2);
      const p = pushPose(0);
      return {
        ...p,
        pelvis: blend(p.pelvis!, [0, .62, .18], f),
        lean: p.lean! + (89 - p.lean!) * f,
        legs: { foot: [.09, .47 * f, -.8 - .065 * f], tip: 60 + 20 * f },
        arms: flat(.28, .64 + .696 * f, .59 * f),
      };
    },
    "Start in a strong plank and lower your chest.|Drive hands and toes off the ground and reach forward.|Bring hands back under your shoulders before landing.",
    "Pars en planche et descends la poitrine.|Décolle mains et pieds en projetant les bras en avant.|Ramène les mains sous les épaules avant la réception.",
    { tempo: "cycle", seconds: 2 },
  ),
  movement(
    "dome-push-up",
    "BOSU push-up",
    "Pompes sur demi-ballon",
    (d) => pushPose(d, { w: .235, z: .56, h: .22 }),
    "Grip the flat platform with the dome down.|Lower your chest while keeping the platform level.|Press evenly through both hands.",
    "Pose les mains sur le plateau, dôme au sol.|Descends en gardant le plateau horizontal.|Pousse autant des deux côtés.",
    { gear: ["bodyweight", "ball"], props: [{ type: "dome", pos: [0, 0, .56], flip: true }] },
  ),
);

function uprightCross(high: boolean): Exercise {
  return movement(
    high ? "cable-upper-chest-cross" : "cable-upright-cross",
    high ? "Upper chest cable crossover" : "Upright cable crossover",
    high ? "Vis-à-vis vers le haut des pectoraux" : "Vis-à-vis buste vertical",
    (d) => standing({ lean: 0, bend: 12, legs: foot(.17), arms: arc(high ? 45 + 60 * d : 87, 83 - 79 * d, 21, 8) }),
    "Stand tall between the pulleys with soft knees.|" +
      (high ? "Sweep the low handles up toward your collarbones." : "Bring the handles together at chest height.") +
      "|Open slowly without leaning forward.",
    "Tiens-toi droit entre les poulies, genoux souples.|" +
      (high ? "Remonte les poignées basses vers les clavicules." : "Réunis les poignées devant le sternum.") +
      "|Ouvre lentement sans te pencher.",
    {
      gear: ["cable"],
      up: true,
      props: [{ type: "cable", grip: "handle", from: [1.15, high ? .15 : 1.39, -.55] }],
      view: { az: 25, el: 13 },
    },
  );
}
list.push(
  uprightCross(false),
  uprightCross(true),
  movement(
    "dumbbell-around-pullover",
    "Circular dumbbell pullover",
    "Pull-over circulaire avec haltère",
    (_, t) => {
      const a = 2 * Math.PI * t, side = .14 * Math.sin(a), angle = 121 - 34 * Math.cos(a);
      return bench.pose({ l: over(angle, .57, .038 + side), r: over(angle, .57, .038 - side) });
    },
    "Hold one dumbbell above your chest with both hands.|Circle it past one side of your head and behind it.|Return along the other side, keeping your ribs down.",
    "Tiens un haltère à deux mains au-dessus du buste.|Décris un cercle en passant à côté puis derrière la tête.|Reviens par l’autre côté sans cambrer.",
    {
      gear: ["dumbbell", "bench"],
      main: ["chest", "lats"],
      help: ["triceps"],
      tempo: "cycle",
      seconds: 5,
      props: [...bench.props, { type: "dumbbell", hold: "between" }],
      view: { az: 39, el: 45 },
    },
  ),
);

function rollerReach(single: boolean): Exercise {
  return movement(
    single ? "roller-single-leg-reach" : "roller-seated-reach",
    single ? "Single-leg seated roller shoulder reach" : "Seated roller shoulder flexion and retraction",
    single ? "Ouverture sur rouleau en appui unipodal" : "Flexion des épaules assis sur rouleau",
    (d) =>
      seated(.144, {
        legs: single ? { l: foot(.14, 5, .59), r: { hip: [90, 6, 0], knee: 5, ankle: 0 } } : foot(.14, 5, .59),
        arms: { shoulder: [80 + 75 * d, 18, 0], grip: 90, elbow: 8, open: true },
        reach: 4 - 15 * d,
        shrug: -4,
      }),
    (single ? "Sit across a roller and lift one foot." : "Sit across a roller with both feet planted.") +
      "|Raise your arms as you draw your shoulders down and back.|Lower slowly without rocking the roller.",
    (single ? "Assieds-toi sur le rouleau et décolle un pied." : "Assieds-toi sur le rouleau, pieds au sol.") +
      "|Lève les bras en abaissant et rapprochant les omoplates.|Redescends sans faire rouler le support.",
    { gear: ["roller"], area: "stretch", help: ["front-delts", "upper-back"], props: [{ type: "roller", pos: [0, 0, 0] }] },
  );
}
function chestThrow(kind: "three" | "repeat" | "single" | "run"): Exercise {
  const repeat = kind === "repeat", run = kind === "run", low = kind === "three";
  const [id, en, fr, setup, depart] = {
    three: [
      "medball-three-point-pass",
      "Three-point medicine ball chest push",
      "Passe lestée départ trois appuis",
      "Crouch over the ball with one foot back.",
      "Accroupis-toi devant le ballon, un pied en arrière.",
    ],
    repeat: [
      "medball-rebound-pass",
      "Repeated medicine ball chest push",
      "Passes lestées enchaînées",
      "Stand square to a wall with knees soft.",
      "Face au mur, garde les genoux souples.",
    ],
    single: [
      "medball-reset-pass",
      "Single response medicine ball push",
      "Passe lestée avec arrêt",
      "Stand square with the ball against your chest.",
      "Debout de face, tiens le ballon contre la poitrine.",
    ],
    run: [
      "medball-running-pass",
      "Running medicine ball chest pass",
      "Passe lestée avec élan",
      "Take a running step with the ball at your chest.",
      "Fais un pas de course, ballon contre le buste.",
    ],
  }[kind];
  return movement(
    id,
    en,
    fr,
    (_, t) => {
      const d = Math.sin(Math.PI * (repeat ? 2 : 1) * t) ** 2, p = run ? d : 0;
      const rise = low ? Math.min(1, d * 1.7) : d, push = low ? Math.max(0, (d - .42) / .58) : d;
      const arms: Arm = {
        hand: [.125, .13 + .12 * push, .25 + .39 * push + (low ? .36 * (1 - rise) : 0)],
        in: "chest",
        palm: [-1, 0, 0],
        open: true,
        wrist: .8,
        elbow: [.8, -1, -.2],
      };
      return standing({
        bend: undefined,
        balance: false,
        pelvis: [0, low ? .49 + .36 * rise : .85 + .035 * d, low ? -.19 + .2 * rise : -.06 + .15 * p],
        lean: low ? 62 - 47 * rise : 6 + 9 * d,
        reach: 12 * push,
        legs: low || run
          ? {
            l: foot(.135, 6, low ? .19 : -.1 + .4 * p, { tip: 0, foot: [.135, .12 * Math.sin(Math.PI * p), low ? .19 : -.1 + .4 * p] }),
            r: foot(.135, 8, -.29, { tip: 24 + 30 * d }),
          }
          : foot(.18, 8, -.01),
        arms,
      });
    },
    setup + "|Drive through your legs and throw straight ahead." +
      (repeat ? "|Cushion each rebound and push again immediately." : "|Reset your stance before the next throw."),
    depart + "|Pousse sur les jambes et lance droit devant." +
      (repeat ? "|Amortis le rebond et relance aussitôt." : "|Replace tes pieds avant le lancer suivant."),
    { gear: ["medball"], tempo: "cycle", seconds: repeat ? 2.3 : 3, props: [{ type: "medball" }], view: { az: 67, el: 8 } },
  );
}
const extended = press(
  "kettlebell-extended-floor-press",
  "Extended-range kettlebell floor press",
  "Développé au sol avec rotation et kettlebell",
  { on: floor, mode: "single", grip: "neutral" },
);
list.push(
  movement(
    "dumbbell-ball-bridge-pullover",
    "Swiss ball pullover with hip extension",
    "Pull-over sur ballon avec extension des hanches",
    (d) => {
      const p = mix(raised.pose(over(155, .62, .038)), ball.pose(over(92, .594, .038)), d);
      p.pelvis![1] += .055 * (1 - d);
      p.legs = foot(.19, 10, .64);
      return p;
    },
    "Rest your shoulders on the ball with hips low and weight overhead.|Raise your hips as you pull the weight over your chest.|Lower together with your ribs tucked.",
    "Épaules sur le ballon, bassin bas et charge derrière la tête.|Monte les hanches en ramenant la charge au-dessus du buste.|Redescends sans creuser le dos.",
    { gear: ["ball", "dumbbell"], up: true, main: ["chest", "glutes"], help: ["lats", "abs"], props: ballPullover(false).props },
  ),
  {
    ...extended,
    pose: (d, t) => ({
      ...extended.pose!(d, t),
      arms: { l: (extended.pose!(d, t).arms as { l: Arm }).l, r: belly },
      twist: -6 * (1 - d),
      pelvis: [0, .112 + .019 * (1 - d), .25],
      reach: { l: 13 - 17 * d, r: -4 },
    }),
    steps: {
      en: [
        "Lie on your back with one bell above your shoulder.",
        "Lower until your upper arm rests on the floor.",
        "Press up and roll slightly onto the opposite shoulder to reach higher.",
      ],
      fr: [
        "Allonge-toi, kettlebell au-dessus de l’épaule.",
        "Descends jusqu’à poser le haut du bras au sol.",
        "Pousse et roule un peu sur l’épaule opposée pour gagner en amplitude.",
      ],
    },
  },
  movement(
    "kettlebell-plyo-push-up",
    "Plyometric kettlebell push-up",
    "Pompes explosives sur kettlebells",
    (_, t) => {
      const x = Math.abs(t - .5), f = Math.max(0, 1 - (x / .105) ** 2), d = x < .105 ? 0 : Math.sin(Math.PI * (x - .105) / .395) ** 2;
      return pushPose(.93 * d, { z: .55, h: .244 + .074 * f }, {
        arms: { hand: [.29, .244 + .075 * f, .55], bar: "z", palm: [-1, 0, 0], elbow: [.6, -.5, -1] },
      });
    },
    "Brace over two flat-bottomed bells.|Lower between them then spring up with the handles in hand.|Land evenly and bend the elbows to absorb the impact.",
    "Prends appui sur deux kettlebells à fond plat.|Descends entre elles puis bondis sans lâcher les poignées.|Amortis des deux côtés en pliant les bras.",
    { gear: ["kettlebell", "bodyweight"], tempo: "cycle", seconds: 2, props: [{ type: "kettlebell" }] },
  ),
  chestThrow("three"),
  chestThrow("repeat"),
  chestThrow("single"),
  chestThrow("run"),
  rollerReach(true),
  rollerReach(false),
);

function weightedSupport(dip: boolean): Exercise {
  const base = dip ? list.find((e) => e.id === "straight-bar-chest-dip")! : depthPush(false);
  // A close-fitting vest keeps the load against the trunk during flight.
  const vest: Prop[] = [{ type: "pad", on: "chest", size: [.295, .305, .068], pos: [0, 1.285, -.145] }];
  for (const s of [-1, 1]) {
    vest.push({ type: "pad", on: "chest", size: [.054, .058, .282], pos: [s * .115, 1.475, -.014] }, {
      type: "pad",
      on: "chest",
      size: [.056, .32, .046],
      pos: [s * .115, 1.31, .102],
    }, { type: "pad", on: "chest", size: [.043, .08, .23], pos: [s * .146, 1.17, -.017] });
  }
  return {
    ...base,
    id: dip ? "weighted-straight-bar-dip" : "weighted-drop-push-up",
    en: dip ? "Weighted straight bar dip" : "Weighted drop push-up",
    fr: dip ? "Dips lestés sur barre droite" : "Pompes en contrebas avec gilet lesté",
    gear: [...base.gear, "plate"],
    props: [...base.props!, ...vest],
    steps: {
      en: ["Fasten a weighted vest snugly.", ...base.steps.en.slice(0, 3)],
      fr: ["Ajuste bien ton gilet lesté.", ...base.steps.fr.slice(0, 3)],
    },
  };
}

const pikeBall = extra.find((e) => e.id === "ball-pike")!;
list.push(
  weightedSupport(false),
  weightedSupport(true),
  movement(
    "ball-pike-push-up",
    "Swiss ball pike push-up",
    "Pompes et fermeture carpée sur ballon",
    (_, t) => {
      t = (t + .25) % 1;
      const x = Math.sin(2 * Math.PI * t) ** 2;
      if (t >= .5) return pikeBall.pose!(x, t);
      const p = mix(pikeBall.pose!(0, 0), {
        pelvis: [0, .35, -.105],
        lean: 101,
        spine: [1, 0],
        neck: [-6, -6],
        legs: { hip: [1, 3, 0], knee: 3, ankle: 40 },
        arms: flat(.2, .42),
      }, x);
      p.arms = flat(.2, .42, 0, aboveHand(.2, .42, 0, p.pelvis!, p.lean!));
      return p;
    },
    "Set your ankles on a ball and plant both hands.|Do a push-up, then lift your hips to roll the ball in.|Roll back to a plank with straight legs.",
    "Pose les chevilles sur le ballon, mains au sol.|Fais une pompe puis lève les hanches pour rapprocher le ballon.|Reviens en planche, jambes tendues.",
    { gear: ["ball", "bodyweight"], tempo: "cycle", seconds: 6, props: pikeBall.props, view: pikeBall.view },
  ),
  movement(
    "machine-arm-bike",
    "Upper body ergometer",
    "Vélo à bras",
    (_, t) => {
      const hand = (s: number): Arm => ({
        hand: [.195, 1.05 + s * .136 * Math.cos(t * 2 * Math.PI), .454 + s * .136 * Math.sin(t * 2 * Math.PI)],
        bar: "x",
        palm: [0, -1, 0],
        elbow: [.45, -1, -.4],
      });
      return seated(.43, { legs: foot(.21, 10, .39), arms: { l: hand(1), r: hand(-1) } });
    },
    "Sit with the axle level with your shoulders.|Push one handle as you pull the other.|Keep turning smoothly without rocking your trunk.",
    "Assieds-toi avec l’axe à hauteur des épaules.|Pousse une poignée en tirant l’autre.|Tourne régulièrement sans balancer le buste.",
    {
      area: "cardio",
      gear: ["machine"],
      also: ["arm bike", "hand cycle"],
      tempo: "cycle",
      seconds: 1.55,
      help: ["front-delts", "triceps", "biceps", "upper-back"],
      props: [
        { type: "rod", from: [0, .04, -.22], to: [0, .04, .76], r: .04 },
        { type: "rod", from: [0, .04, 0], to: [0, .39, 0], r: .04 },
        { type: "pad", pos: [0, .39, 0], size: [.39, .08, .32] },
        { type: "rod", from: [0, .04, .72], to: [0, 1.05, .454], r: .041 },
        { type: "rod", from: [-.133, 1.05, .454], to: [.133, 1.05, .454], r: .055 },
        { type: "lever", pivot: [.133, 1.05, .454], to: "hands", r: .016 },
      ],
    },
  ),
);
