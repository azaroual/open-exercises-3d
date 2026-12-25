import type { Exercise, Leg, V3 } from "../types.ts";
import { flat, plank } from "../postures.ts";
import { rhythm, tau, step, rod, gait, run, walk, knees, kicks, machine, bike, pedals, sequence, jumpPose, ready, plyo, top, box, crouch, board, rise, sprint, guard, splitJump, lateral, dip, launch } from "./cardio-kit.ts";

export const cardio:Exercise[]=[
  gait("running","Running, outdoor","Course à pied",.72,run,"Drive back under your hips.","Pousse le sol vers l’arrière."),
  {...gait("treadmill-running","Running, treadmill","Course sur tapis",.76,run,"Stay centered on the belt.","Reste au milieu du tapis.",true),also:["Jogging, treadmill"]},
  gait("walking","Walking, outdoor","Marche",1.14,walk,"Roll through each foot.","Déroule chaque pied."),
  gait("treadmill-walk","Walking, treadmill","Marche sur tapis",1.18,walk,"Walk in the center of the belt.","Marche au centre du tapis.",true),
  gait("high-knees","High knees","Montées de genoux",.68,knees,"Lift alternate knees toward hip level.","Monte un genou après l’autre vers les hanches."),
  gait("butt-kicks","Butt kicks","Talons-fesses",.68,kicks,"Fold alternate heels toward the glutes.","Ramène chaque talon vers la fesse."),
  rhythm("jumping-jacks","Jumping jacks","Sauts avec écart",1.08,(d,t)=>{
    const lift=.105*Math.sin(t*tau)**2;
    return {pelvis:[0,.925+lift-.05*d,0],legs:step(-.045,lift,10,.095+.31*d),arms:{shoulder:[8+155*d,85,0],elbow:8,open:true}};
  },"Start with feet together.|Jump wide as your arms rise.|Spring back in, landing on soft knees.","Pieds joints au départ.|Saute en écartant les pieds et en levant les bras.|Referme en amortissant sur les genoux.",{view:{az:18},help:["calves","side-delts"]}),
  rhythm("mountain-climbers","Mountain climbers","Grimpeur",.86,d=>{
    const drive=(u:number):Leg=>({hip:[14+103*u,4,0] as V3,knee:6+134*Math.sqrt(u),ankle:28});
    return plank(17,{pelvis:[0,.48,.12],lean:80,arms:flat(.2,.66),legs:{l:drive(d),r:drive(1-d)}});
  },"Start in a high plank.|Run your knees toward the chest.|Switch feet without bouncing the hips.","En planche bras tendus.|Cours en ramenant les genoux vers la poitrine.|Alterne sans soulever le bassin.",{main:["abs","quads"],help:["front-delts","obliques"]}),
  bike(),bike(true),bike(false,true),pedals(),pedals(true),
  rhythm("rowing-machine","Rowing, stationary","Rameur",2.5,d=>{
    const legs=Math.min(1,d*1.35),arms=Math.max(0,(d-.68)/.32),z=.41-.547*legs;
    return {pelvis:[0,.43,z],lean:19-31*d,legs:step(.68,.104,0,.135),
      arms:{hand:[.21,.09,.629-.449*arms],in:"chest",bar:"x",elbow:[.5,-.4,-1]}};
  },"Sit tall with shins near vertical.|Push with your legs, open the hips, then pull to the ribs.|Send hands forward before bending the knees.",
  "Assieds-toi, tibias presque verticaux.|Pousse sur les jambes, ouvre les hanches puis tire aux côtes.|Avance les mains avant de plier les genoux.",
  {...machine,also:["Row ergometer"],main:["quads","upper-back"],help:["glutes","lats","biceps"],props:[
    rod([0,.23,-.52],[0,.23,1.48],.046),rod([0,.23,-.46],[0,.03,-.46]),rod([0,.04,1.45],[0,.69,1.45],.105),
    {type:"pad",size:[.38,.074,.26],pos:[0,.77,0],on:"pelvis"},{type:"pad",size:[.46,.092,.34],pos:[0,.055,.73]},
    rod("handL","handR",.016),rod("hands",[0,.57,1.45],.006)]}),
  plyo("tuck-jump","Knee tuck jump","Saut groupé",jumpPose(1.19,.72,20,66,.20,.14),"Bring the knees toward the chest.","Monte les genoux vers la poitrine."),
  {...plyo("star-jump","Star jump","Saut en étoile",{...jumpPose(1.15,.36,3,0),legs:step(0,.36,22,.53),arms:{shoulder:[134,90,0],elbow:7,open:true}},"Spread arms and legs in flight.","Écarte bras et jambes en l’air."),view:{az:20}},
  rhythm("jump-rope","Jump rope (shadow)","Corde à sauter simulée",.49,(d,t)=>({
    pelvis:[0,.925+.126*d,0],legs:step(0,.062*d,14+21*d,.08),arms:{hand:[.33,.93+.047*Math.sin(t*tau)+.126*d,.13+.047*Math.cos(t*tau)],bar:[1,.3,0],elbow:[.3,-.3,-1]}}),
    "Hold imaginary handles near the hips.|Circle the wrists and hop just enough to clear the rope.|Land softly on the balls of your feet.",
    "Imagine les poignées près des hanches.|Tourne les poignets et saute juste assez pour passer la corde.|Amortis sur l’avant du pied.",{also:["Rope jumping"],main:["calves"],help:["quads","forearms"]}),
  rhythm("box-jump","Front box jump","Saut sur caisson",3.3,(_,t)=>sequence(t,[
    [0,ready],[.14,dip],[.22,jumpPose(.95,0,19,94,0,-.12,38)],[.31,jumpPose(1.32,.56,22,104,.4,.06)],
    [.41,jumpPose(.99,.3,34,69,.68,.17)],[.56,top],[.66,{...top,pelvis:[0,1.1,.56],legs:{l:step(.68,.3),r:step(.24,.32)}}],
    [.8,{...top,pelvis:[0,.86,.37],lean:23,legs:{l:step(.68,.3),r:step(.08)}}],[.91,{...ready,legs:{l:step(.39,.36),r:step(.08)}}],[1,ready]]),
    "Face a stable low box.|Swing your arms and jump onto it with both feet.|Absorb the landing, stand tall and step down.",
    "Face à un caisson bas et stable.|Balance les bras et saute dessus à pieds joints.|Amortis, redresse-toi puis descends un pied à la fois.",{gear:["box"],props:[box],also:["Bench jump"]}),
  rhythm("burpee","Burpees","Burpees",3.2,(_,t)=>{
    const tall=rise(.94,0,2,[.25,.86,.07],-72),air={...rise(1.19,.17,0,[.23,2.25,.12],88),legs:step(0,.20,34,.16)};
    const hop={...crouch,legs:step(-.49,.08,52,.175)};
    return sequence(t,[[0,tall],[.11,rise(.68,0,50,[.27,.50,.44],-50)],[.19,crouch],[.26,hop],[.33,board],[.45,board],[.52,hop],[.59,crouch],[.655,rise(.68,0,50,[.27,.60,.50],-40)],[.73,rise(.86,0,8,[.26,1.30,.55],12)],[.81,air],[.92,rise(.81,0,16,[.26,1.02,.46],-20)],[1,tall]]);
  },"Squat and plant both hands.|Jump back to plank, then bring the feet forward.|Jump up and land with knees soft, keeping the trunk braced.",
  "Accroupis-toi, mains au sol.|Saute en planche puis ramène les pieds.|Saute vers le haut et amortis, ventre gainé.",{help:["abs","front-delts","calves"],view:{az:65,el:9,y:1.1,h:2.4}}),
  gait("sprints","Sprints","Sprint",.57,sprint,"Drive one knee high and punch the opposite arm forward.","Monte le genou et avance le bras opposé."),
  splitJump(),splitJump(true),lateral(),lateral(true),
  rhythm("shadow-boxing","Shadow boxing","Boxe dans le vide",1.55,(_,t)=>{
    const jab=Math.max(0,Math.sin(t*tau))**2,cross=Math.max(0,-Math.sin(t*tau))**2;
    return {pelvis:[0,.856,0],lean:8,twist:25*(cross-jab),legs:{l:step(.18),r:step(-.285,0,21+17*cross)},arms:{l:guard(jab,.35),r:guard(cross,.35)}};
  },"Take a staggered stance with fists up.|Throw a jab and a cross, rotating the torso.|Recover your guard after each punch. Keep elbows soft.",
    "Pieds décalés, poings en garde.|Enchaîne deux directs en tournant le buste.|Reviens en garde après chaque frappe, coudes souples.",{main:["front-delts","triceps"],help:["obliques","chest"]}),
  rhythm("plyo-push-up","Plyo push-up","Pompe explosive",1.68,(_,t)=>{
    const position=(angle:number,y=0)=>plank(angle,{arms:flat(.255,.64,y)});
    return sequence(t,[[0,position(17)],[.38,position(5)],[.55,position(17)],[.65,position(21,.11)],[.75,position(17)],[.85,position(12)],[1,position(17)]]);
  },"Brace in a high plank.|Lower the chest and push hard enough for hands to leave the floor.|Catch with bent elbows and reset.",
    "Gaine-toi en planche haute.|Descends puis pousse fort pour décoller les mains.|Amortis en pliant les coudes puis replace-toi.",{main:["chest","triceps"],help:["abs","front-delts"]}),
  rhythm("rocket-jump","Rocket jump","Saut vertical avec élan des bras",1.65,(_,t)=>sequence(t,[[0,ready],[.22,jumpPose(.54,0,45,-8,0,.24)],[.34,launch],[.5,jumpPose(1.25,.27,0,170,0,0,30)],[.66,launch],[.81,dip],[1,ready]]),
    "Stand with feet shoulder-width apart.|Sink into a deep squat and drive both arms up as you jump.|Land softly and reset.",
    "Pieds largeur d’épaules.|Fléchis profondément puis saute en lançant les bras en haut.|Amortis et replace-toi."),
];
