import type { Exercise, Pose, Arm, Prop } from "../types.ts";
import { hang, seated, foot, supine, standing, mix, mirror, flat } from "../postures.ts";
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
 const attachment:Prop={type:"cable",grip:one?"handle":"rope",from:[one?.2:0,.14,1.1],side:one?"l":undefined};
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
