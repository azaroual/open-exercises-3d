import type { Exercise, Pose, Arm, Prop } from "../types.ts";
import { pressArm } from "./shoulders-kit.ts";
import { hang, seated, foot, supine, standing, mix, mirror, flat } from "../postures.ts";
import { chest } from "./chest.ts";
import { arms } from "./arms.ts";

const {curl,sittingCurl,preacher,spider,db} = arms;
type Name = [string,string,string];

function alternate(e:Exercise):Exercise {
 const a=e.a!, b=e.b!;
 const pair=(p:Pose):Pose=>({...p,arms:{l:p.arms as Arm,r:a.arms as Arm}});
 return {...e,a:pair(a),b:pair(b),tempo:"alt",steps:{
 fr:[...e.steps.fr.slice(0,2),"Reviens lentement, puis change de bras.",e.steps.fr[3]],
 en:[...e.steps.en.slice(0,2),"Return slowly, then switch arms.",e.steps.en[3]]}};
}

function single(e:Exercise):Exercise {
 const side=(p:Pose):Pose=>({...p,arms:{l:p.arms as Arm,r:hang()}});
 return {...e,pose:undefined,a:side(e.a!),b:side(e.b!),props:e.props?.map(p=>p.type==="dumbbells"?db(true):p)};
}

function pulleyPreacher(name:Name,grip:number,one=false):Exercise{
 const e=preacher(name,"dumbbell",grip,one);
 const attachment:Prop={type:"cable",grip:one&&grip!==90?"handle":"rope",from:[one?.2:0,.14,1.1],side:one?"l":undefined};
 return {...e,gear:["cable","bench"],props:[...e.props!.slice(0,-1),attachment]};
}

export const list: Exercise[] = [
 curl(["dumbbell-one-arm-hammer-curl","Curl marteau à un bras","Single dumbbell hammer curl"],"dumbbell",90,.2,"one"),
 curl(["dumbbell-one-arm-curl","Curl debout à un haltère","Standing single dumbbell curl"],"dumbbell",0,.2,"one"),
 curl(["dumbbell-one-arm-reverse-curl","Curl inversé à un haltère","Single dumbbell reverse curl"],"dumbbell",180,.2,"one"),
 curl(["band-alternating-curl","Curl alterné à l’élastique","Alternating band curl"],"band",0,.2,"alt"),
 curl(["cable-close-curl","Curl poulie prise serrée","Close-grip cable curl"],"cable",0,.12),
 curl(["cable-one-arm-reverse-curl","Curl inversé unilatéral à la poulie","One-arm reverse cable curl"],"cable",180,.2,"one"),
 curl(["ez-bar-wide-curl","Curl EZ prise large","Wide EZ curl"],"ez-bar",22,.29),
 curl(["ez-bar-reverse-curl","Curl inversé barre EZ","Reverse EZ curl"],"ez-bar",160),
 sittingCurl(["dumbbell-seated-alternating-hammer-curl","Curl marteau alterné assis","Seated alternating hammer curl"],false,"altHammer"),
 single(sittingCurl(["dumbbell-seated-one-arm-hammer-curl","Curl marteau assis unilatéral","Seated single hammer curl"],false,"hammer")),
 preacher(["barbell-reverse-preacher-curl","Curl inversé au pupitre barre droite","Straight-bar reverse preacher curl"],"barbell",180),
 preacher(["machine-reverse-preacher-curl","Curl guidé en pronation","Reverse machine preacher curl"],"machine",180),
 preacher(["dumbbell-reverse-preacher-curl","Curl pupitre inversé aux haltères","Reverse dumbbell preacher curl"],"dumbbell",180),
 preacher(["dumbbell-one-arm-reverse-preacher-curl","Curl pupitre inversé à un bras","Single-arm reverse preacher curl"],"dumbbell",180,true),
 preacher(["cable-reverse-preacher-curl","Curl pupitre inversé à la poulie","Reverse cable preacher curl"],"cable",180),
 alternate(preacher(["dumbbell-alternating-preacher-curl","Curl alterné au pupitre","Alternating preacher curl"],"dumbbell")),
 alternate(preacher(["dumbbell-alternating-hammer-preacher-curl","Curl marteau alterné au pupitre","Alternating hammer preacher curl"],"dumbbell",90)),
 pulleyPreacher(["cable-one-arm-preacher-curl","Curl pupitre à une poignée","Single-handle preacher curl"],0,true),
 pulleyPreacher(["cable-one-arm-reverse-preacher-curl","Curl pupitre inversé à une poignée","Single-handle reverse preacher curl"],180,true),
 pulleyPreacher(["cable-hammer-preacher-curl","Curl pupitre à la corde","Rope preacher curl"],90),
 spider(["dumbbell-reverse-spider-curl","Curl araignée en pronation","Reverse spider curl"],"dumbbell",false,180),
 spider(["dumbbell-hammer-spider-curl","Curl araignée prise marteau","Hammer spider curl"],"dumbbell",false,90),
 preacher(["ez-bar-close-preacher-curl","Curl EZ serré au pupitre","Narrow EZ preacher curl"],"ez-bar",22,false,false,.12),
 arms.focus(["dumbbell-reverse-concentration-curl","Curl concentré en pronation","Reverse concentration curl"],false,false,180),
 {...arms.focus(["ez-bar-concentration-curl","Curl concentré barre EZ","EZ concentration curl"],false,true,22),gear:["ez-bar","bench"],props:[arms.bar(true),arms.seat]},
 {...arms.focus(["cable-concentration-curl","Curl concentré à la poulie","Cable concentration curl"]),gear:["cable","bench"],props:[{type:"cable",grip:"handle",side:"l",from:[.05,.1,1.22]},arms.seat],view:{az:72}},
 {...arms.dragCurl(),id:"cable-drag-curl",fr:"Curl glissé à la poulie",en:"Cable drag curl",gear:["cable"],props:[{type:"cable",grip:"bar",from:[0,.12,.76]}],view:{az:62}},
 seatedCurl("band"),seatedCurl("cable"),seatedCurl("ez-bar"),
 proneCurl(0),proneCurl(90),proneCurl(180),
 zottmanSingle(false),zottmanSingle(true),
];

function seatedCurl(gear:"band"|"cable"|"ez-bar"):Exercise{
 const band=gear==="band",ez=gear==="ez-bar";
 const name:Name=band?["band-seated-curl","Curl assis à l’élastique","Seated band curl"]:ez?["ez-bar-seated-curl","Curl assis à la barre EZ","Seated EZ curl"]:["cable-seated-curl","Curl assis à la poulie","Seated cable curl"];
 const e=curl(name,gear,ez?22:0);
 const pose=(top:boolean)=>seated(.43,{arms:band?{shoulder:[22,78,14],elbow:top?120:14,grip:top?0:85}:{shoulder:[14,0,0],elbow:top?117:62,grip:ez?22:0,bar:"x",width:.2}});
 return {...e,a:pose(false),b:pose(true),gear:[gear,"bench"],props:[arms.seat,...e.props!],steps:{
 fr:[band?"Assieds-toi sur le banc, bande sous les pieds.":"Assieds-toi et tiens la barre au-dessus des cuisses.","Plie les coudes en gardant les bras près du buste.","Redescends sans relâcher la tension.","À éviter : basculer en arrière."],
 en:[band?"Sit on the bench with the band under your feet.":"Sit with the bar just above your thighs.","Curl with upper arms close to your sides.","Lower slowly and maintain tension.","Avoid: leaning back."]}};
}

function proneCurl(grip:number):Exercise{
 const label=grip===90?"hammer-":grip?"reverse-":"";
 const e=single(spider([`dumbbell-one-arm-${label}spider-curl`,"Curl araignée unilatéral"+(grip===90?" marteau":grip?" inversé":""),"Single-arm "+label+"spider curl"],"dumbbell",false,grip));
 const rest=(p:Pose):Pose=>({...p,arms:{l:(p.arms as {l:Arm}).l,r:{shoulder:[55,10,0],elbow:12,grip:90}}});
 return {...e,a:rest(e.a!),b:rest(e.b!)};
}

function zottmanSingle(stand:boolean):Exercise{
 const base=arms.find(e=>e.id===(stand?"dumbbell-standing-preacher-curl":"dumbbell-one-arm-preacher-curl"))!;
 const z=arms.zottman(true);
 return {...base,id:stand?"dumbbell-standing-zottman-preacher-curl":"dumbbell-one-arm-zottman-preacher-curl",fr:"Curl Zottman unilatéral au pupitre "+(stand?"debout":"assis"),en:(stand?"Standing":"Seated")+" single-arm Zottman preacher curl",
 pose:(d,t)=>({...base.a!,arms:{l:z.pose!(d,t).arms as Arm,r:hang()}}),
 steps:{fr:[base.steps.fr[0],...z.steps.fr.slice(1)],en:[base.steps.en[0],...z.steps.en.slice(1)]}};
}

function seatedExtension(reverse:boolean):Exercise{
 const e=arms.overhead(reverse?["dumbbell-seated-reverse-extension","Extension nuque assis en supination","Seated underhand dumbbell extension"]:["dumbbell-seated-one-arm-extension","Extension nuque assis à un bras","Seated one-arm overhead extension"],"dumbbell","one");
 const pose=(end:boolean)=>seated(.43,{arms:{l:{shoulder:[174,0,0],elbow:end?9:103,grip:reverse?0:90},r:hang()}});
 return {...e,a:pose(false),b:pose(true),props:[arms.seat,db(true)],gear:["dumbbell","bench"]};
}
function ropeIncline():Exercise{
 const e=arms.skull(["cable-rope-incline-extension","Extension inclinée à la corde","Incline rope extension"],"dumbbell",90,false,35);
 return {...e,gear:["cable","bench"],props:[e.props![0],{type:"cable",grip:"rope",from:[0,.16,-1.45]}]};
}
function doubleKick():Exercise{
 const e=arms.kick(["cable-double-kickback","Kickback à deux poulies","Dual cable kickback"],false,false,true);
 return {...e,props:[{type:"cable",from:[.35,.34,1.08],grip:"handle"}]};
}
list.push(
 arms.overhead(["ez-bar-overhead-extension","Extension nuque debout barre EZ","Standing EZ French press"],"ez-bar"),
 arms.overhead(["ez-bar-seated-extension","Extension nuque assis barre EZ","Seated EZ French press"],"ez-bar","sit"),
 arms.overhead(["barbell-seated-extension","Extension nuque assis barre droite","Seated overhead barbell extension"],"barbell","sit"),
 seatedExtension(false),seatedExtension(true),
 arms.skull(["dumbbell-one-arm-lying-extension","Extension couchée unilatérale prise neutre","Single neutral-grip lying extension"],"dumbbell",90,true),
 arms.skull(["barbell-reverse-skullcrusher","Barre au front en supination","Reverse-grip skullcrusher"],"barbell",0),
 arms.skull(["ez-bar-incline-extension","Barre au front EZ inclinée","Incline EZ skullcrusher"],"ez-bar",155,false,35),
 arms.skull(["dumbbell-incline-extension","Extension inclinée aux haltères","Incline dumbbell triceps extension"],"dumbbell",90,false,35),
 ropeIncline(),
 alternate(arms.kick(["dumbbell-alternating-kickback","Kickback alterné debout","Alternating kickback"])),
 alternate(arms.kick(["dumbbell-seated-alternating-kickback","Kickback alterné assis","Seated alternating kickback"],false,true)),
 doubleKick(),
 arms.press(["ez-bar-jm-press","Développé JM barre EZ","EZ JM press"],"ez-bar","jm"),
);

function bandWrist(reverse:boolean):Exercise{
 const e=arms.wrist(reverse?["band-reverse-wrist-curl","Extension des poignets à l’élastique","Band wrist extension"]:["band-wrist-curl","Flexion des poignets à l’élastique","Band wrist curl"],"band",reverse);
 return {...e,props:[arms.seat,{type:"band",from:"feet"}]};
}
function rotate():Exercise{
 const e=arms.wrist(["dumbbell-seated-rotation","Rotation de l’avant-bras assis","Seated dumbbell forearm rotation"],"dumbbell",false,false,true);
 const pose=(grip:number)=>seated(.43,{arms:{l:{shoulder:[12,70,0],elbow:86,grip},r:hang()}});
 return {...e,a:pose(15),b:pose(165),steps:{
 fr:["Assieds-toi, coude près du corps à angle droit, paume vers le haut.","Tourne lentement la paume vers le sol.","Reviens en supination sans accélérer.","À éviter : écarter le coude."],
 en:["Sit with your elbow bent at your side and palm up.","Rotate your palm toward the floor.","Turn it back up slowly.","Avoid: letting the elbow drift outward."]}};
}

list.push(
 arms.wrist(["dumbbell-one-arm-bench-wrist-curl","Flexion du poignet sur banc à un bras","Single wrist curl over bench"],"dumbbell",false,true,true),
 arms.wrist(["dumbbell-one-arm-bench-reverse-wrist-curl","Extension du poignet sur banc à un bras","Single reverse wrist curl over bench"],"dumbbell",true,true,true),
 arms.wrist(["cable-reverse-wrist-curl","Extension des poignets à la poulie","Cable reverse wrist curl"],"cable",true),
 bandWrist(false),bandWrist(true),rotate(),
 {...arms.behindWrist(),id:"cable-behind-back-wrist-curl",fr:"Flexion des poignets à la poulie derrière le dos",en:"Behind-the-back cable wrist curl",gear:["cable"],props:[{type:"cable",grip:"bar",from:[0,.12,-.74]}]},
);

function ballSeat(e:Exercise,leg=false):Exercise{
 const pose=(p:Pose):Pose=>({...p,legs:leg?{l:foot(.16,8,.4),r:{hip:[94,14,0],knee:42,ankle:5}}:p.legs});
 return {...e,pose:leg&&e.tempo==="alt"?(d,t)=>{const p=pose(mix(e.a!,e.b!,d));return t<.5?p:{...p,legs:mirror(p).legs}}:undefined,a:pose(e.a!),b:pose(e.b!),gear:e.gear.map(g=>g==="bench"?"ball":g),
 props:e.props!.map(p=>p.type==="bench"?{type:"ball",pos:[0,0,-.025],r:.215}:p),
 steps:{fr:[leg?"Assieds-toi sur le ballon et tends une jambe en gardant le bassin stable.":"Assieds-toi au centre du ballon, pieds bien ancrés.",...e.steps.fr.slice(1)],
 en:[leg?"Sit on the ball and extend one leg, keeping your pelvis level.":"Sit centered on the ball with both feet planted.",...e.steps.en.slice(1)]}};
}

function ballCurl(style:"both"|"one"|"alt",hammer=false,leg=false):Exercise{
 const id="dumbbell-ball-"+(leg?"leg-raised-":"")+(style==="alt"?"alternating-":style==="one"?"one-arm-":"")+(hammer?"hammer-":"")+"curl";
 const fr="Curl"+(hammer?" marteau":"")+(style==="alt"?" alterné":style==="one"?" unilatéral":"")+" sur ballon"+(leg?", jambe levée":"");
 const en=(leg?"Leg-raised ":"")+(style==="alt"?"Alternating ":style==="one"?"Single-arm ":"")+(hammer?"hammer ":"")+"curl on stability ball";
 const e=sittingCurl([id,fr,en],false,hammer?"hammer":"");
 const base={...e,pose:undefined};
 return ballSeat(style==="one"?single(base):style==="alt"?alternate(base):base,leg);
}
list.push(ballCurl("both"),ballCurl("one"),ballCurl("alt"),ballCurl("both",true),ballCurl("alt",true),
 ballCurl("both",false,true),ballCurl("one",false,true),ballCurl("alt",false,true),
 ballSeat(arms.focus(["dumbbell-ball-concentration-curl","Curl concentré sur ballon","Stability ball concentration curl"])),
 ballSeat(arms.kick(["dumbbell-ball-kickback","Kickback assis sur ballon","Stability ball kickback"],false,true)),
 ballSeat(arms.overhead(["ez-bar-ball-extension","Extension nuque barre EZ sur ballon","EZ extension on stability ball"],"ez-bar","sit")),
 ballSeat({...seatedExtension(false),id:"dumbbell-ball-one-arm-extension",fr:"Extension nuque à un bras sur ballon",en:"Single-arm extension on stability ball"}));

function neutralWrist(over:boolean,one:boolean):Exercise{
 const e=arms.wrist(["dumbbell-"+(one?"one-arm-":"")+(over?"bench":"seated")+"-neutral-wrist-curl",
 "Inclinaison radiale "+(over?"sur banc":"assise")+(one?" à un bras":""),(one?"Single-arm ":"")+(over?"Bench":"Seated")+" radial deviation"],"dumbbell",false,over,one);
 const pose=(p:Pose,a:number):Pose=>{
 const s=Math.sin(a),c=Math.cos(a);
 const h:Arm={hand:[.14,(over?.61:.646)+.078*s,(over?.605:.58)+.078*c],palm:[-1,0,0],bar:[0,c,-s],wrist:0,elbow:[0,-1,-1]};
 return {...p,arms:one?{l:h,r:hang()}:h};
 };
 return {...e,a:pose(e.a!,-.38),b:pose(e.b!,.27),steps:{fr:[e.steps.fr[0],"Pouces vers le haut, incline les mains vers toi sans tourner les avant-bras.",...e.steps.fr.slice(2)],en:[e.steps.en[0],"With thumbs up, tilt the hands toward you without rolling the forearms.",...e.steps.en.slice(2)]}};
}
function floorRotation(up:boolean):Exercise{
 const e=arms.find(e=>e.id==="dumbbell-lying-"+(up?"supination":"pronation"))!;
 const floor=(p:Pose)=>supine(0,{arms:p.arms});
 return {...e,id:e.id+"-floor",fr:e.fr+" au sol",en:e.en+" on floor",gear:["dumbbell"],a:floor(e.a!),b:floor(e.b!),props:[{type:"mat"},db()]};
}
list.push(neutralWrist(false,false),neutralWrist(false,true),neutralWrist(true,false),neutralWrist(true,true),floorRotation(false),floorRotation(true));

function highCurl(ball:boolean):Exercise{
 const e=curl(["cable-seated-high-curl","Curl assis poulie haute","Seated high cable curl"],"cable");
 const pose=(top:boolean)=>seated(.43,{arms:{shoulder:[113,0,0],elbow:top?86:10,grip:0,width:.19,bar:"x"}});
 const base:Exercise={...e,a:pose(false),b:pose(true),gear:["cable","bench"],props:[arms.seat,{type:"cable",grip:"bar",from:[0,1.98,1.05]}],
 steps:{fr:["Assieds-toi face à la poulie haute, bras levés.","Ramène la barre vers le front en gardant les coudes hauts.","Déplie les bras en contrôle.","À éviter : tirer avec le dos."],en:["Sit facing the high pulley with your arms raised.","Curl toward your forehead with elbows high.","Straighten the arms slowly.","Avoid: pulling with your back."]}};
 return ball?ballSeat({...base,id:"cable-ball-high-curl",fr:"Curl poulie haute sur ballon",en:"High cable curl on ball"}):base;
}
function upperBand():Exercise{
 const e=curl(["band-one-arm-high-curl","Curl haut unilatéral à l’élastique","Single-arm high band curl"],"band",0,.2,"one");
 const pose=(top:boolean)=>standing({arms:{l:{shoulder:[88,90,90],elbow:top?116:12,grip:0},r:hang()}});
 return {...e,a:pose(false),b:pose(true),props:[{type:"band",from:[1.36,1.78,0],side:"l"}],view:{az:25},steps:{
 fr:["Place-toi de côté, bras à hauteur d’épaule, bande fixée en hauteur.","Plie le coude pour approcher la main de la tempe.","Freine le retour.","À éviter : laisser tomber le coude."],
 en:["Stand sideways with your arm at shoulder height and the band anchored high.","Curl your hand toward your temple.","Resist the return.","Avoid: dropping the elbow."]}};
}
function lowExtension():Exercise{
 const e=arms.overhead(["cable-one-arm-underhand-extension","Extension nuque à la poulie en supination","Underhand overhead cable extension"],"cable","one");
 const pose=(end:boolean)=>standing({arms:{l:{shoulder:[174,0,0],elbow:end?9:103,grip:0},r:hang()}});
 return {...e,a:pose(false),b:pose(true)};
}
function floorRope():Exercise{
 const e=arms.skull(["cable-floor-rope-extension","Extension à la corde au sol","Floor rope triceps extension"],"dumbbell",90);
 return {...e,gear:["cable"],a:supine(0,{arms:e.a!.arms}),b:supine(0,{arms:e.b!.arms}),props:[{type:"mat"},{type:"cable",grip:"rope",from:[0,.13,-1.34]}],steps:{
 fr:["Allonge-toi au sol, tête vers la poulie basse.",...e.steps.fr.slice(1)],en:["Lie on the floor with your head toward the low pulley.",...e.steps.en.slice(1)]}};
}
function openCurl(incline:boolean):Exercise{
 const e=curl(incline?["cable-incline-curl","Curl incliné à deux poulies","Incline dual cable curl"]:["cable-wide-curl","Curl en ouverture à deux poulies","Wide dual cable curl"],"cable");
 const pose=(top:boolean):Pose=>{
 const h:Arm={shoulder:incline?[32,148,0]:[12,65,38],elbow:top?121:12,grip:0};
 return incline?seated(.43,{lean:-30,arms:h}):standing({arms:h});
 };
 const prop:Prop={type:"cable",from:incline?[.48,.1,-1.05]:[.7,.1,.76],grip:"handle"};
 return {...e,a:pose(false),b:pose(true),gear:incline?["cable","bench"]:["cable"],props:incline?[prop,{type:"bench",angle:60,pos:[0,0,-.08]}]:[prop],view:{az:incline?60:18},
 steps:{fr:[incline?"Assieds-toi dos aux poulies basses, dos calé contre le dossier.":"Face aux poulies, ouvre les avant-bras vers les côtés.",...e.steps.fr.slice(1)],en:[incline?"Sit facing away from the low pulleys with your back supported.":"Face the pulleys and angle the forearms outward.",...e.steps.en.slice(1)]}};
}
list.push(highCurl(false),highCurl(true),upperBand(),lowExtension(),floorRope(),openCurl(false),openCurl(true),
 {...arms.focus(["band-concentration-curl","Curl concentré à l’élastique","Band concentration curl"]),gear:["band","bench"],props:[arms.seat,{type:"band",from:[.05,.04,.62],side:"l"}]},
 {...preacher(["machine-hammer-preacher-curl","Curl marteau guidé au pupitre","Machine hammer preacher curl"],"dumbbell",90),gear:["machine"],props:arms.find(e=>e.id==="machine-preacher-curl")!.props},
);

function pressAt(name:Name,angle:number,mode:"single"|"reverse"|"smith"|"close"):Exercise{
 const single=mode==="single",reverse=mode==="reverse",smith=mode==="smith";
 const e=arms.press(name,single?"dumbbell":smith?"smith":"barbell",reverse?"reverse":"");
 const decline=angle<0;
 const pose=(top:boolean):Pose=>{
 const z=decline?-.195:angle?-.405:-.15;
 const neutral=single;
 const arm:Arm={hand:[single?top?.19:.32:.225,(decline?.565:angle?.795:.535)+(top?.56:single?.21:decline?.19:.16),z+(smith?0:top?-.04:.05)],bar:neutral?"z":"x",palm:neutral?[-1,0,0]:[0,reverse&&angle?-.3:.4,reverse?-1:1],elbow:[.42,-.8,-.25]};
 const p={arms:single?{l:arm,r:{shoulder:[15,80,0],elbow:9,grip:90} as Arm}:arm,reach:-8};
 return decline?supine(.48,{...p,lean:-100,pelvis:[0,.664,.25],legs:foot(.24,10,.63)}):angle?seated(.43,{...p,lean:angle-90,neck:[0,0],legs:foot(.21,12,.39)}):supine(.43,p);
 };
 const bench:Prop=decline?{type:"bench",angle,seat:0,height:.48,pos:[0,0,-.15]}:{type:"bench",angle,pos:[0,0,angle?-.075:-.17]};
 return {...e,a:pose(true),b:pose(false),props:[bench,...(single?[db(true)]:e.props!.slice(1))]};
}

function alternatingExtensions(cable:boolean):Exercise{
 if(cable){
 const e=arms.find(e=>e.id==="cable-triceps-pushdown")!;
 const pose=(end:boolean)=>standing({lean:10,arms:{shoulder:[13,15,0],elbow:end?9:108,grip:180}});
 return alternate({...e,id:"cable-alternating-pushdown",fr:"Extension alternée à deux poulies",en:"Alternating cable pushdown",a:pose(false),b:pose(true),props:[{type:"cable",from:[.33,2.1,.74],grip:"handle"}]});
 }
 const e=arms.skull(["dumbbell-alternating-lying-extension","Extension alternée couchée","Alternating lying extension"],"dumbbell",90);
 return alternate({...e,a:e.b,b:e.a,up:false,steps:{fr:[e.steps.fr[0],"Fléchis un coude pour descendre un haltère derrière la tête.",...e.steps.fr.slice(2)],en:[e.steps.en[0],"Bend one elbow to lower a dumbbell behind your head.",...e.steps.en.slice(2)]}});
}
const combo=arms.find(e=>e.id==="ez-bar-decline-press-extension")!;
list.push(
 pressAt(["barbell-incline-close-press","Développé incliné barre prise serrée","Close-grip incline press"],30,"close"),
 pressAt(["barbell-incline-underhand-press","Développé incliné en supination","Underhand incline press"],30,"reverse"),
 pressAt(["barbell-close-underhand-press","Développé serré en supination","Close underhand bench press"],0,"reverse"),
 pressAt(["smith-decline-close-press","Développé décliné serré guidé","Close-grip Smith decline press"],-10,"smith"),
 pressAt(["dumbbell-single-incline-neutral-press","Développé incliné à un bras prise neutre","Single neutral incline press"],30,"single"),
 pressAt(["dumbbell-single-decline-neutral-press","Développé décliné à un bras prise neutre","Single neutral decline press"],-10,"single"),
 {...combo,id:"barbell-decline-press-extension",fr:"Développé décliné et extension barre droite",en:"Decline straight-bar press to extension",gear:["barbell","bench"],props:[...combo.props!.slice(0,-1),arms.bar()]},
 alternatingExtensions(false),alternatingExtensions(true),
);

function floorDip():Exercise{
 const e=arms.find(e=>e.id==="bench-dips")!;
 const pose=(bottom:boolean):Pose=>({pelvis:[0,bottom?.12:.235,.1],lean:-50,legs:foot(.14,6,.63),arms:flat(.23,-.345,0,[.18,-.25,-1],0)});
 return {...e,id:"floor-dip",fr:"Dips au sol",en:"Floor dip",gear:["bodyweight"],a:pose(false),b:pose(true),props:[{type:"mat"}]};
}
function kneelingPress():Exercise{
 const e=arms.find(e=>e.id==="body-up")!;
 const pose=(top:boolean):Pose=>{
 const a=top?.48:.30;
 return {pelvis:[0,.06+.43*Math.sin(a),.43*Math.cos(a)-.36],lean:90-a*180/Math.PI,legs:{hip:[0,5,0],knee:90-a*180/Math.PI,ankle:62},arms:flat(.18,.84,0,[.1,-1,-.12],0)};
 };
 return {...e,id:"kneeling-body-up",fr:"Extension triceps au sol sur les genoux",en:"Kneeling body-up",a:pose(false),b:pose(true),steps:{
 fr:["En appui sur les genoux, place les mains devant les épaules.",...e.steps.fr.slice(1)],en:["Support yourself on the knees with hands ahead of the shoulders.",...e.steps.en.slice(1)]}};
}
function stork(kick:boolean):Exercise{
 const e=kick?arms.kick(["dumbbell-stork-kickback","Kickback en équilibre sur un pied","Single-leg kickback"],false):curl(["dumbbell-stork-curl","Curl sur une jambe","Single-leg dumbbell curl"],"dumbbell");
 const pose=(p:Pose):Pose=>({...p,pelvis:[.09,kick?.87:.916,0],bend:undefined,balance:true,legs:{l:foot(.095,4),r:{hip:kick?[2,8,0]:[72,6,0],knee:kick?15:80,ankle:15}}});
 return {...e,a:pose(e.a!),b:pose(e.b!),steps:{fr:["Tiens-toi sur une jambe, genou souple.",...e.steps.fr.slice(1)],en:["Balance on one foot with a soft knee.",...e.steps.en.slice(1)]}};
}
list.push(floorDip(),kneelingPress(),
 {id:"handstand",fr:"Équilibre sur les mains",en:"Handstand",area:"arms",gear:["bodyweight"],main:["triceps","front-delts"],help:["abs"],tempo:"hold",a:{lean:180,pelvis:[0,1.091,-.02],neck:[-8,-7],legs:{hip:[0,3,0],knee:0,ankle:30},arms:flat(.27,0,0,[.4,-.5,1])},view:{az:49},steps:{
 fr:["Pars en équilibre stable sur les mains, doigts écartés.","Repousse le sol et aligne bassin et épaules.","Respire sans relâcher le ventre.","À éviter : creuser les lombaires."],
 en:["Start in a stable handstand with fingers spread.","Push the floor away and stack hips over shoulders.","Breathe while keeping your core tight.","Avoid: arching your lower back."]}},
 {id:"ball-triceps-stretch",fr:"Étirement triceps assis sur ballon",en:"Seated ball triceps stretch",area:"stretch",gear:["ball"],main:["triceps"],tempo:"hold",a:seated(.43,{arms:{l:{shoulder:[170,3,0],elbow:132,grip:90,open:true},r:hang()}}),props:[{type:"ball",pos:[0,0,-.025],r:.215}],view:{az:116},steps:{
 fr:["Assieds-toi sur le ballon, pieds bien à plat.","Monte un coude et laisse la main descendre derrière la nuque.","Respire puis change de bras.","À éviter : cambrer le dos."],
 en:["Sit on the ball with both feet flat.","Raise one elbow and reach behind your neck.","Breathe gently and switch sides.","Avoid: arching your back."]}},
 stork(false),stork(true));

function compoundCurl(lunge:boolean):Exercise{
 const e=curl(lunge?["dumbbell-lunge-curl","Fente et curl aux haltères","Split lunge with curl"]:["dumbbell-squat-curl","Squat et curl aux haltères","Dumbbell squat curl"],"dumbbell");
 const pose=(d:number):Pose=>{
 const h:Arm={shoulder:[17,74,0],elbow:12+108*d,grip:90*(1-d)};
 return lunge?{pelvis:[0,.90-.30*d,0],lean:6,arms:h,legs:{l:foot(.12,4,.34),r:foot(.12,4,-.46,{tip:44})}}:standing({bend:6+90*d,lean:4+21*d,arms:h,legs:foot(.15,10)});
 };
 return {...e,pose,a:pose(0),b:pose(1),main:["biceps","quads"],help:["glutes","forearms"],steps:{
 fr:[lunge?"Décale les pieds en fente, talon arrière levé.":"Écarte les pieds à largeur de hanches.","Fléchis les jambes en montant les haltères vers les épaules.","Redresse-toi en dépliant les bras.","À éviter : prendre de l’élan."],en:[lunge?"Start in a split stance with the rear heel up.":"Stand with feet hip-width apart.","Bend the knees while curling toward your shoulders.","Stand up as you lower the weights.","Avoid: swinging the weights."]}};
}

/** Curl to the shoulder (d = 0…0.5), then overhead press (0.5…1), as hand targets in the chest frame. */
function curlPressArm(d:number,neutral:boolean,sit:boolean):Arm{
 if(d>.5)return pressArm(2*d-1,neutral?{neutral,sit}:{arnold:true,sit});
 const q=(neutral?8+142*2*d:10+125*2*d)*Math.PI/180,[x,y,z]=neutral?[.25,.014,-.04]:[.20-.05*2*d,.017,.017],c=Math.cos(q),n=Math.sin(q);
 return {hand:[x,y-(.352-.044*d)*c,z+.33*n],in:"chest",palm:neutral?[-1,0,0]:[0,n,c],bar:neutral?[0,-Math.sin(2*Math.PI*d),-Math.cos(2*Math.PI*d)]:[-1,0,0],elbow:[.35,-2*d,-1+(neutral?3:2.4)*d]};
}
function curlPress(sit:boolean):Exercise{
 const e=curl(sit?["dumbbell-seated-curl-press","Curl et développé assis","Seated curl to press"]:["dumbbell-alternating-hammer-press","Curl marteau et développé alterné","Alternating hammer curl to press"],"dumbbell",90);
 const pose=(d:number)=>{const h=curlPressArm(d,!sit,sit);return sit?seated(.43,{arms:h}):standing({arms:{l:h,r:curlPressArm(0,true,false)}});};
 return {...e,pose:(_,t)=>pose(.5-.5*Math.cos(2*Math.PI*t*(sit?1:2))),a:pose(0),b:pose(1),tempo:sit?"slow":"alt",seconds:sit?6:11,gear:sit?["dumbbell","bench"]:["dumbbell"],props:sit?[db(),arms.seat]:[db()],main:["biceps","front-delts"],help:["triceps"],steps:{
 fr:[sit?"Assieds-toi, un haltère de chaque côté.":"Debout, paumes face à face, travaille un bras après l’autre.","Monte aux épaules puis pousse au-dessus de la tête.","Redescends en deux temps.","À éviter : cambrer le dos."],
 en:[sit?"Sit with a dumbbell at each side.":"Stand with palms facing in and work one arm at a time.","Curl to shoulder height, then press overhead.","Lower in two stages.","Avoid: arching your back."]}};
}

function squatCable():Exercise{
 const e=curl(["cable-squat-curl","Curl à la poulie en squat","Squatting cable curl"],"cable");
 const pose=(top:boolean)=>standing({bend:104,lean:29,arms:{shoulder:[68,0,0],elbow:top?107:18,grip:0,width:.18,bar:"x"},legs:foot(.18,15)});
 return {...e,a:pose(false),b:pose(true),props:[{type:"cable",grip:"bar",from:[0,.1,1.22]}],steps:{fr:["Reste en squat face à la poulie, bras devant toi.",...e.steps.fr.slice(1)],en:["Hold a squat facing the pulley with arms out in front.",...e.steps.en.slice(1)]}};
}
const drag=arms.dragCurl();
list.push(compoundCurl(false),compoundCurl(true),curlPress(false),curlPress(true),squatCable(),
 {...drag,id:"smith-drag-curl",fr:"Curl glissé guidé",en:"Smith drag curl",gear:["smith"],props:[arms.bar(),{type:"smith"}]});

function variant(e:Exercise,[id,fr,en]:Name,change:Partial<Exercise>={}):Exercise{
 return {...e,id,fr,en,also:undefined,...change};
}
function source(id:string){return [...arms,...list].find(e=>e.id===id)!}
function setup(e:Exercise,fr:string,en:string){
 return {fr:[fr,...e.steps.fr.slice(1)],en:[en,...e.steps.en.slice(1)]};
}
// The front plate wraps around the ribs to two elbow stops. Keep the trunk
// stationary so the cloth segments stay in contact with the shoulder line.
function blaster(e:Exercise,name:Name):Exercise{
 const cable=e.gear.includes("cable"),v=e.id==="cable-v-pushdown";
 const pad=(x:number,z:number,w:number,depth:number):Prop=>({
  type:"pad",on:"chest",pos:[x,1.165,z],size:[w,.083,depth]
 });
 const strap=(from:[number,number,number],to:[number,number,number]):Prop=>({
  type:"rod",cloth:true,r:.011,from,to
 });
 const support:Prop[]=[pad(0,.109,.26,.014),strap([-.077,1.486,-.089],[.077,1.486,-.089])];
 for(const sign of [-1,1]){
  support.push(pad(sign*.137,.071,.026,.092),pad(sign*.195,.018,.112,.025),
   strap([sign*.112,1.166,.102],[sign*.094,1.397,.124]),
   strap([sign*.094,1.397,.124],[sign*.085,1.48,.045]),
   strap([sign*.085,1.48,.045],[sign*.077,1.486,-.089]));
 }
 const pose=(p:Pose):Pose=>{
  const fix=(a:Arm):Arm=>{
   if(!("shoulder" in a))return a;
   // Direct joint angles keep the upper arm fixed throughout the arc.
   if(v){
    // Solve the inward rotation for a fixed V handle spacing (21 cm).
    const elbow=Math.max(22,a.elbow),rad=Math.PI/180;
    const reach=.33*Math.sin(elbow*rad)-.021*Math.cos(elbow*rad);
    const rotation=Math.atan2(.023,reach)-Math.asin(.077/Math.hypot(reach,.023));
    return {shoulder:[18,0,rotation/rad],elbow,grip:132};
   }
   return {shoulder:[18,0,0],elbow:a.elbow,grip:a.grip};
  };
  return standing({lean:0,balance:false,pelvis:[0,.925,0],arms:"l" in p.arms?
   {l:fix(p.arms.l as Arm),r:fix(p.arms.r as Arm)}:fix(p.arms as Arm)});
 };
 return variant(e,name,{a:pose(e.a!),b:pose(e.b!),pose:v?d=>pose(mix(e.a!,e.b!,d)):undefined,props:[...e.props!,...support],
  steps:setup(e,cable?"Face à la poulie haute, cale les coudes sur les appuis de la plaque.":"Règle la sangle pour caler les coudes sur la plaque, buste droit.",
   cable?"Face the high pulley and brace both elbows against the supports.":"Stand tall and adjust the strap so both elbows rest against the plate.")});
}
const high=highCurl(false),lying=source("cable-lying-curl");
const narrow=(p:Pose):Pose=>({...p,arms:{...p.arms as Arm,width:.128} as Arm});
// One straight bar pivots around the lower hand. Its projected width
// shortens as the other hand curls upwards, keeping grip spacing constant.
function tilted(d:number):Pose{
 const rise=.30*d,advance=.14*Math.sin(d*Math.PI*.72);
 const span=Math.sqrt(.54**2-rise**2-advance**2);
 const arm=(s:number):Arm=>({hand:[span/2,.918+(s>0?rise:0),.215+(s>0?advance:0)],
  bar:[span,s*rise,s*advance],palm:[0,.35+d,1-d],elbow:[.32,-1,-1]});
 return standing({side:-2*d,arms:{l:arm(1),r:arm(-1)}});
}
const pulldown=(end:boolean)=>standing({lean:-4,arms:{shoulder:[end?87:128,0,0],elbow:end?109:9,grip:0}});
list.push(
 blaster(source("ez-bar-curl"),["ez-bar-blaster-curl","Curl EZ avec appui des coudes","EZ arm blaster curl"]),
 variant(source("barbell-curl"),["barbell-alternating-curl","Curl alterné à la barre droite","Alternating barbell curl"],{
  tempo:"alt",pose:tilted,a:tilted(0),b:tilted(1),load:8,props:[{type:"barbell",length:1.35,plates:"none"}],
  steps:{fr:["Tiens une barre légère en supination, mains un peu plus larges que les épaules.","Plie un coude pour lever un bout de la barre, main opposée basse.","Ramène la barre à l’horizontale puis change de côté.","À éviter : faire glisser les mains."],
   en:["Take a light bar with an underhand grip just outside shoulder width.","Curl one end while keeping the opposite hand low.","Level the bar and switch sides.","Avoid: sliding your hands along the bar."]}}),
 {...arms.focus(["barbell-standing-concentration-curl","Curl concentré debout à la barre","Standing barbell concentration curl"],true,true),gear:["barbell"]},
 variant(high,["cable-pulldown-curl","Curl avec tirage vertical à la poulie haute","High pulley pulldown curl"],{
  a:pulldown(false),b:pulldown(true),gear:["cable"],props:[{type:"cable",grip:"bar",from:[0,2.38,1]}],
  steps:{fr:["Debout face à la poulie haute, saisis la barre en supination.","Abaisse les coudes à hauteur des épaules en ramenant la barre vers le front.","Déplie les bras vers le point haut en contrôle.","À éviter : basculer le buste."],
   en:["Stand facing the high pulley with an underhand grip.","Draw your elbows down to shoulder height as you curl the bar toward your forehead.","Extend your arms toward the high pulley slowly.","Avoid: rocking backward."]}}),
 pulleyPreacher(["cable-one-arm-rope-preacher-curl","Curl pupitre unilatéral à la corde","Single-arm rope preacher curl"],90,true),
 variant(lying,["cable-lying-close-curl","Curl couché serré poulie basse","Narrow low cable lying curl"],{a:narrow(lying.a!),b:narrow(lying.b!)}));


import {step} from "./leg-kit.ts";
const stepCurl=step("dumbbell-step-curl","Montée avec genou levé et curl","Step-up with knee drive and curl","dumbbell",true);
const ropePull=(end:boolean)=>standing({arms:{shoulder:[end?48:125,0,0],elbow:end?109:12,grip:90}});
const bowling=(d:number):Pose=>({pelvis:[0,.88-.28*d,0],legs:{l:foot(.12,4,.32),r:foot(.12,4,-.46,{tip:44})},lean:7+22*d,arms:{r:{shoulder:[39*(1-d)+12,160-120*d,0],elbow:14+96*d,grip:90-85*d},l:hang()}});
list.push(
 variant(high,["cable-standing-rope-curl","Tirage debout à la corde avec curl","Standing rope pulldown curl"],{gear:["cable"],a:ropePull(false),b:ropePull(true),props:[{type:"cable",grip:"rope",from:[0,2.38,1.2]}],steps:{
 fr:["Debout face à la corde, tends les bras vers le haut.","Ramène les coudes vers les côtes et les poings vers le visage.","Déplie les bras lentement.","À éviter : basculer en arrière."],
 en:["Stand facing the rope with arms raised.","Draw elbows down toward the ribs as you curl toward the face.","Reach up slowly.","Avoid: leaning back."]}}),
 variant(compoundCurl(true),["dumbbell-bowling-curl","Fente avec curl en balancier","Bowling lunge curl"],{view:{az:-52},pose:bowling,a:bowling(0),b:bowling(1),props:[{type:"dumbbells",side:"r"}],steps:{
 fr:["Pied gauche devant, haltère derrière la hanche droite.","Avance le bras et plie le coude en descendant en fente.","Reviens en contrôle et change de côté.","À éviter : tourner le bassin."],
 en:["Left foot forward, weight behind the right hip.","Sweep forward and curl as you sink into a lunge.","Return slowly and switch sides.","Avoid: rotating the hips."]}}),
 {...stepCurl,main:["quads","biceps"],help:["glutes"],pose:(d,t)=>({...stepCurl.pose!(d,t),arms:{shoulder:[17,74,0],elbow:12+108*d,grip:90*(1-d)}}),steps:{
 fr:["Pose un pied sur la marche, haltères aux côtés.","Monte en levant le genou libre et en pliant les coudes.","Redescends en dépliant les bras.","À éviter : bondir du sol."],
 en:["Place one foot on the step with weights at your sides.","Drive up, raise the free knee and curl both weights.","Step down and straighten your elbows.","Avoid: springing off the floor."]}},
 blaster(curl(["alt","",""],"dumbbell",0,.2,"alt"),["dumbbell-alternating-blaster-curl","Curl alterné avec appui des coudes","Alternating arm blaster curl"]));

import {kneeling} from "../postures.ts";
function curlPair(name:Name,pose:(top:boolean)=>Pose,props:Prop[],gear:Exercise["gear"],fr:string,en:string):Exercise{
 const e=curl(name,"dumbbell");
 return {...e,a:pose(false),b:pose(true),gear,props,steps:setup(e,fr,en)};
}
function ballSupport(knees:boolean):Exercise{
 const pose=(top:boolean)=>knees?kneeling({legs:{hip:[31,5,0],knee:90,ankle:62},lean:31,arms:{shoulder:[65,0,0],elbow:top?110:14,grip:0}}):seated(.43,{legs:foot(.45,25,.22),lean:33,arms:{shoulder:[65,0,0],elbow:top?110:14,grip:0}});
 return curlPair(knees?["dumbbell-ball-kneeling-curl","Curl à genoux sur ballon","Kneeling stability ball curl"]:["dumbbell-ball-preacher-curl","Curl pupitre sur ballon","Ball preacher curl"],pose,
 [db(),{type:"ball",pos:[0,0,knees?.34:.44],r:knees?.274:.28},...knees?[]:[arms.seat]],knees?["ball","dumbbell"]:["ball","bench","dumbbell"],
 (knees?"À genoux":"Assis")+", cale les bras sur le ballon.",(knees?"Kneel":"Sit")+" and brace your arms on the ball.");
}
list.push(
 curlPair(["dumbbell-dome-v-curl","Curl en V sur demi-ballon","Dome V-sit curl"],top=>seated(.22,{lean:-30,legs:{hip:[96,5,0],knee:32},arms:{shoulder:[28,145,0],elbow:top?119:14,grip:0}}),[db(),{type:"dome",pos:[0,0,0]}],["ball","dumbbell"],"En équilibre sur le dôme, lève les pieds et incline le buste en arrière.","Balance on the dome with feet raised and torso reclined."),
 curlPair(["dumbbell-high-curl","Curl haltères coudes hauts","Dumbbell high curl"],top=>standing({arms:{shoulder:[88,90,90],elbow:top?115:15,grip:0}}),[db()],["dumbbell"],"Ouvre les bras à hauteur des épaules.","Hold your upper arms out at shoulder height."),
 curlPair(["dumbbell-lying-wide-curl","Curl couché bras ouverts","Wide lying curl"],top=>supine(.43,{arms:{shoulder:[51,119,30],elbow:top?116:16,grip:0}}),[db(),{type:"bench"}],["dumbbell","bench"],"Allonge-toi sur le banc, bras ouverts et paumes vers le haut.","Lie on the bench with your arms spread and palms up."),
 curlPair(["dumbbell-waiter-curl","Curl du serveur","Waiter curl"],top=>standing({arms:{shoulder:[19,0,0],elbow:top?91:48,grip:0,width:.073,bar:"x",open:true}}),[{type:"dumbbell",hold:"goblet"}],["dumbbell"],"Soutiens le disque supérieur de l’haltère sur tes paumes.","Cradle the top of one dumbbell on your palms."),
 ballSupport(true));

function hangClean(double:boolean):Exercise{
 const pose=(top:boolean):Pose=>standing({bend:top?7:34,lean:top?1:33,legs:foot(.28,18),arms:{
 l:top?{shoulder:[20,20,0],elbow:132,grip:76}:{shoulder:[33,-18,0],elbow:9,grip:128},
 r:double?{shoulder:[top?9:33,top?75:-18,0],elbow:9,grip:128}:hang(90,{open:true})}});
 return {id:double?"kettlebell-double-alternating-clean":"kettlebell-alternating-clean",fr:double?"Épaulé alterné à deux kettlebells":"Épaulé alterné avec changement de main",en:double?"Double alternating hang clean":"Hand-switch hang clean",area:"full-body",gear:["kettlebell"],main:["glutes","hamstrings"],help:["biceps","traps"],tempo:"alt",a:pose(false),b:pose(true),props:[{type:"kettlebell",hold:"rack",side:double?undefined:"pass"}],steps:{
 fr:[double?"Tiens une charge dans chaque main entre les jambes.":"Tiens une kettlebell entre les jambes.","Pousse dans les jambes et guide la charge vers une épaule.","Redescends puis change de main.","À éviter : cogner le poignet."],
 en:[double?"Hold both bells between your thighs.":"Hold one bell between your thighs.","Drive through the hips and guide one bell to the shoulder.","Lower and change hands.","Avoid: hitting the wrist."]}};
}
function fingers(dumb:boolean):Exercise{
 const e=source(dumb?"dumbbell-seated-wrist-curl":"barbell-seated-wrist-curl");
 const a=e.a!,b=e.b!;
 return variant(e,dumb?["dumbbell-finger-curl","Flexion des doigts aux haltères","Dumbbell finger curl"]:["barbell-finger-curl","Flexion des doigts à la barre","Barbell finger curl"],{a:{...a,arms:{...a.arms as Arm,open:true}},b:{...b,arms:{...mix(a,b,.36).arms as Arm,open:false}},steps:{
 fr:[e.steps.fr[0],"Referme les doigts pour ramener la charge au creux de la main.","Déroule doucement les doigts sans lâcher la prise.","À éviter : utiliser une charge lourde."],
 en:[e.steps.en[0],"Close your fingers to roll the load into the palms.","Unroll slowly while keeping hold of the weight.","Avoid: heavy loads."]}});
}
const circle=(t:number)=>{const a=t*2*Math.PI,c=Math.cos(a),s=Math.sin(a);return standing({arms:{hand:[.24+.03*s,1.31+.03*c,.535],palm:[0,-1,.45*c],bar:[1,0,-.45*s],open:true,elbow:[.4,-1,0]}})};
const stretch=(pull:boolean)=>standing({arms:{l:{hand:[.025,1.28,.36],palm:[0,-.4,1],bar:"x",open:true,elbow:[1,-1,0]},r:{hand:[-.02,1.24,pull?.38:.394],palm:[0,0,-1],elbow:[1,-1,0],open:true}}});
list.push(ballSupport(false),hangClean(true),
 curlPair(["medball-seated-ball-curl","Curl au ballon lesté sur Swiss ball","Medicine ball curl on stability ball"],top=>seated(.43,{arms:{shoulder:[16,0,0],elbow:top?106:42,grip:90,width:.13,open:true}}),[{type:"ball",pos:[0,0,0],r:.215},{type:"medball"}],["medball","ball"],"Assieds-toi sur le ballon, ballon lesté entre les mains.","Sit on the stability ball holding a medicine ball."),
 curlPair(["barbell-hammer-curl","Curl marteau à la barre multi-prises","Neutral multi-grip bar curl"],top=>standing({arms:{shoulder:[15,0,0],elbow:top?111:15,grip:90}}),[arms.bar(),...["handL","handR"].map((h):Prop=>({type:"rod",from:h,to:"hands"}))],["barbell"],"Prends les poignées parallèles, pouces vers le haut.","Take the parallel handles with thumbs up."),
 curlPair(["plate-curl","Curl au disque","Plate curl"],top=>standing({arms:{shoulder:[17,0,0],elbow:top?105:21,grip:90}}),[{type:"plate"}],["plate"],"Saisis le disque de chaque côté.","Grasp the plate on both sides."),
 fingers(false),
 {id:"wrist-side-stretch",fr:"Étirement latéral du poignet",en:"Side wrist stretch",area:"stretch",main:["forearms"],gear:["bodyweight"],a:stretch(false),b:stretch(true),steps:{
 fr:["Tends le bras devant toi.","Tire doucement la main vers toi avec l’autre main.","Relâche et change de côté.","À éviter : forcer le poignet."],en:["Extend one arm in front.","Gently draw the hand toward you with your other hand.","Release and switch sides.","Avoid: forcing the wrist."]}},
 {id:"wrist-circles",fr:"Cercles de poignets",en:"Wrist circles",area:"warmup-upper",main:["forearms"],gear:["bodyweight"],tempo:"cycle",pose:(_,t)=>circle(t),steps:{
 fr:["Tends les bras devant toi.","Décris de petits cercles avec les mains.","Inverse le sens des cercles.","À éviter : bouger les coudes."],en:["Reach forward with both arms.","Trace small circles with the hands.","Reverse direction.","Avoid: moving the elbows."]}});

function guided(e:Exercise,name:Name):Exercise{
 // Keep the bar near the vertical guide plane.
 const rail=(p:Pose,top:boolean):Pose=>{
  const a=p.arms as Arm;
  if("hand" in a){
   const z=a.in==="chest"?(top?-.223:-.207):.604;
   return {...p,arms:{...a,hand:[a.hand[0],a.hand[1],z]}};
  }
  return {...p,arms:{hand:[.185,top?1.403:1.04,-.69],bar:"x",palm:[0,.8,1],elbow:[.15,1,1]}};
 };
 return variant(e,name,{a:rail(e.a!,false),b:rail(e.b!,true),gear:["smith",...e.gear.filter(g=>g==="bench")],props:[...e.props!.filter(p=>p.type!=="barbell"),{type:"barbell",length:1.9,plates:"small"},{type:"smith"}]});
}
function gripWork(machine:boolean):Exercise{
 const pose=(closed:boolean)=>machine?seated(.43,{arms:{hand:[.265,closed?.79:.74,.32],elbow:[.4,-1,-1],palm:[0,-1,0],bar:"x",open:!closed}}):standing({arms:{shoulder:[12,70,0],elbow:84,grip:90,open:!closed}});
 return {id:machine?"machine-hand-grip":"weighted-hand-squeeze",fr:machine?"Serrage des mains à la machine":"Serrage des poignées lestées",en:machine?"Grip machine squeeze":"Weighted grip squeeze",area:"forearms",main:["forearms"],gear:machine?["machine"]:["dumbbell"],a:pose(false),b:pose(true),props:machine?[arms.seat,{type:"rod",from:"handL",to:"handR"},{type:"rod",from:[.34,.845,.32],to:[.34,0,.32]},{type:"rod",from:[-.34,.845,.32],to:[-.34,0,.32]},{type:"lever",pivot:[.265,.7,.62],to:"hands"},{type:"rod",from:[-.34,.845,.32],to:[.34,.845,.32]}]:[db()],steps:{
 fr:[machine?"Assieds-toi et place les doigts sur les poignées basses.":"Tiens deux haltères légers, coudes pliés.","Ferme les doigts en gardant les poignets droits.","Relâche progressivement sans lâcher la prise.","À éviter : hausser les épaules."],
 en:[machine?"Sit and hook your fingers around the lower handles.":"Hold light dumbbells with elbows bent.","Squeeze your fingers with straight wrists.","Ease off gradually without letting go.","Avoid: shrugging."]}};
}
function closeExtension(e:Exercise,name:Name,elevation:number):Exercise{
 const pose=(p:Pose):Pose=>({...p,arms:{...p.arms as Arm,shoulder:[elevation,0,0],width:elevation===93?.19:.132} as Arm});
 return variant(e,name,{a:pose(e.a!),b:pose(e.b!),steps:elevation===93?e.steps:setup(e,"Rapproche les mains et garde les coudes dirigés vers le plafond.","Take a close grip and keep elbows pointing up.")});
}
const rollHand=(a:number):Arm=>({hand:[.165,1.31+.07*Math.sin(a),.535],palm:[0,-Math.cos(a),Math.sin(a)],bar:"x",elbow:[.4,-1,-1],wrist:0});
const rollPose=(a:number)=>standing({arms:rollHand(a)});
const towel=(d:number)=>standing({balance:false,pelvis:[0,.92,0],arms:{hand:[.14,1.67+.26*d,-.33+.14*d],palm:[0,-1,-.2],bar:"x",elbow:[.35,1,.6]}});
const floorBar=source("dumbbell-one-arm-floor-press");
list.push(fingers(true),hangClean(false),gripWork(true),gripWork(false),
 guided(source("barbell-seated-wrist-curl"),["smith-seated-wrist-curl","Flexion des poignets assis à la Smith","Smith seated wrist curl"]),
 guided(arms.behindWrist(),["smith-behind-wrist-curl","Flexion des poignets derrière le dos à la Smith","Smith behind-back wrist curl"]),
 {id:"wrist-roller",fr:"Bobine d’Andrieu",en:"Wrist roller",area:"forearms",main:["forearms"],gear:["stick","plate"],a:rollPose(-.42),b:rollPose(.42),props:[{type:"stick",length:.5},{type:"rod",from:"hands",to:[0,.42,.535],r:.007,cloth:true},{type:"barbell",at:[0,.42,.535],length:.16,plates:"small"}],steps:{
 fr:["Bras devant toi, saisis la bobine en pronation.","Enroule la corde en relevant les poignets.","Déroule lentement sans lâcher le manche.","À éviter : monter les épaules."],
 en:["Hold the roller out front with an overhand grip.","Extend your wrists to wind the cord.","Unwind slowly without releasing the handle.","Avoid: lifting your shoulders."]}},
 closeExtension(source("ez-bar-skullcrusher"),["ez-bar-close-behind-extension","Extension EZ serrée derrière la tête","Close EZ extension behind head"],116),
 closeExtension(source("barbell-seated-extension"),["barbell-seated-close-extension","Extension assise serrée à la barre","Seated close bar extension"],173),
 variant(floorBar,["barbell-one-arm-floor-press","Développé au sol à une main à la barre","One-arm barbell floor press"],{gear:["barbell"],props:[{type:"mat"},{type:"barbell",side:"l",plates:"small",length:1.55}],steps:setup(floorBar,"Au sol, tiens une barre légère par le milieu.","Lie on the floor and grip a light bar at its center.")}),
 variant(source("barbell-overhead-extension"),["towel-partner-extension","Extension avec serviette à deux","Partner towel extension"],{gear:["bodyweight"],pose:towel,partner:{at:[0,0,-.63],pose:d=>standing({balance:false,pelvis:[0,.92,0],arms:{hand:[.067,1.65+.26*d,.30+.14*d],palm:[0,1,-1],bar:"x",elbow:[.5,-1,0]}})},props:[{type:"rod",cloth:true,from:"handL",to:"handR"}],view:{az:72},steps:{
 fr:["Tiens une serviette derrière la tête, partenaire derrière toi.","Tends les bras contre une légère résistance.","Reviens doucement, coudes hauts.","À éviter : tirer par à-coups."],
 en:["Hold a towel behind your head with a partner behind you.","Extend against light resistance.","Lower slowly with elbows high.","Avoid: sudden pulls."]}}));

function dipVariant(name:Name,pose:(bottom:boolean)=>Pose,props:Prop[],gear:Exercise["gear"],fr:string,en:string):Exercise{
 const e=source("parallel-bar-dip");
 return variant(e,name,{a:pose(false),b:pose(true),props,gear,steps:setup(e,fr,en)});
}
function benchDip(three:boolean):Exercise{
 const prop:Prop={type:"bench",turn:90,pos:[0,0,-.098]};
 const supports:Prop[]=three?[...[-1,1].map((s):Prop=>({type:"bench",length:.68,pos:[s*.27,0,-.28]})),{type:"bench",turn:90,pos:[0,0,.96]}]:[prop];
 return dipVariant(three?["three-bench-dip","Dips sur trois bancs","Three bench dip"]:["reverse-dip","Dips arrière jambes tendues","Straight-leg reverse dip"],bottom=>({
 ...bottom?source("bench-dips").b!:source("bench-dips").a!,
 // Shift the hips as the legs pivot about the heels. The foot target
 // includes the height of the raised forefoot, measured at the ball.
 pelvis:[0,bottom?.302:.46,three?(bottom?.19:.16):(bottom?.118:.17)],
 legs:{foot:[.13,three?.565:.135,three?1.009:.954],out:4,tip:-55}}),supports,["bodyweight","bench"],
 three?"Mains sur deux bancs, talons sur le troisième.":"Mains derrière toi sur le banc, talons au sol.",three?"Place each hand on a bench and support heels on a third.":"Brace hands behind you on the bench and rest heels on the floor.");
}
const straddle=(d:number):Pose=>{
 const a=(.33+.67*d)*Math.PI;
 return {pelvis:[0,.55-.5*Math.cos(a),-.02-.5*Math.sin(a)],lean:60+120*d,neck:[-6,-6],legs:{hip:[148*(1-d),77*(1-d),0],knee:3,ankle:30},arms:flat(.27,0,0,[.4,-.5,1])};
};
const highRope=source("cable-rope-overhead-extension");
list.push(
 closeExtension(source("barbell-lying-extension"),["barbell-close-skullcrusher","Barre au front prise serrée","Close-grip skullcrusher"],95),
 closeExtension(source("barbell-lying-extension"),["barbell-skullcrusher","Barre droite au front","Straight bar skullcrusher"],93),
 dipVariant(["one-arm-floor-dip","Dip au sol à un bras","Single-arm floor dip"],down=>({...down?floorDip().b!:floorDip().a!,arms:{l:flat(.14,-.345,0,[.18,-.25,-1],0),r:{shoulder:[88,10,0],elbow:15,open:true}}}),[{type:"mat"}],["bodyweight"],"Prends appui sur une main derrière toi, pieds écartés.","Brace on one hand behind you with feet apart."),
 benchDip(false),benchDip(true),
 variant(source("handstand"),["stalder-press","Montée en équilibre jambes écartées","Stalder press"],{tempo:"slow",pose:straddle,a:straddle(0),b:straddle(1),steps:{
 fr:["En appui sur les mains, écarte les jambes.","Pousse dans le sol et lève le bassin au-dessus des épaules.","Resserre les jambes puis redescends en contrôle.","À éviter : plier les bras."],
 en:["Support yourself on your hands with legs straddled.","Press into the floor and raise hips over shoulders.","Bring legs together and reverse slowly.","Avoid: bending the elbows."]}}),
 variant(highRope,["cable-high-bar-extension","Extension nuque à la barre poulie haute","High pulley overhead bar extension"],{a:{...highRope.a!,arms:{shoulder:[153,0,0],elbow:103,grip:180,bar:"x",width:.18}},b:{...highRope.b!,arms:{shoulder:[153,0,0],elbow:9,grip:180,bar:"x",width:.18}},props:[{type:"cable",grip:"bar",from:[0,1.9,-1.05]}]}),
 blaster(source("cable-reverse-pushdown"),["cable-blaster-reverse-pushdown","Extension en supination avec appui des coudes","Reverse arm blaster pushdown"]));

const bracedKick=(end:boolean):Pose=>({pelvis:[0,.9,-.22],lean:74,legs:{l:foot(.28,6,-.33),r:foot(.12,3,.04)},arms:{l:{shoulder:[27,158,0],elbow:end?7:95,grip:90},r:flat(.15,.46,.49)}});
const drive=(end:boolean)=>standing({lean:18,arms:{l:{shoulder:[end?87:70,end?113:58,0],elbow:end?9:102,grip:90},r:hang()}});
const kneeExtension=(end:boolean):Pose=>({pelvis:[0,.53,0],lean:27,legs:{l:foot(.35,18,.47),r:{hip:[27,4,0],knee:90,ankle:62}},arms:{l:{shoulder:[44,0,0],elbow:end?12:91,grip:90},r:hang()}});
const splitExtension=(end:boolean):Pose=>({pelvis:[0,end?.88:.59,0],lean:4,legs:{l:foot(.12,4,.32),r:foot(.12,4,-.46,{tip:44})},arms:{shoulder:[174,0,0],elbow:end?10:98,grip:90}});
function extensionPair(base:string,name:Name,pose:(end:boolean)=>Pose,props:Prop[],gear:Exercise["gear"],fr:string,en:string):Exercise{
 const e=source(base);
 return variant(e,name,{a:pose(false),b:pose(true),pose:undefined,props,gear,steps:setup(e,fr,en)});
}
list.push(
 extensionPair("cable-one-arm-pushdown",["cable-knee-extension","Extension concentrée à la poulie sur le genou","Knee-braced cable extension"],kneeExtension,[{type:"cable",from:[.21,1.8,1.35],grip:"handle",side:"l"}],["cable"],"Un genou au sol, cale le coude contre la cuisse avant.","Kneel on one knee and brace your elbow against the front thigh."),
 extensionPair("cable-kickback",["cable-rear-drive","Extension arrière en ouverture à la poulie","Cable rear drive"],drive,[{type:"cable",from:[-.68,1.54,1.12],grip:"handle",side:"l"}],["cable"],"Face à la poulie opposée, bras levé sur le côté.","Face the opposite pulley with your arm raised to the side."),
 extensionPair("dumbbell-kickback",["dumbbell-bench-kickback","Kickback en appui sur banc","Bench-supported kickback"],bracedKick,[db(true),{type:"bench",height:.49,pos:[-.15,0,.68],length:.88}],["bench","dumbbell"],"Pose la main libre sur le banc, dos plat et coude haut.","Brace the free hand on the bench with back flat and elbow high."),
 extensionPair("dumbbell-overhead-extension",["dumbbell-lunge-extension","Fente et extension nuque à deux haltères","Overhead extension with lunge"],splitExtension,[db()],["dumbbell"],"En fente, lève les coudes puis tends les jambes en même temps que les bras.","Start in a lunge with elbows high and straighten legs and arms together."));

import {press,onBall,pushPose} from "./chest-kit.ts";
import {belt} from "./back-kit.ts";
function ballHammer(incline:boolean,one:boolean){
 return press("dumbbell-ball-"+(incline?"incline-":"")+(one?"single-":"")+"hammer-press",(one?"Single-arm ":"")+(incline?"Incline ":"")+"hammer press on ball","Développé "+(incline?"incliné ":"")+"sur ballon prise marteau"+(one?" à un bras":""),{grip:"neutral",on:onBall(incline?35:0),mode:one?"single":"both"});
}
function loadDip(base:Exercise,name:Name,weight:Prop[]):Exercise{
 return variant(base,name,{gear:[...base.gear.filter(g=>g!=="bodyweight"),"plate"],props:[...base.props!,...weight],steps:setup(base,weight===belt?"Fixe la charge à la ceinture avant de prendre appui sur les barres.":"Stabilise la charge sur les cuisses, mains en appui derrière toi.",weight===belt?"Secure the weight belt before mounting the bars.":"Secure the load on your thighs with hands braced behind you.")});
}
const thighLoad:Prop[]=Array.from({length:8},(_,i)=>({type:"pad",on:"thighL",tilt:-90,size:[.34*Math.cos((i+1)*.17),.04,.34*Math.sin((i+1)*.17)],pos:[0,.72,.105]}));
const bars=source("parallel-bar-dip");
const higher=(p:Pose):Pose=>({...p,pelvis:[0,p.pelvis![1]+.3,p.pelvis![2]],arms:{hand:[.28,1.34,0],bar:"z",palm:[-1,0,0],elbow:[.32,-.4,-1]},legs:{hip:[5,3,0],knee:9,ankle:30}});
const ballBack=onBall();
const twistBase=press("dumbbell-twisting-press","Twisting bench press","Développé couché avec rotation");
const ballDipPose=(low:boolean):Pose=>({...low?source("bench-dips").b!:source("bench-dips").a!,lean:-9,arms:flat(.114,-.065,.462,[.3,-.25,-1],0)});
const narrowPush=source("close-grip-push-up");
const throwPose=(top:boolean)=>supine(0,{arms:{hand:[.12,top?.645:.35,-.23],palm:[-1,.25,0],open:true,elbow:[.7,-1,-.4]}});
const sideBand=(end:boolean)=>standing({arms:{l:{shoulder:[80,83,0],elbow:end?11:101,grip:90},r:hang()}});
const ski=(end:boolean)=>standing({bend:end?55:9,lean:end?48:6,arms:{shoulder:end?[12,28,0]:[147,13,0],elbow:end?12:35,grip:90}});
list.push(
 {...twistBase,pose:(d,t)=>{const p=twistBase.pose!(d,t),a=d*Math.PI/2;return {...p,arms:{...p.arms as Arm,palm:[-Math.cos(a),-Math.sin(a),0],bar:[Math.sin(a),-Math.cos(a),0]} as Arm}},steps:setup(twistBase,"Paumes face à face en haut, tourne-les vers les pieds en descendant.","Start with palms facing each other and rotate toward the feet on the way down.")},
 extensionPair("dumbbell-seated-extension",["dumbbell-seated-double-extension","Extension nuque assis avec deux haltères","Seated double dumbbell extension"],end=>seated(.43,{arms:splitExtension(end).arms}),[arms.seat,db()],["dumbbell","bench"],"Assis, un haltère par main, coudes hauts.","Sit with one weight in each hand and elbows raised."),
 variant(narrowPush,["dumbbell-close-push-up","Pompe serrée sur haltères","Close push-up on dumbbells"],{gear:["dumbbell","bodyweight"],pose:d=>pushPose(d,{w:.13,h:.055},{arms:{hand:[.13,.055,.64],palm:[-1,0,0],bar:"z",elbow:[.2,-1,-1]}}),props:[db()],steps:setup(narrowPush,"Saisis deux haltères hexagonaux parallèles sous la poitrine.","Grip two parallel hex dumbbells beneath the chest.")}),
 ballHammer(true,true),ballHammer(false,true),ballHammer(true,false),
 extensionPair("dumbbell-lying-extension",["dumbbell-ball-lying-extension","Extension couchée sur ballon","Supine ball triceps extension"],end=>ballBack.pose({shoulder:[106,0,0],elbow:end?9:100,grip:90}),[...ballBack.props,db()],["ball","dumbbell"],...ballBack.set),
 variant(bars,["machine-assisted-triceps-dip","Dips triceps assistés à genoux","Kneeling assisted triceps dip"],{gear:["machine"],props:[...bars.props!,{type:"pad",on:"thighL",pos:[0,.414,-.08],size:[.38,.078,.34]},{type:"rod",from:[0,0,-.12],to:[0,.44,-.12]}],steps:setup(bars,"Pose les genoux sur le coussin, buste droit.","Kneel on the support pad with torso upright.")}),
 {id:"medball-supine-throw",fr:"Lancer vertical couché au ballon lesté",en:"Supine medicine ball chest throw",area:"chest",main:["chest","triceps"],gear:["medball"],tempo:"fast",a:throwPose(false),b:throwPose(true),props:[{type:"medball"}],steps:{
 fr:["Au sol, place un ballon léger devant la poitrine.","Propulse-le verticalement en tendant vite les bras.","Amortis le retour en pliant les coudes.","À éviter : viser le visage."],en:["Lie down with a light ball above your chest.","Drive it straight up with a quick press.","Bend the elbows to absorb the return.","Avoid: aiming toward the face."]}},
 {...arms.skull(["barbell-olympic-extension","Extension couchée à la barre olympique","Olympic bar triceps extension"],"barbell",180,false,15),view:{az:55,w:2.2},props:[{type:"bench",angle:15,pos:[0,0,-.055]},{type:"barbell",length:2.2,plates:"small"}]},
 variant(narrowPush,["band-close-push-up","Pompe serrée avec élastique","Banded close push-up"],{gear:["band"],props:[{type:"rod",band:true,from:"handL",to:"uarmL",r:.009},{type:"rod",band:true,from:"handR",to:"uarmR",r:.009},{type:"rod",band:true,from:"uarmL",to:"uarmR",r:.009}],steps:setup(narrowPush,"Passe la bande sur le haut du dos et bloque les extrémités sous les paumes.","Loop the band across your upper back and pin its ends under the palms.")}),
 extensionPair("band-pushdown",["band-side-extension","Extension latérale à l’élastique","Band side extension"],sideBand,[{type:"band",from:[-.55,1.62,1],side:"l"}],["band"],"Lève le coude sur le côté, bande fixée devant toi.","Lift your elbow out to the side with the band anchored ahead."),
 {id:"ski-ergometer",fr:"Ski ergomètre",en:"Ski ergometer",area:"cardio",main:["lats","triceps"],help:["abs","glutes"],gear:["machine"],a:ski(false),b:ski(true),tempo:"fast",props:[{type:"cable",grip:"handle",from:[.35,2.24,1.05]},{type:"rod",from:[-.35,2.24,1.05],to:[.35,2.24,1.05]}],view:{az:65},steps:{
 fr:["Face à la machine, monte les poignées au-dessus du front.","Fléchis les hanches en poussant les poignées vers les cuisses.","Redresse-toi en laissant remonter les bras.","À éviter : tirer seulement avec les bras."],en:["Face the machine with handles above forehead level.","Hinge as you drive the handles toward your thighs.","Stand tall as your hands rise.","Avoid: pulling with arms alone."]}},
 guided(source("barbell-incline-extension"),["smith-incline-extension","Extension inclinée à la Smith","Smith incline extension"]),
 dipVariant(["ball-dip","Dips sur ballon","Ball dip"],ballDipPose,[{type:"ball",pos:[0,0,-.222],r:.274}],["ball"],"Pose les mains derrière toi sur un ballon stable.","Place your hands behind you on a stable ball."),
 variant(narrowPush,["ball-close-push-up","Pompe serrée mains sur ballon","Close push-up on stability ball"],{gear:["ball"],pose:d=>pushPose(.83*d,{w:.11,h:.47,z:.46},{arms:flat(.11,.46,.47,[.2,-.6,-1],0)}),props:[{type:"ball",pos:[0,0,.46],r:.25}],steps:setup(narrowPush,"Rapproche les mains au sommet du ballon et écarte les pieds.","Set hands close together on top of the ball with feet apart.")}),
 loadDip(bars,["weighted-parallel-dip","Dips triceps lestés","Weighted triceps dip"],belt),
 loadDip(source("bench-dips"),["weighted-bench-dip","Dips lestés sur banc","Weighted bench dip"],thighLoad),
 loadDip(benchDip(true),["weighted-three-bench-dip","Dips lestés sur trois bancs","Weighted three-bench dip"],thighLoad),
 loadDip({...bars,a:higher(bars.a!),b:higher(bars.b!),props:[{type:"dipbars",x:.28,y:1.34}]},["weighted-high-dip","Dips lestés aux barres hautes","High parallel bar weighted dip"],belt));

const kneePush=chest.find(e=>e.id==="knee-push-up")!;
const between=benchDip(true);
list.push(
 blaster(source("barbell-curl"),["barbell-blaster-curl","Curl barre droite avec appui des coudes","Barbell arm blaster curl"]),
 blaster(source("dumbbell-biceps-curl"),["dumbbell-blaster-curl","Curl simultané avec appui des coudes","Dumbbell arm blaster curl"]),
 blaster(source("dumbbell-hammer-curl"),["dumbbell-hammer-blaster-curl","Curl marteau avec appui des coudes","Hammer arm blaster curl"]),
 blaster(source("cable-v-pushdown"),["cable-blaster-v-pushdown","Extension à la barre en V avec appui des coudes","V-bar arm blaster pushdown"]),
 variant(between,["two-bench-dip","Dips entre deux bancs","Dip between benches"],{
  props:[source("bench-dips").props![0],between.props![2]],
  steps:setup(between,"Pose les mains au bord du premier banc et les talons sur le second.","Place your hands on the edge of one bench and your heels on the other.")}),
 variant(kneePush,["kneeling-close-grip-push-up","Pompe serrée sur les genoux","Close-grip knee push-up"],{
  main:["triceps","chest"],help:["front-delts","abs"],area:"arms",
  pose:(d,t)=>({...kneePush.pose!(d,t),arms:flat(.122,.45,0,[.18,-.65,-1],4)}),
  steps:setup(kneePush,"Genoux au sol, mains rapprochées sous le sternum, bassin aligné.","Kneel with hands close beneath your sternum and hips in line with shoulders.")}));
