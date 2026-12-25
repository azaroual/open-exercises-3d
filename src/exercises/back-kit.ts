// Building blocks of the back exercises: families of variants used by back.ts and more-back.ts (this file adds nothing to the catalogue).
import type { Arm, Exercise, Gear, Leg, Muscle, Pose, Prop, V3 } from "../types.ts";
import { mix, hanging, hinged, byChest, seated, standing, foot, hang, kneeling, prone, supine, plank, flat, along } from "../postures.ts";

export type Name = [string,string,string,...string[]];
export type Grip = "over"|"under"|"neutral";
export const title=([id,fr,en,...also]:Name)=>({id,fr,en,also});
/** Cues written on one line, separated by "|". */
export const say=(fr:string,en:string)=>({fr:fr.split("|"),en:en.split("|")});
const RAD=Math.PI/180,limit=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x));

/* ---------- Hands ---------- */
/** Hand at arm's length, in the chest frame. el = where the arm points, seen from the side: 0 = along the trunk, 90 = straight ahead, 180 = overhead. */
export function far(w:number,el:number,reach=4,L=.612,shrug=0):V3 {
 const up=(limit((el-55)/125)*30+shrug)*RAD,fw=(limit(Math.sin(el*RAD)*Math.abs(Math.sin(el*RAD)),-.6,1)*9*limit(Math.abs(el)/70)+reach)*RAD;
 const x=.152*Math.cos(up)+.018*Math.sin(up),y=.152*Math.sin(up)-.018*Math.cos(up),s:V3=[.03+x*Math.cos(fw)+.022*Math.sin(fw),.24+y,.03+x*Math.sin(fw)-.022*Math.cos(fw)],r=Math.sqrt(L*L-(w-s[0])**2);
 return [w,s[1]-r*Math.cos(el*RAD),s[2]+r*Math.sin(el*RAD)];
}
/** Handle square to an arm that points at `el` (same angle as above), thumb up. */
export const square=(el:number):V3=>[0,Math.sin(el*RAD),Math.cos(el*RAD)];
/** Handle level with the floor, pointing forwards, when the chest leans by c degrees. */
export const level=(c:number):V3=>[0,Math.sin(c*RAD),Math.cos(c*RAD)];
/** Body hanging from (or held by) long arms: the trunk leans by `lean`, the arms point at `el`, and the pelvis is placed so that the hands stay on the bar. */
export function hangFrom(at:V3,el:number,lean:number,arm:Partial<Extract<Arm,{hand:V3}>>,p:Partial<Pose>={},L=.612):Pose {
 const h=far(at[0],el,0,L),y=h[1]+.255,z=h[2]-.02,c=Math.cos(lean*RAD),s=Math.sin(lean*RAD);
 return {pelvis:[0,at[1]-(y*c-z*s),at[2]-(y*s+z*c)],lean,reach:0,spine:[0,0],neck:[0,0],legs:{hip:[2,3,0],knee:4,ankle:45},arms:{hand:at,bar:"x",...arm},...p};
}
/** Key poses along the cycle (t from 0 to 1, the last one equal to the first), joined smoothly. */
export const film=(seconds:number,...keys:[number,Pose][]):Partial<Exercise>=>({tempo:"cycle",seconds,pose:(_,t)=>{
 const i=keys.findIndex(([k])=>t<=k);if(i<=0)return keys[Math.max(0,i)][1];
 const [a,p]=keys[i-1],[b,q]=keys[i],u=(t-a)/(b-a);return mix(p,q,u*u*(3-2*u));}});
const PALM:Record<Grip,V3>={over:[0,0,1],under:[0,0,-1],neutral:[-1,0,0]};
/** Free hand leaning on the thigh, just above the knee, in a bent-over position. */
export const brace=(y=.63,z=-.02,x=.125):Arm=>({hand:[x,y,z],palm:[0,-.45,-.9],bar:[1,0,0],open:true,elbow:[.7,-.2,-1]});
/** Free hand resting on the thigh when sitting. */
export const onThigh=(z=.25,y=.603):Arm=>({hand:[.155,y,z],palm:[0,-1,0],bar:[1,0,.12],open:true,elbow:[.7,-.4,-1]});
export const free=(more:Partial<Extract<Arm,{shoulder:V3}>>={}):Arm=>hang(75,{open:true,...more});
/** Arms crossed on the chest. */
export const crossed:Arm={hand:[-.075,.135,.125],in:"chest",palm:[0,0,-1],open:true,bar:[-.35,-1,0],elbow:[.8,-.8,.3]};
/** Hands by the ears, elbows open. */
export const ears:Arm={hand:[.125,.50,.035],in:"chest",palm:[-1,0,.2],open:true,elbow:[1,.05,.25]};

/* ---------- Equipment ---------- */
export const seat:Prop={type:"bench",length:.5,pos:[0,0,-.08]};
export const rod=(from:V3|string,to:V3|string,r=.02):Prop=>({type:"rod",from,to,r});
export const thighPad:Prop[]=[{type:"pad",size:[.43,.09,.13],pos:[0,.67,.26]},rod([0,.67,.26],[0,.05,.26])];
/** Slanted plate to push the feet against. */
const footplate:Prop[]=[{type:"pad",size:[.44,.022,.29],pos:[0,.092,.785],tilt:-38},rod([0,0,.87],[0,.15,.87])];
/** Plate hanging from a belt: a disc made of cushions and two straps, following the thighs. */
export const belt:Prop[]=[...[10,20,30,40,50,60,70,80].map((a):Prop=>({type:"pad",on:"thighL",size:[.3*Math.cos(a*RAD),.3*Math.sin(a*RAD),.026],pos:[0,.64,.137]})),
 ...[-.07,.07].map((x):Prop=>({type:"pad",on:"thighL",size:[.012,.22,.012],pos:[x,.87,.132]}))];

/* ---------- Pull-ups ---------- */
export const pullSteps=(fr:string,en:string)=>({
 fr:[fr,"Ramène les coudes vers les côtes en gardant la poitrine haute.","Retends les bras lentement sans lâcher la tension.","À éviter : te balancer ou avancer le menton."],
 en:[en,"Draw your elbows toward your ribs with your chest up.","Straighten your arms slowly, keeping tension.","Avoid: swinging or jutting your chin forward."]});
export type ChinOpt={grip?:Grip|"mixed";rings?:boolean;wide?:boolean;low?:number;high?:number;lean?:number;more?:Partial<Pose>;props?:Prop[];gear?:Gear[];view?:Exercise["view"];help?:Muscle[];first?:[string,string];elbow?:V3;also?:string[]};
export function chin(name:Name,w:number,o:ChinOpt={}):Exercise {
 const rings=!!o.rings,wide=!!o.wide,neutral=o.grip==="neutral";
 const arm=(g:Grip):Arm=>({hand:[w,2.25,0],bar:rings||g==="neutral"?"z":"x",palm:rings?[-1,0,0]:PALM[g],elbow:o.elbow??[wide?1:.32,-1,.3]});
 const pose=(top:boolean)=>hanging(2.25,w,top?o.high??.60:o.low??(wide?1.10:1.158),{arms:o.grip==="mixed"?{l:arm("under"),r:arm("over")}:arm(o.grip??"under"),lean:top?o.lean??-8:0,spine:top?[-4,-8]:[-2,-3],reach:top?-14:0,...o.more});
 const props:Prop[]=[rings?{type:"rings"}:{type:"pullup",y:2.25,z:neutral?.17:0}];
 if(neutral)for(const x of [-w,w])props.push(rod([x,2.25,.17],[x,2.25,-.11],.015));
 return {...title(name),area:"back",gear:o.gear??[rings?"rings":"pullup-bar","bodyweight"],main:["lats"],help:o.help??["biceps","upper-back","forearms"],
 a:pose(false),b:pose(true),props:[...props,...o.props??[]],view:o.view??{az:145},
 steps:pullSteps(...(o.first??["Suspends-toi, bras longs et ventre gainé.","Hang with long arms and brace your core."]))};
}
export function advancedChin(name:Name,style:string,more:Partial<Exercise>={}):Exercise {
 const front=style==="one-over",one=style==="one"||front,side=style==="side",sternum=style==="sternum",neutral=style==="neutral",scap=style==="scap";
 const w=one?.095:neutral?.115:side?.365:scap?.28:sternum?.19:.22;
 const h=(top:boolean):Arm=>({hand:[w,2.25,0],palm:neutral?[-1,0,0]:side||front?PALM.over:[0,0,scap?1:-1],bar:neutral?"z":"x",elbow:side?[1,-1,.1]:sternum?[.35,-1,top?-.35:.4]:[.45,-1,.1]});
 const pose=(top:boolean)=>hanging(2.25,w,1.1,{pelvis:[side&&top?.145:0,top?scap?1.132:sternum?1.84:1.65:scap?1.07:side?1.125:one?1.095:1.09,top?sternum?.19:-.025:-.02],
 arms:one?{l:h(top),r:free()}:h(top),lean:scap?0:top?sternum?-36:-9:0,spine:[-2,top&&!scap?-6:-3],reach:top?-12:2,shrug:scap?top?-12:12:0});
 const props:Prop[]=[{type:"pullup",y:2.25,z:neutral?.17:0}];
 if(neutral)for(const x of [-w,w])props.push(rod([x,2.25,.17],[x,2.25,-.11],.015));
 return {...title(name),area:"back",gear:["bodyweight","pullup-bar"],main:scap?["traps","upper-back"]:["lats"],help:scap?["lats"]:["biceps","upper-back","forearms"],a:pose(false),b:pose(true),tempo:side?"alt":"slow",props,view:{az:145},
 steps:scap?{fr:["Suspends-toi, bras tendus.","Abaisse les épaules pour monter de quelques centimètres.","Relâche en contrôle.","À éviter : plier les bras."],en:["Hang with straight arms.","Draw shoulders down to lift yourself a few centimetres.","Release slowly.","Avoid: bending the elbows."]}:pullSteps(side?"Suspends-toi en prise large et vise une main à la fois.":sternum?"Suspends-toi en supination et vise la barre avec le sternum.":"Suspends-toi sans élan, abdominaux engagés.",side?"Hang wide and pull toward one hand at a time.":sternum?"Take an underhand grip and aim your sternum at the bar.":"Hang still with your core braced."),...more};
}

/* ---------- Pulldowns ---------- */
export type PullOpt={grip?:Grip;tool?:"bar"|"v"|"handle"|"rope"|"band"|"lever";one?:boolean;alt?:boolean;base?:"seat"|"kneel"|"bench";from?:V3;el?:number;end?:V3;lean?:number;elbow?:V3;view?:Exercise["view"];first?:[string,string]};
export function pulldown(name:Name,w:number,o:PullOpt={}):Exercise {
 const grip=o.grip??"over",tool=o.tool??"bar",neutral=grip==="neutral",base=o.base??"seat",lean=o.lean??-12,el=o.el??146,one=!!o.one,two=one||!!o.alt;
 const pose=(end:boolean)=>{
 const arm=(e:boolean)=>byChest(e?o.end??[w,.17,.185]:far(w,el,3),PALM[grip],o.elbow??[w>.3?1:.32,-1,e||grip!=="under"?-.28:.35],neutral?[0,-.55,.83]:"x"),h=arm(end),rest=o.alt?arm(false):base==="kneel"?free():onThigh(.24);
 const p:Partial<Pose>={lean,reach:two?{l:end?-10:3,r:3}:end?-10:3,arms:two?{l:h,r:rest}:h};
 return base==="kneel"?kneeling({...p,pelvis:[0,.54,0],legs:{hip:[lean,5,0],knee:90,ankle:62}}):seated(.43,base==="bench"?{...p,legs:foot(.2,14,.42)}:p);};
 const at=o.from??[tool==="handle"||tool==="band"?w:0,2.22,.64] as V3,props:Prop[]=base==="kneel"?[{type:"pad",size:[.55,.035,.68],pos:[0,.0175,-.21]}]:base==="bench"?[{type:"bench",angle:78,pos:[0,0,-.13]}]:[seat,...thighPad];
 if(tool==="lever"){if(one)props.push(rod(at,"handL",.018),rod([-at[0],at[1],at[2]],[-w,1.61,.11],.018));else props.push({type:"lever",pivot:at,to:"hands"});for(const x of [-at[0],at[0]])props.push(rod([x,at[1],at[2]],[x,0,at[2]],.026));}
 else if(tool==="band")props.push({type:"band",from:at,side:one?"l":undefined});
 else props.push({type:"cable",from:at,grip:tool,width:w*2+.18,side:one?"l":undefined});
 return {...title(name),area:"back",gear:[tool==="lever"?"machine":tool==="band"?"band":"cable",...base==="bench"?["bench" as Gear]:[]],main:["lats"],help:["biceps","upper-back"],a:pose(false),b:pose(true),view:o.view??{az:130},tempo:o.alt?"alt":"slow",props,
 steps:pullSteps(...(o.first??(base==="kneel"?["À genoux face au point haut, bras tendus vers lui.","Kneel facing the high anchor with your arms reaching toward it."]:base==="bench"?["Assis, dos calé contre le dossier, bras tendus vers le haut.","Sit with your back against the pad and reach up."]:["Cale les cuisses sous le coussin, buste légèrement en arrière.","Secure your thighs under the pad and lean back slightly."]) as [string,string]))};
}

/* ---------- Bent-over rows ---------- */
/** Height on the chest where a bar that travels straight up touches it, when it starts at arm's length 14° behind the vertical. */
const guided=(c:number)=>{const h=far(.3,c-14),s=Math.sin(c*RAD),k=Math.cos(c*RAD);return (h[1]*s+h[2]*k-.155*k)/s;};
export const rowSteps=(fr:string,en:string,avoidFr="À éviter : arrondir le dos ou hausser les épaules.",avoidEn="Avoid: rounding your back or shrugging.")=>({
 fr:[fr,"Tire les coudes en arrière et rapproche les omoplates.","Laisse les bras se tendre doucement.",avoidFr],
 en:[en,"Drive your elbows back and draw your shoulder blades together.","Let your arms straighten slowly.",avoidEn]});
export type RowOpt={grip?:Grip;turn?:boolean;one?:boolean;alt?:boolean;w?:number;lean?:number;bend?:number;stance?:number;start?:V3;end?:V3;elbow?:V3;props?:Prop[];view?:Exercise["view"];steps?:Exercise["steps"];still?:V3};
export function row(name:Name,gear:Gear,o:RowOpt={}):Exercise {
 const long=gear==="barbell"||gear==="smith"||gear==="ez-bar",grip=o.grip??(long?"over":"neutral"),one=!!o.one,alt=!!o.alt,neutral=grip==="neutral",lean=o.lean??(gear==="smith"?68:62),c=lean-5,w=o.w??(neutral?.31:grip==="under"?.23:.315);
 const palm:V3=neutral?[-1,0,0]:grip==="under"?[0,1,.4]:[0,-1,-.4],elbow=o.elbow??(grip==="over"&&!o.turn?[.6,-.3,-1] as V3:[.2,-.3,-1] as V3);
 const hand=(end:boolean)=>byChest(end?o.end??[w,gear==="smith"?guided(c):lean>75?.085:-.135,.155]:o.start??far(w,gear==="smith"?c-14:c),o.turn&&end?[-1,0,0]:palm,elbow,neutral||o.turn&&end?level(c):o.turn?[-1,0,0]:"x");
 const pose=(end:boolean)=>hinged(lean,o.bend??28,{...o.stance?{legs:foot(o.stance,8)}:{},...o.still?{pelvis:o.still,bend:undefined,balance:false}:{},arms:one||alt?{l:hand(end),r:one?brace():hand(false)}:hand(end),reach:one||alt?{l:end?-12:4,r:4}:end?-12:4});
 const props:Prop[]=o.props??(gear==="smith"||gear==="barbell"?[{type:"barbell"}]:gear==="ez-bar"?[{type:"barbell",ez:true}]:gear==="band"?[{type:"band",from:"feet",side:one?"l":undefined}]:[{type:gear==="kettlebell"?"kettlebell":"dumbbells",side:one?"l":undefined}]);
 if(gear==="smith")props.push({type:"smith"});
 return {...title(name),area:"back",gear:[gear],main:["lats","upper-back"],help:["biceps","rear-delts","lower-back"],a:pose(false),b:pose(true),props,tempo:alt?"alt":"slow",view:o.view??{az:130},
 steps:o.steps??(one?rowSteps("Recule les hanches, dos plat, une main en appui sur la cuisse.","Hinge at the hips with a flat back, one hand braced on your thigh.","À éviter : tourner le buste pour lancer la charge.","Avoid: twisting your torso to swing the weight."):rowSteps("Recule les hanches, genoux souples, buste penché et stable.","Hinge at the hips with soft knees and hold your torso still."))};
}

/* ---------- Seated, kneeling and standing rows ---------- */
export type PullRow={tool?:"v"|"bar"|"handle"|"rope"|"band"|"lever";base?:"seat"|"kneel"|"stand"|"floor"|"squat";grip?:Grip;w?:number;wEnd?:number;el?:number;end?:V3;elbow?:V3;one?:boolean;alt?:boolean;twist?:[number,number];turn?:boolean;lean?:number;bend?:number;from?:V3;props?:Prop[];bar?:number;
 view?:Exercise["view"];first?:[string,string];main?:Muscle[];more?:Partial<Pose>};
export function seatedRow(name:Name,o:PullRow={}):Exercise {
 const tool=o.tool??"v",base=o.base??"seat",grip=o.grip??(tool==="bar"?"over":"neutral"),neutral=grip==="neutral",one=!!o.one,alt=!!o.alt,w=o.w??(tool==="v"||tool==="rope"?.09:tool==="bar"?grip==="under"?.23:.36:.245),we=o.wEnd??(tool==="rope"?.19:w);
 const high=o.el!=null?o.el>105:(o.from?.[1]??0)>1.5,lean=o.lean??(base==="stand"?16:0),el=o.el??(high?122:84),E=o.end??(neutral||grip==="under"?[we,-.04,high?.17:.18] as V3:[we,.09,.17] as V3);
 const elbow:V3=o.elbow??(grip==="over"?[1,-.45,-1]:[.24,-.55,-1]),palm=(g:Grip):V3=>g==="neutral"?[-1,0,0]:g==="over"?[0,-1,0]:[0,1,0];
 const pose=(end:boolean)=>{
 const h=(e:boolean)=>byChest(e?E:far(w,el,5),o.turn?[-.5,e?1:-1,0]:palm(grip),elbow,o.turn?[e?1:-1,.5,0]:neutral?e?[0,1,high?-.3:0]:square(el):"x");
 const p:Partial<Pose>={arms:one||alt?{l:h(end),r:alt?h(false):base==="seat"||base==="floor"?onThigh(.26,base==="floor"?.16:.572):free()}:h(end),reach:one||alt?{l:end?-12:5,r:4}:end?-12:5,lean,...o.twist?{twist:o.twist[end?1:0]}:{},...o.more};
 return base==="kneel"?kneeling({...p,pelvis:[0,.54,0]}):base==="stand"?standing({...p,bend:o.bend??24,legs:foot(.18,8)}):base==="squat"?standing({...p,bend:o.bend??100,legs:foot(.19,16)}):base==="floor"?seated(.012,{...p,legs:{hip:[96,7,0],knee:16,ankle:-2}}):seated(.43,{...p,legs:tool==="lever"?foot(.14,6,.64):foot(.13,4,.70,{foot:[.13,.13,.70],tip:-38})});};
 const props:Prop[]=base==="kneel"?[{type:"pad",size:[.55,.035,.68],pos:[0,.0175,-.21]}]:base==="floor"?[{type:"mat",z:.3}]:base==="seat"?tool==="lever"?[seat]:[seat,...footplate]:[];
 const from:V3=o.from??[tool==="handle"||tool==="band"?w:0,high?1.98:base==="stand"?.94:base==="floor"?.32:.8,1.35];
 if(tool==="lever"){
 const p:V3=o.from??(high?[.31,.5,1.05]:[.31,.165,.68]);
 props.push(...one?[{type:"lever",pivot:p,to:"hands",side:"l"} as Prop,rod([-p[0],p[1],p[2]],[-w,high?1.33:1.045,high?.40:.53],.018)]:[{type:"lever",pivot:p,to:"hands"} as Prop],{type:"pad",size:[.25,.25,.07],pos:[0,.9,.154]},rod([0,.9,.16],[0,0,.36]));
 for(const x of [-p[0],p[0]])props.push(rod([x,p[1],p[2]],[x,0,p[2]+.1]));
 }else if(tool==="band")props.push({type:"band",from,side:one?"l":undefined});
 else props.push({type:"cable",from,grip:tool,width:o.bar??(grip==="under"?.6:.9),side:one?"l":undefined});
 return {...title(name),area:"back",gear:[tool==="lever"?"machine":tool==="band"?"band":"cable"],main:o.main??["upper-back","lats"],help:o.twist?["obliques","rear-delts","biceps"]:["rear-delts","biceps"],a:pose(false),b:pose(true),props:[...props,...o.props??[]],tempo:alt?"alt":"slow",view:o.view??{az:120},
 steps:rowSteps(...(o.first??["Face à la résistance, bras longs, ventre serré et nuque dans l’axe.","Face the resistance with arms long, core braced and neck neutral."] as [string,string]))};
}

/* ---------- Rows under a bar ---------- */
export type Under={rings?:boolean;grip?:Grip;w?:number;straight?:boolean;raised?:boolean};
export function inverted(name:Name,o:Under={}):Exercise {
 const under=o.grip==="under",w=o.w??(under?.21:.28),K:V3=[0,.49,.55],long=o.straight||o.raised;
 // the body turns around the knees (or the heels) as one straight piece; s = slope
 const H:V3=[0,o.raised?.515:.11,.88],bar:V3=o.raised?[0,.945,-.27]:o.straight?[0,.80,-.12]:[0,1.035,-.007];
 const pose=(top:boolean):Pose=>{const s=o.raised?top?11.5:-6:long?top?27:9:top?34:1.5,L=long?.88:.43,C=long?H:K;
 return {lean:-90+s,pelvis:[0,C[1]+L*Math.sin(s*RAD)+(long?0:.03),C[2]-L*Math.cos(s*RAD)],neck:[0,0],reach:top?-12:5,
 legs:long?{hip:[0,3,0],knee:2,ankle:o.raised?18:8}:foot(.12,4,.65),arms:{hand:[w,bar[1],bar[2]],bar:o.rings?"z":"x",palm:o.rings?[-1,0,0]:[0,0,under?-1:1],elbow:[under?.3:.7,-.8,-1]}};};
 const props:Prop[]=[o.rings?{type:"rings"}:{type:"pullup",y:bar[1],z:bar[2]}];
 if(o.raised)props.push({type:"bench",turn:90,pos:[0,0,.86]});
 return {...title(name),area:"back",gear:["bodyweight",o.rings?"rings":"pullup-bar",...o.raised?["bench" as Gear]:[]],main:["upper-back","lats"],help:["biceps","rear-delts","abs"],a:pose(false),b:pose(true),props,view:{az:62},
 steps:long?rowSteps(o.raised?"Talons sur un banc, corps droit sous la barre, bras tendus.":"Talons au sol, jambes tendues, corps droit sous la barre.",o.raised?"Heels on a bench, body straight under the bar, arms long.":"Heels on the floor, legs straight, body in one line under the bar.","À éviter : laisser tomber les hanches.","Avoid: letting your hips drop."):rowSteps("Pieds à plat, genoux fléchis, aligne les épaules, les hanches et les genoux.","Plant your feet with knees bent and line up shoulders, hips and knees.")};
}

/* ---------- Straight-arm pulls and pullovers ---------- */
export function sweep(name:Name,style="bar"):Exercise {
 const rope=style==="rope",band=style==="band",one=style==="one",tall=style==="upright";
 const pose=(start:boolean)=>{
 const h:Arm={shoulder:[start?tall?112:130:tall?12:20,0,0],elbow:12,grip:rope||one?90:180,...(!rope&&!one?{bar:"x",width:.23} as const:{})};
 return hinged(tall?9:28,tall?10:18,{arms:one?{l:h,r:free()}:h});};
 return {...title(name),area:"back",gear:[band?"band":"cable"],main:["lats"],help:["triceps","chest"],a:pose(true),b:pose(false),view:{az:75},
 props:band?[{type:"band",from:[.23,2,1.15]}]:[{type:"cable",grip:one?"handle":rope?"rope":"bar",from:[one?.2:0,2.1,1.18],side:one?"l":undefined,width:.62}],
 steps:tall?say("Debout bien droit face à la poulie haute, bras presque tendus à hauteur du visage.|Pousse la barre vers les cuisses en arc de cercle, buste immobile.|Remonte lentement jusqu’à hauteur du visage.|À éviter : te pencher sur la barre ou plier les coudes.","Stand tall facing the high pulley, arms nearly straight at face height.|Push the bar down to your thighs in an arc, torso still.|Return slowly to face height.|Avoid: leaning onto the bar or bending your elbows."):{fr:["Face au point haut, incline le buste et fléchis à peine les coudes.","Décris un arc vers les hanches sans modifier l’angle des coudes.","Remonte lentement dans une amplitude confortable.","À éviter : creuser les lombaires."],
 en:["Face the high anchor, hinge forward and soften your elbows.","Sweep toward the hips without changing the elbow angle.","Return slowly through a comfortable range.","Avoid: arching your lower back."]}};
}
export function inclineSweep():Exercise {
 const pose=(start:boolean):Pose=>({pelvis:[0,.64,0],lean:55,neck:[-5,-5],legs:foot(.24,8,-.745,{tip:43}),arms:{shoulder:[start?141:32,0,0],elbow:13,grip:180,bar:"x",width:.24}});
 return {...title(["cable-incline-pushdown","Tirage bras tendus sur banc incliné","Cable incline pushdown"]),area:"back",gear:["bench","cable"],main:["lats"],help:["triceps"],a:pose(true),b:pose(false),view:{az:115},
 props:[{type:"pad",size:[.275,.085,.59],pos:[0,.67,.29],tilt:-35},{type:"rod",from:[0,0,.08],to:[0,.54,.08]},{type:"cable",from:[.28,1.98,1.45],grip:"handle"}],
 steps:{fr:["Pose la poitrine sur le banc, face à la poulie.","Décris un arc vers les hanches, bras presque tendus.","Remonte les poignées doucement.","À éviter : pousser avec les triceps."],en:["Rest your chest against the bench facing the pulley.","Sweep toward the hips with nearly straight arms.","Return the handles slowly.","Avoid: turning the pull into an elbow extension."]}};
}

/* ---------- Lower back ---------- */
export const extensionSteps={
 fr:["Place les hanches en appui et garde la nuque longue.","Relève doucement la poitrine en serrant les fessiers.","Redescends en contrôlant le buste.","À éviter : chercher à monter le plus haut possible."],
 en:["Support your hips and keep your neck long.","Gently lift your chest and squeeze your glutes.","Lower the torso under control.","Avoid: straining for extra height."]};
export function extension(name:Name,floor=false,short=false):Exercise {
 const pose=(top:boolean):Pose=>floor?prone(.008,{spine:top?[-9,-8]:[-2,-1],neck:[-7,-6],legs:{hip:[top&&!short?-12:0,6,0],knee:3,ankle:65},
 arms:short?{shoulder:top?[27,140,0]:[12,104,0],elbow:5,grip:90,open:true}:{shoulder:[top?178:177,0,0],elbow:5,grip:90,open:true}}):
 {pelvis:[0,.9,0],lean:top?90:133,neck:[0,0],legs:{hip:[top?0:43,4,0],knee:3,ankle:10},arms:crossed};
 return {...title(name),area:"back",gear:floor?["bodyweight"]:["bench"],main:["lower-back","glutes"],help:["hamstrings"],a:pose(false),b:pose(true),view:{az:72},
 props:floor?[{type:"mat"}]:[{type:"pad",size:[.43,.14,.38],pos:[0,.73,-.215]},{type:"pad",size:[.46,.11,.14],pos:[0,1.025,-.77]},
 {type:"rod",from:[0,0,-.22],to:[0,.7,-.22]},{type:"rod",from:[0,0,-.77],to:[0,1.01,-.77]},{type:"rod",from:[0,.03,-.9],to:[0,.03,.2]}],steps:extensionSteps};
}
export function morning(sit:boolean):Exercise {
 const pose=(lean:number)=>{
 const p:Partial<Pose>={lean,arms:byChest([.385,.264,-.098],[0,-.25,1],[.35,-1,-.35]),reach:-10,spine:[-3,-2]};
 return sit?seated(.43,{...p,legs:foot(.33,25,.35)}):hinged(lean,7,p);};
 return {...title(sit?["barbell-seated-good-morning","Good morning assis","Seated good morning"]:["barbell-stiff-leg-good-morning","Good morning jambes quasi tendues","Stiff-leg barbell good morning"]),area:"back",gear:sit?["barbell","bench"]:["barbell"],main:["lower-back","hamstrings"],help:["glutes"],up:false,a:pose(6),b:pose(sit?54:69),
 props:[{type:"barbell",at:"back",plates:"small"},...sit?[seat]:[]],view:{az:65},
 steps:{fr:["Pose la barre sur tes trapèzes et gaine le ventre.","Bascule depuis les hanches, dos droit.","Redresse le buste en poussant les pieds dans le sol.","À éviter : arrondir les lombaires."],
 en:["Rest the bar across your traps and brace.","Fold at your hips with a flat back.","Press through your feet as you return upright.","Avoid: rounding the lower back."]}};
}
export type BallOpt={arms?:Sides2;legs?:Leg;props?:Prop[];gear?:Gear[];twist?:number;help?:Muscle[];tempo?:Exercise["tempo"];steps?:Exercise["steps"];first?:[string,string]};
type Sides2=Pose["arms"];
export function ballExtension(name:Name,o:BallOpt={}):Exercise {
 const pose=(top:boolean):Pose=>({pelvis:[0,top?.724:.755,top?.062:0],lean:top?46:71,neck:[-4,-4],legs:o.legs??foot(.315,7,-.595,{tip:43}),...o.twist&&top?{twist:o.twist}:{},arms:o.arms??crossed});
 return {...title(name),area:"back",gear:["ball",...o.gear??[]],main:["lower-back","glutes"],help:o.help??["hamstrings"],a:pose(false),b:pose(true),tempo:o.tempo??"slow",props:[{type:"ball",pos:[0,0,.262]},...o.props??[]],view:{az:76},
 steps:o.steps??(o.first?{fr:[o.first[0],...extensionSteps.fr.slice(1)],en:[o.first[1],...extensionSteps.en.slice(1)]}:extensionSteps)};
}

/* ---------- Chest on a bench ---------- */
export type SupOpt={shrug?:"back"|"up";tool?:"dumbbells"|"barbell"|"lever"|"handle"|"rope";flat?:boolean;grip?:Grip;w?:number;one?:boolean;end?:V3;elbow?:V3;view?:Exercise["view"];steps?:Exercise["steps"];pivot?:V3;main?:Muscle[];help?:Muscle[];tip?:number};
export function supported(name:Name,o:SupOpt={}):Exercise {
 const flatBench=!!o.flat,tool=o.tool??"dumbbells",bar=tool==="barbell",grip=o.grip??(bar?"over":"neutral"),neutral=grip==="neutral",tip=o.tip??0,c=flatBench?90+tip:55,w=o.w??(grip==="under"?.25:flatBench||bar?.34:.29),one=!!o.one;
 const palm:V3=neutral?[-1,0,0]:grip==="under"?[0,1,.4]:[0,-1,-.4],elbow:V3=o.elbow??(neutral||grip==="under"?[.25,-.4,-1]:[.6,-.4,-1]),el=tool==="handle"||tool==="rope"?72:c;
 const hand=(top:boolean):Arm=>o.shrug?{shoulder:[c+1,7,0],elbow:8,grip:90}:byChest(top?o.end??[w,flatBench?.07:-.04,flatBench?.235:.21]:far(w,el,6),palm,elbow,neutral?level(c):"x");
 const pose=(top:boolean):Pose=>({pelvis:[0,flatBench?.86+tip*.004:.64,0],lean:c,neck:[-5,-5],reach:one?{l:top?-12:6,r:4}:o.shrug==="up"?2:top?-12:6,...o.shrug==="up"?{shrug:top?16:-4}:{},
 legs:flatBench?{hip:[0,4,0],knee:5,ankle:30}:foot(.24,8,-.745,{tip:43}),arms:one?{l:hand(top),r:{hand:[.165,.44,.245],palm:[-1,0,0],bar:[0,1,.75],elbow:[1,-.3,-1]}}:hand(top)});
 const props:Prop[]=tip?[{type:"pad",size:[.28,.07,1.42],pos:[0,.826,-.191],tilt:tip},rod([0,0,-.69],[0,.95,-.69]),rod([0,0,.14],[0,.72,.14])]:flatBench?[{type:"pad",size:[.28,.07,1.42],pos:[0,.72,-.16]},rod([0,0,-.69],[0,.7,-.69]),rod([0,0,.14],[0,.7,.14])]:[{type:"pad",size:[.275,.085,.59],pos:[0,.67,.29],tilt:-35},rod([0,0,.12],[0,.56,.12])];
 if(tool==="lever"){const p=o.pivot??[.32,.08,-.63];props.push({type:"lever",pivot:p,to:"hands"});for(const x of [-p[0],p[0]])props.push(rod([x,0,p[2]],[x,p[1],p[2]]));}
 else if(tool==="handle"||tool==="rope")props.push({type:"cable",grip:tool,from:[tool==="rope"?0:w,.32,1.5]});
 else props.push(bar?{type:"barbell",plates:"small"}:{type:"dumbbells",side:one?"l":undefined});
 return {...title(name),area:"back",gear:tool==="lever"?["machine"]:["bench",bar?"barbell":tool==="dumbbells"?"dumbbell":"cable"],main:o.main??(o.shrug?["upper-back","traps"]:["upper-back","lats"]),help:o.help??(o.shrug?["rear-delts"]:["rear-delts","biceps"]),a:pose(false),b:pose(true),props,view:o.view??{az:120},
 steps:o.steps??(o.shrug?{fr:["Poitrine en appui, laisse pendre les bras.","Rapproche les omoplates sans plier les coudes.","Relâche lentement.","À éviter : décoller le buste."],en:["Rest your chest on the pad and let your arms hang.","Draw shoulder blades together without bending the elbows.","Release slowly.","Avoid: lifting your chest."]}:rowSteps("Pose la poitrine sur le banc, nuque dans l’axe.","Support your chest on the bench and keep your neck neutral."))};
}

/* ---------- Pulls from the floor ---------- */
export function rack(band=false):Exercise {
 const props:Prop[]=[{type:"barbell"}];
 for(const x of [-.53,.53])props.push({type:"box",size:[.15,.506,.52],pos:[x,0,.04]});
 if(band)props.push({type:"band",from:[.35,.03,.03]});
 return {...title(band?["barbell-band-rack-pull","Tirage partiel avec élastiques","Rack pull with bands"]:["barbell-rack-pull","Soulevé de terre partiel","Rack pull"]),area:"back",gear:band?["barbell","band"]:["barbell"],main:["lower-back","glutes"],help:["hamstrings","forearms","traps"],
 a:hinged(61,38,{arms:along(.28,.025)}),b:hinged(4,6,{arms:along(.28,.025)}),props,view:{az:54},
 steps:{fr:["Barre sur les supports près des genoux, dos plat.","Pousse dans les pieds et redresse les hanches.","Repose la barre en reculant les hanches.","À éviter : te pencher en arrière en haut."],en:["Start with the bar on supports near knee level and your back flat.","Drive through the feet and extend your hips.","Hinge back to set the bar down.","Avoid: leaning back at the top."]}};
}
export function deadlift(name:Name,style:string):Exercise {
 const deficit=style==="deficit",reverse=style==="reverse";
 const pose=(top:boolean)=>hinged(top?4:64,top?6:deficit?106:93,{arms:along(.26,.021),legs:foot(.12,6,-.045,{foot:[.12,deficit?.04:0,-.045]})});
 const props:Prop[]=[{type:"barbell"}];
 if(deficit)props.push({type:"box",size:[.62,.04,.48],pos:[0,0,0]});
 else {
 if(reverse){
 props.push({type:"rod",from:[-1.18,2.14,.08],to:[1.18,2.14,.08]});
 for(const x of [-1.18,1.18])props.push({type:"rod",from:[x,0,.08],to:[x,2.14,.08]});
 }
 props.push({type:"band",from:[reverse?.46:.34,reverse?2.14:.015,.08]});
 }
 return {...title(name),area:"back",gear:deficit?["barbell","box"]:["barbell","band"],main:["glutes","lower-back"],help:["hamstrings","quads","forearms"],a:pose(false),b:pose(true),props,view:{az:53},
 steps:{fr:[deficit?"Sur une plateforme basse et stable, saisis la barre près des tibias.":"Vérifie les ancrages des élastiques et place la barre près des tibias.","Gaine le ventre, pousse le sol et redresse les hanches.","Recule les hanches puis plie les genoux pour reposer la barre.","À éviter : arrondir le dos ou tirer avec les bras."],
 en:[deficit?"Stand on a low stable platform with the bar close to your shins.":"Check the band anchors and bring the bar close to your shins.","Brace, push through the floor and extend your hips.","Hinge back, then bend your knees to set down the bar.","Avoid: rounding the back or pulling with bent arms."]}};
}

/* ---------- Other rows ---------- */
export function renegade(kb=false):Exercise {
 const pose=(end:boolean)=>{
 const h:Arm={hand:[.25,kb?.27:.052,.58],bar:"z",palm:[-1,0,0],elbow:[.24,-1,-1]};
 return plank(kb?32.8:23.2,{arms:{l:end?{...h,hand:[.3,kb?.54:.408,.37]}:h,r:h}}, {w:.22});};
 return {...title(kb?["kettlebell-renegade-row","Rowing en planche avec kettlebells","Alternating renegade row"]:["dumbbell-renegade-row","Rowing en planche avec haltères","Dumbbell renegade row"]),area:"back",gear:[kb?"kettlebell":"dumbbell"],main:["lats","upper-back"],help:["abs","obliques","biceps"],a:pose(false),b:pose(true),tempo:"alt",props:kb?[{type:"kettlebell"},{type:"pad",size:[.8,.026,.44],pos:[0,.013,.58]}]:[{type:"dumbbells"}],view:{az:55},
 steps:{fr:["En planche, pieds écartés, mains sur des charges stables.","Tire un coude vers la hanche sans tourner le bassin.","Repose doucement et change de bras.","À éviter : laisser tomber le ventre."],en:["Set up in a wide-foot plank on stable weights.","Row one elbow toward the hip without rotating the pelvis.","Set down gently and switch sides.","Avoid: letting the belly sag."]}};
}
export function bracedRow():Exercise {
 const pose=(top:boolean):Pose=>({lean:79,pelvis:[0,.895,0],neck:[-5,-5],legs:{l:foot(.26,10,-.18),r:{hip:[79,5,0],knee:90,ankle:62}},
 arms:{l:byChest(top?[.31,-.055,.205]:far(.29,79,5),[-1,0,0],[.28,-.35,-1],level(79)),r:flat(.19,.46,.43)},reach:{l:top?-12:5,r:4}});
 return {...title(["dumbbell-bench-row","Rowing à un bras sur banc","Bench-supported one-arm dumbbell row","rowing bûcheron"]),area:"back",gear:["bench","dumbbell"],main:["lats","upper-back"],help:["biceps","rear-delts"],a:pose(false),b:pose(true),props:[{type:"bench",pos:[-.18,0,.03]},{type:"dumbbells",side:"l"}],view:{az:76},
 steps:rowSteps("Pose une main et le genou du même côté sur le banc. Garde le dos plat.","Brace one hand and the same-side knee on the bench. Keep your back flat.")};
}
export function landmine(name:Name,style:"wide"|"one"|"v"="wide",machine=false):Exercise {
 const one=style==="one",v=style==="v",x=one?.393:0;
 const pose=(top:boolean)=>hinged(62,34,{legs:foot(.25,15),reach:top?one?{l:-11,r:4}:-11:4,
 arms:one?{l:{hand:[.393,top?.81:.545,top?.064:.17],bar:"z",palm:[-1,0,0],elbow:[.45,-.5,-1]},r:brace(.63,-.02,.21)}:
 v?{hand:[.055,top?.81:.50,top?.05:.17],bar:[0,.2,1],palm:[-1,0,0],elbow:[.3,-.55,-1]}:{hand:[.106,top?.81:.49,top?.05:.17],bar:"x",palm:[0,-1,-.4],elbow:[.24,-.55,-1]}});
 const props:Prop[]=machine?[rod([x,.20,-1.25],one?"handL":"hands",.026),rod([x-.17,.20,-1.25],[x+.17,.20,-1.25],.022),...[-.17,.17].map(d=>rod([x+d,0,-1.25],[x+d,.20,-1.25],.024)),...[-.47,.47].map(d=>rod([d,.02,-1.25],[d,.02,.5],.02)),rod([-.47,.02,-1.25],[.47,.02,-1.25]),rod([-.47,.02,.5],[.47,.02,.5])]:[{type:"rod",from:[x,.055,-1.47],to:one?"handL":"hands",r:.023},{type:"box",size:[.27,.09,.19],pos:[x,0,-1.47]}];
 if(!one)props.push({type:"rod",from:"handL",to:"handR",r:.015});
 return {...title(name),area:"back",gear:[machine?"machine":"barbell"],main:["lats","upper-back"],help:["biceps","lower-back"],a:pose(false),b:pose(true),props,view:{az:58},
 steps:machine?rowSteps("Debout sur la machine, bras du levier entre les pieds, hanches reculées et dos plat.","Stand on the machine over the lever arm, hips back and back flat."):rowSteps("Bloque une extrémité de la barre au sol. Penche le buste en reculant les hanches.","Secure one end of the bar at floor level. Push your hips back and hinge forward.")};
}
