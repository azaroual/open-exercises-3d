// More back exercises: other grips, tools and supports, built with the same blocks as back.ts.
import type { Arm, Exercise, Gear, Leg, Muscle, Pose, Prop, V3 } from "../types.ts";
import { byChest, flat, foot, hanging, kneeling, seated, standing, supine } from "../postures.ts";
import { extra } from "./extra.ts";
import { advancedChin, belt, chin, far, film, free, hangFrom, inverted, landmine, type Name, pulldown, rod, row, rowSteps, say, seatedRow, seat, square, supported, sweep, thighPad, title } from "./back-kit.ts";

const make=(name:Name,gear:Gear[],main:Muscle[],help:Muscle[],fr:string,en:string,more:Partial<Exercise>):Exercise=>({...title(name),area:"back",gear,main,help,steps:say(fr,en),...more});
const Y=2.25,bar:Prop={type:"pullup",y:Y};

/* ---------- Pull-ups ---------- */
const midway=hanging(Y,.30,.86,{lean:-5,spine:[-3,-5],reach:-7});
const behind=(top:boolean,w=.41):Pose=>({...hanging(Y,w),pelvis:[0,top?1.745:1.155,top?.045:.06],lean:top?13:5,spine:[0,0],neck:top?[16,12]:[6,6],reach:top?-14:0,arms:{hand:[w,Y,0],bar:"x",palm:[0,0,1],elbow:[1,-1,top?-.15:.05]}});
const archer=(top:boolean):Pose=>({...hanging(Y,.5),pelvis:[top?.18:0,top?1.50:1.245,-.03],lean:top?-8:0,reach:top?{l:-12,r:0}:0,arms:{l:{hand:[.5,Y,0],bar:"x",palm:[0,0,1],elbow:[1,-1,.1]},r:{hand:[.5,Y,0],bar:"x",palm:[0,0,1],elbow:[.3,-1,-.2]}}});
const tall=(w=.30):Pose=>hanging(Y,w,w>.38?1.095:1.12),over=(w=.30):Pose=>hanging(Y,w,.60,{lean:-8,spine:[-4,-8],reach:-14});
/** Counterweight machine: the platform rises with the body. */
function assisted(name:Name,stand:boolean,grip:"over"|"under"|"neutral"):Exercise {
 const w=grip==="neutral"?.13:grip==="under"?.19:.30,legs:Leg=stand?{hip:[2,2,0],knee:3,ankle:0}:{hip:[4,3,0],knee:92,ankle:45};
 return chin(name,w,{grip,low:grip==="over"?1.13:1.158,more:{legs},gear:["machine","pullup-bar"],view:{az:62},props:[
  {type:"pad",on:stand?"shinL":"pelvis",size:[stand?.42:.46,.06,.36],pos:stand?[0,-.03,.03]:[0,.42,-.10]},
  rod([0,0,.86],[0,stand?.52:1.0,.86],.035),rod([0,stand?.50:.98,.86],stand?"feet":"shinL",.018),...stand?[]:[rod([0,.98,.86],"shinR",.018)]],
  first:stand?["Pieds sur la plateforme, corps droit, bras tendus sous la barre.","Stand on the platform with your body straight and arms long under the bar."]:["Genoux sur le coussin, corps droit, bras tendus sous la barre.","Kneel on the pad with your body straight and arms long under the bar."]});
}
const muscleUp=extra.find(e=>e.id==="muscle-up")!;
const scapDip=(up:boolean):Pose=>({pelvis:[0,up?1.198:1.142,0],lean:4,shrug:up?-13:14,legs:{hip:[6,3,0],knee:70,ankle:35},arms:{hand:[.28,1.04,0],bar:"z",palm:[-1,0,0],elbow:[.4,0,-1]}});
const lever=(d:number,tuck=0):Pose=>hangFrom([.22,Y,0],177-124*d,-87*d,{palm:[0,0,1],elbow:[1,-.2,-.2]},{legs:{hip:[2+tuck,3,0],knee:4+tuck,ankle:50}});
/** Tuck, roll back between the arms, then let the legs hang down behind. */
const cat=(t:number):Pose=>{const L=-252*t,k=Math.sin(Math.PI*Math.min(1,t*1.05))**.7,end=Math.max(0,(t-.7)/.3);return hangFrom([.21,Y,0],178+L,L,{palm:[0,0,1],elbow:[1,-.1,-.1]},{legs:{hip:[4+112*k+62*end*end,3,0],knee:6+116*k,ankle:40}});};

/** Pullover machine: elbows against pads that turn around the shoulders. */
const pulloverMachine=(up:boolean):Pose=>seated(.43,{lean:-6,legs:foot(.16,10,.42),shrug:up?6:0,arms:{shoulder:[up?158:28,0,0],elbow:92,grip:180,bar:"x",width:.18}});
const elbowPads=(["L","R"] as const).flatMap((s,i):Prop[]=>{const m=i?-1:1;return [{type:"pad",on:"uarm"+s,size:[.10,.10,.06],pos:[m*.40,1.236,-.085]},rod([m*.42,1.10,-.07],"farm"+s,.02),rod([m*.42,1.10,-.07],[m*.42,0,-.07],.026)];});

/** Paddle stroke: the rope goes from high in front to one hip, arms almost straight. */
const kayak=(end:boolean):Pose=>kneeling({pelvis:[0,.54,0],lean:10,twist:end?24:0,reach:end?-4:6,legs:{hip:[10,5,0],knee:90,ankle:62},
 arms:end?{l:byChest([.25,-.24,.24],[-1,0,0],[.6,-.5,-1],[0,.4,.9]),r:byChest([-.07,-.14,.33],[-1,0,0],[.8,-.6,-.3],[0,.6,1])}:byChest([.10,.47,.55],[-1,0,0],[.7,-.8,-.3],[0,.88,-.42])});

/** Explosive muscle-up with a swing: arch, hollow, then over the bar. */
const swing=(el:number,lean:number,hip:number,bow:number):Pose=>hangFrom([.27,Y,0],el,lean,{palm:[0,0,1],elbow:[.7,-.6,.1]},{spine:[bow,bow],legs:{hip:[hip,3,0],knee:hip<0?22:6,ankle:45}});
const mu=(t:number):Pose=>muscleUp.pose!(0,t);
/** Rings muscle-up: the body stays between the hands. */
const ringArm=(elbow:V3):Arm=>({hand:[.21,Y,0],bar:"z",palm:[-1,0,0],elbow});
const ringUp:Pose[]=[hanging(Y,.21,1.13,{arms:ringArm([.7,-.6,.1])}),
 {...hanging(Y,.21,.60,{pelvis:[0,Y-.60,-.12],lean:-14,reach:-10}),arms:ringArm([.6,-1,-.2]),legs:{hip:[22,3,0],knee:20,ankle:40}},
 {pelvis:[0,Y-.43,-.43],lean:24,spine:[4,5],legs:{hip:[34,3,0],knee:24,ankle:40},arms:ringArm([.45,-.25,-1])},
 {pelvis:[0,Y-.20,-.20],lean:36,spine:[3,4],legs:{hip:[30,3,0],knee:24,ankle:40},arms:ringArm([.35,.1,-1])},
 {pelvis:[0,Y+.11,-.06],lean:9,legs:{hip:[8,3,0],knee:12,ankle:40},arms:ringArm([.45,-.3,-1])}];
const ringMuscleUp=(id:Name,gear:Gear[],props:Prop[],fr:string,en:string):Exercise=>make(id,gear,["lats","triceps"],["chest","biceps","abs","upper-back"],
 fr+"|Tire les anneaux vers le bas de la poitrine, puis avance le buste au-dessus des mains.|Pousse jusqu’aux bras tendus, puis redescends par le même chemin.|À éviter : écarter les coudes ou te jeter vers le haut.",
 en+"|Pull the rings to your lower chest, then bring your torso over your hands.|Press to straight arms, then lower the same way.|Avoid: flaring your elbows or throwing yourself up.",
 {props:[{type:"rings"},...props],view:{az:60},...film(5.6,[0,ringUp[0]],[.08,ringUp[0]],[.28,ringUp[1]],[.37,ringUp[2]],[.43,ringUp[3]],[.54,ringUp[4]],[.64,ringUp[4]],[.74,ringUp[3]],[.80,ringUp[2]],[.87,ringUp[1]],[1,ringUp[0]])});
/** Two handles from a long overhead stretch down to the ribs, palms turning in. */
const fullRange=(end:boolean):Pose=>seated(.43,{lean:end?-14:4,shrug:end?-4:14,reach:end?-10:6,arms:end?byChest([.27,.11,.15],[-1,0,0],[.4,-1,-.35],[0,-.55,.83]):byChest(far(.12,160,5,.612,14),[-.4,0,1],[1,-1,.2],[1,0,.4])});

/** Body leaning back as one straight piece around the ankles; s = slope of the body from the floor. Feet flat, or on the heels when the slope is low. */
const leaning=(s:number,z:number,arms:Pose["arms"],p:Partial<Pose>={},heels=false):Pose=>{const R=Math.PI/180,L=.848,y=heels?.133:.085;return {pelvis:[0,y+L*Math.sin(s*R),z-L*Math.cos(s*R)],lean:s-90,neck:[0,0],spine:[0,0],reach:4,legs:heels?{hip:[0,3,0],knee:2,ankle:4}:foot(.13,6,z),arms,...p};};
/** Standing row on two uprights (or on one post, hands close together). */
const POST=.30;
function frameRow(name:Name,o:{w?:number;one?:boolean;squat?:boolean;post?:boolean},fr:string,en:string):Exercise {
 const w=o.w??POST,y=o.squat?.98:1.20,h:Arm={hand:[w,y,.10],bar:"y",palm:[-1,0,0],elbow:[.45,-.8,-.6]};
 const at=(d:number):Arm=>({...h,hand:[w,y+d,.10]}),pose=(end:boolean):Pose=>{const arms:Pose["arms"]=o.one?{l:h,r:free()}:o.post?{l:at(.055),r:at(-.055)}:h,reach=o.one?{l:end?-12:5,r:2}:end?-12:5;
  return o.squat?{pelvis:[0,end?.56:.53,end?-.27:-.48],lean:end?10:-1,spine:[-2,-2],neck:[0,0],reach,legs:foot(.15,14,-.045),arms}:leaning(end?85:71.5,-.05,arms,{reach});};
 return make(name,["bodyweight"],["upper-back","lats"],["biceps","rear-delts","forearms",...o.squat?["quads" as Muscle]:[]],fr,en,{a:pose(false),b:pose(true),view:{az:55},
  props:(o.post?[0]:o.one?[w]:[-w,w]).flatMap((x):Prop[]=>[rod([x,0,.10],[x,2.1,.10],.02)]).concat(o.post||o.one?[]:[rod([-w,2.1,.10],[w,2.1,.10],.02)],(o.post?[0]:o.one?[w]:[-w,w]).map((x):Prop=>({type:"pad",size:[.14,.02,.24],pos:[x,.01,.10]})))});
}
/** Straps from a high point: the body leans back on the heels. */
const strapRow=(end:boolean):Pose=>leaning(end?56:40,.88,byChest(end?[.20,.045,.17]:far(.17,96,5),[-1,0,0],[.35,-.7,-1],end?[0,1,.2]:square(96)),{reach:end?-12:5},true);
/** Straight body going down hand over hand along a rope, feet on a box. */
const ROPE:V3=[0,2.75,.30];
const handOver=(t:number):Pose=>{
 const d=.5-.5*Math.cos(2*Math.PI*t),s=80-58*d,R=Math.PI/180,base=leaning(s,0,free(),{},true),sh:V3=[0,.45+.065+1.38*Math.sin(s*R),-1.38*Math.cos(s*R)];
 const u:V3=[0,ROPE[1]-sh[1],ROPE[2]-sh[2]],n=Math.hypot(u[1],u[2]),a=.13*Math.sin(8*Math.PI*t),at=(k:number):V3=>[k*.014,sh[1]+u[1]/n*(.44+k*a),sh[2]+u[2]/n*(.44+k*a)];
 const C=Math.cos(45*R),S=Math.sin(45*R);// the rope crosses the palm at an angle
 const h=(k:number):Arm=>({hand:[.014,at(k)[1],at(k)[2]],bar:[0,u[1]/n*C+u[2]/n*S,u[2]/n*C-u[1]/n*S],palm:[-1,0,0],elbow:[.8,-.8,-.4]});
 return {...base,pelvis:[0,(base.pelvis as V3)[1]+.45,(base.pelvis as V3)[2]],arms:{l:h(1),r:h(-1)}};};
/** On the back, elbows on the floor: they push to lift the chest. */
const elbowPush=(up:boolean):Pose=>supine(0,{pelvis:[0,.112,.25],lean:up?-75:-90,spine:up?[0,0]:[-2,1],neck:[0,0],reach:up?-14:0,arms:{hand:[up?.415:.46,.365,-.205],palm:[-1,0,.1],elbow:[.3,-.12,-1]}});
/** Drawing a bow: one arm long in front, the other elbow pulls back. */
const bow=(draw:boolean):Pose=>standing({legs:foot(.17,10),twist:draw?52:0,neck:[0,0],reach:draw?{l:-14,r:5}:4,arms:draw?{l:byChest([.20,.24,.20],[-1,0,0],[1,-.3,-.8],[0,1,0]),r:byChest([.13,.27,.655],[-1,0,.1],[.5,-1,0],[0,1,.1])}:{l:byChest([.05,.26,.60],[-1,0,0],[.8,-.6,0],[0,1,0]),r:byChest([.05,.26,.60],[-1,0,0],[.8,-.6,0],[0,1,0])}});
/** Side plank, the free arm opens a dumbbell from in front of the chest to the ceiling. */
const sideFly=(open:boolean):Pose=>({pelvis:[0,.512,0],roll:64.6,legs:{hip:[0,0,0],knee:3},arms:{l:flat(.51,0),r:{shoulder:[84,open?92:-14,0],elbow:12,grip:90}},reach:{l:0,r:open?-8:6}});

const PULLED="Pose la poitrine sur le banc incliné, bras tendus, nuque dans l’axe.",PULLEN="Rest your chest on the incline bench, arms long, neck in line.";
/** Shrug machine without handles: the pads lie under the forearms. */
const forearmShrug=(up:boolean):Pose=>standing({lean:3,bend:4,legs:foot(.13,8),shrug:up?19:-5,arms:{shoulder:[8,50,0],elbow:88,grip:90,open:true}});
const forearmPads=(["L","R"] as const).flatMap((s,i):Prop[]=>{const m=i?-1:1;return [{type:"pad",on:"farm"+s,size:[.13,.13,.05],pos:[m*.478,1.166,-.088]},rod([m*.27,.86,-.74],"farm"+s,.022),rod([m*.27,.86,-.74],[m*.27,0,-.74],.026)];});

export const list: Exercise[] = [
  chin(["narrow-pull-up","Traction pronation largeur d’épaules","Shoulder-width pull-up","traction serrée pronation","close-grip pull-up"],.19,{grip:"over"}),
  chin(["close-chin-up","Traction supination serrée","Close-grip chin-up","chin-up prise serrée"],.10,{grip:"under"}),
  chin(["neutral-shoulder-width-pull-up","Traction prise neutre largeur d’épaules","Neutral-grip pull-up","traction prise marteau","hammer-grip pull-up"],.24,{grip:"neutral",first:["Saisis les poignées parallèles, bras longs et ventre gainé.","Take the parallel handles, arms long and core braced."]}),
  chin(["weighted-chin-up","Traction supination lestée","Weighted chin-up","chin-up lesté"],.15,{grip:"under",props:belt,gear:["pullup-bar","plate"],view:{az:35},first:["Accroche la charge à la ceinture et suspends-toi, paumes vers toi.","Hang the weight from a belt and grip the bar with palms facing you."]}),
  advancedChin(["weighted-one-arm-chin-up","Traction à un bras lestée","Weighted one-arm chin-up"],"one",{gear:["pullup-bar","plate"],props:[bar,...belt],view:{az:35}}),
  make(["behind-neck-pull-up","Traction nuque","Behind-the-neck pull-up","traction derrière la nuque","rear pull-up"],["pullup-bar","bodyweight"],["lats"],["upper-back","biceps","rear-delts"],
   "Prise large, bras tendus, tête un peu en avant de la barre.|Tire les coudes vers le bas jusqu’à approcher la barre de la nuque.|Redescends lentement, bras longs.|À éviter : forcer si l’épaule pince, projeter la tête en avant.",
   "Take a wide grip with your head slightly in front of the bar.|Pull the elbows down until the bar comes near the back of your neck.|Lower slowly to long arms.|Avoid: forcing through shoulder pain or jerking the head forward.",{a:behind(false),b:behind(true),props:[bar],view:{az:62}}),
  make(["archer-pull-up","Traction archer","Archer pull-up","typewriter"],["pullup-bar","bodyweight"],["lats"],["biceps","upper-back","forearms"],
   "Prise très large, bras tendus.|Monte vers une main pendant que l’autre bras reste presque tendu.|Redescends au centre, puis change de côté.|À éviter : tourner le bassin.",
   "Take a very wide grip with straight arms.|Pull up toward one hand while the other arm stays almost straight.|Lower to the middle, then switch sides.|Avoid: twisting your hips.",{a:archer(false),b:archer(true),tempo:"alt",props:[bar],view:{az:150}}),
  chin(["l-sit-pull-up","Traction en équerre","L-sit pull-up","traction jambes tendues devant"],.27,{grip:"over",low:1.125,more:{legs:{hip:[88,3,0],knee:3,ankle:35}},help:["abs","biceps","upper-back","quads"],view:{az:48},first:["Suspendu, monte les jambes tendues à l’horizontale et garde-les là.","Hang and hold your straight legs out in front at hip height."]}),
  make(["rocky-pull-up","Traction alternée devant et nuque","Rocky pull-up"],["pullup-bar","bodyweight"],["lats"],["upper-back","biceps","rear-delts"],
   "Prise large, bras tendus.|Monte une fois le menton au-dessus de la barre, redescends.|Monte la fois suivante avec la barre derrière la nuque.|À éviter : te balancer, forcer derrière la nuque.",
   "Hang with a wide grip.|Pull up once with your chin over the bar, then lower.|On the next rep bring the bar behind your neck.|Avoid: swinging, forcing the bar behind the neck.",{props:[bar],view:{az:62},...film(7.6,[0,tall(.41)],[.06,tall(.41)],[.22,over(.41)],[.27,over(.41)],[.46,behind(false)],[.54,behind(false)],[.70,behind(true)],[.75,behind(true)],[.96,tall(.41)],[1,tall(.41)])}),
  make(["bench-assisted-pull-up","Traction assistée, pieds sur un banc","Feet-assisted pull-up","bench pull-up"],["pullup-bar","bench"],["lats"],["biceps","upper-back"],
   "Pose les pieds sur un banc devant toi, bras tendus sous la barre.|Tire les coudes vers les côtes et pousse à peine avec les jambes.|Redescends lentement, bras tendus.|À éviter : faire tout le travail avec les jambes.",
   "Rest your feet on a bench in front of you, arms long under the bar.|Pull the elbows to your ribs, helping only a little with the legs.|Lower slowly to straight arms.|Avoid: letting your legs do all the work.",
   {a:{...hanging(1.95,.28,1.12),pelvis:[0,.83,-.03],legs:foot(.11,5,.40,{foot:[.11,.43,.40]}),arms:{hand:[.28,1.95,0],bar:"x",palm:[0,0,1],elbow:[.7,-.6,.25]}},b:{...hanging(1.95,.28,.62,{lean:-8,spine:[-4,-8],reach:-14}),pelvis:[0,1.285,-.01],legs:foot(.11,5,.40,{foot:[.11,.43,.40]}),arms:{hand:[.28,1.95,0],bar:"x",palm:[0,0,1],elbow:[.7,-.6,.25]}},props:[{type:"pullup",y:1.95},{type:"bench",turn:90,pos:[0,0,.52]}],view:{az:55}}),
  assisted(["machine-assisted-pull-up","Traction assistée à la machine","Machine-assisted pull-up","assisted pull-up","gravitron"],false,"over"),
  assisted(["machine-assisted-neutral-pull-up","Traction assistée prise neutre serrée","Machine-assisted neutral-grip pull-up"],false,"neutral"),
  assisted(["machine-assisted-standing-pull-up","Traction assistée debout","Standing machine-assisted pull-up"],true,"over"),
  assisted(["machine-assisted-standing-chin-up","Traction supination assistée debout","Standing machine-assisted chin-up","assisted chin-up"],true,"under"),
  {...muscleUp,...title(["weighted-muscle-up","Muscle-up lesté","Weighted muscle-up"]),gear:["pullup-bar","plate"],props:[...muscleUp.props!,...belt],
   steps:say("Charge à la ceinture, suspendu, prise un peu plus large que les épaules.|Tire très fort jusqu’au bas de la poitrine, puis bascule les coudes au-dessus de la barre.|Pousse jusqu’aux bras tendus, puis redescends sans te laisser tomber.|À éviter : te lester avant de réussir plusieurs muscle-ups propres.","Hang with a weight on your belt, hands a bit wider than your shoulders.|Pull hard to the lower chest, then roll the elbows over the bar.|Press to straight arms and lower without dropping.|Avoid: adding weight before several clean muscle-ups.")},
  make(["scapular-dip","Dips scapulaires","Scapular dip","scapula dip","shrug aux barres parallèles"],["dip-bars","bodyweight"],["traps"],["lats","triceps"],
   "En appui sur les barres, bras tendus.|Laisse les épaules monter vers les oreilles.|Repousse les barres pour grandir, épaules basses.|À éviter : plier les coudes.",
   "Support yourself on the bars with straight arms.|Let your shoulders rise toward your ears.|Push the bars away to grow tall, shoulders low.|Avoid: bending the elbows.",{a:scapDip(false),b:scapDip(true),props:[{type:"dipbars",x:.28,y:1.04}],view:{az:35}}),
  make(["front-lever-raise","Front lever dynamique","Front lever raise","front lever","planche avant à la barre"],["pullup-bar","bodyweight"],["lats"],["abs","upper-back","forearms"],
   "Suspendu bras tendus, corps gainé d’un seul bloc.|Tire la barre vers les hanches, bras tendus, jusqu’à mettre le corps à l’horizontale.|Redescends lentement sans casser l’alignement.|À éviter : plier les coudes ou les hanches.",
   "Hang with straight arms and brace your body as one block.|Pull the bar toward your hips with straight arms until you are horizontal.|Lower slowly, staying in one line.|Avoid: bending the elbows or the hips.",{pose:(d)=>lever(d),tempo:"flow",seconds:6,props:[bar],view:{az:80}}),
  make(["back-lever","Back lever","Back lever","planche arrière à la barre"],["pullup-bar","bodyweight"],["lats","upper-back"],["biceps","glutes","abs"],
   "Passe les pieds entre les bras pour amener la barre derrière toi.|Tiens le corps droit et horizontal, visage vers le sol, bras tendus.|Garde les fessiers et le ventre serrés, respire.|À éviter : essayer sans préparation des épaules.",
   "Pass your feet between your arms so that the bar is behind you.|Hold your body straight and level, face down, arms straight.|Keep your glutes and abs tight and breathe.|Avoid: trying it before your shoulders are ready.",{tempo:"hold",a:hangFrom([.21,Y,0],-49,90,{palm:[0,0,-1],elbow:[1,-.1,.1]},{neck:[-12,-10]}),props:[bar],view:{az:75}}),
  make(["skin-the-cat","Rotation arrière à la barre","Skin the cat","german hang"],["pullup-bar","bodyweight"],["lats","upper-back"],["abs","front-delts","forearms"],
   "Suspendu bras tendus, ramène les genoux vers la poitrine.|Bascule en arrière en passant les pieds entre les bras.|Descends jusqu’à un étirement confortable des épaules, puis reviens par le même chemin.|À éviter : te laisser tomber en arrière.",
   "Hang with straight arms and tuck your knees to your chest.|Roll backward, passing your feet between your arms.|Lower to a comfortable shoulder stretch, then come back the same way.|Avoid: dropping into the bottom.",{pose:(d)=>cat(d),tempo:"cycle",seconds:7,props:[bar],view:{az:80}}),

  /* Pulldowns */
  pulldown(["cable-shoulder-width-pulldown","Tirage vertical largeur d’épaules","Shoulder-width lat pulldown","tirage vertical pronation serré","close-grip pulldown"],.22),
  pulldown(["cable-wide-neutral-pulldown","Tirage vertical large prise neutre","Wide neutral-grip pulldown","tirage vertical prise marteau"],.34,{grip:"neutral",tool:"v",elbow:[.8,-1,-.2]}),
  pulldown(["cable-behind-neck-pulldown","Tirage vertical nuque","Behind-the-neck pulldown","tirage nuque","rear pulldown"],.42,{lean:12,el:172,end:[.42,.30,-.125],from:[0,2.22,-.42],elbow:[1,-1,-.1],view:{az:48},first:["Assis bien droit, tête légèrement en avant, prise large.","Sit tall with your head slightly forward and a wide grip."]}),
  pulldown(["cable-seated-rope-pulldown","Tirage vertical à la corde","Rope lat pulldown","tirage corde poulie haute"],.10,{grip:"neutral",tool:"rope",end:[.17,.14,.19]}),
  pulldown(["cable-alternating-pulldown","Tirage vertical alterné","Alternating lat pulldown","tirage poulie haute un bras après l'autre"],.26,{grip:"neutral",tool:"handle",alt:true}),
  pulldown(["cable-crossover-pulldown","Tirage à genoux entre deux poulies","Kneeling cable crossover pulldown","tirage poulies vis-à-vis"],.38,{grip:"neutral",tool:"handle",base:"kneel",lean:0,el:166,end:[.33,.17,.06],from:[.95,2.2,.12],elbow:[1,-1,-.05],view:{az:150},first:["À genoux entre deux poulies hautes, bras ouverts vers le haut.","Kneel between two high pulleys with your arms up and open."]}),
  pulldown(["machine-pulldown","Tirage vertical à la machine","Machine lat pulldown","tirage devant guidé"],.36,{tool:"lever",from:[.42,1.26,.86]}),
  pulldown(["machine-underhand-pulldown","Tirage vertical guidé en supination","Underhand machine pulldown"],.20,{tool:"lever",grip:"under",from:[.42,1.26,.86]}),
  pulldown(["machine-one-arm-pulldown","Tirage vertical unilatéral à la machine","One-arm machine pulldown"],.36,{tool:"lever",one:true,from:[.42,1.26,.86]}),
  pulldown(["band-underhand-pulldown","Tirage vertical supination à l’élastique","Underhand band pulldown"],.18,{tool:"band",grip:"under",base:"kneel",from:[.16,2.2,.62]}),
  pulldown(["band-close-pulldown","Tirage vertical serré à l’élastique","Close-grip band pulldown","lat pulldown élastique"],.11,{tool:"band",grip:"neutral",base:"kneel",from:[.05,2.2,.62]}),
  pulldown(["band-kneeling-one-arm-pulldown","Tirage à un bras à l’élastique, à genoux","Kneeling one-arm band pulldown"],.24,{tool:"band",grip:"neutral",base:"kneel",one:true,from:[.2,2.2,.62]}),
  pulldown(["band-supported-close-pulldown","Tirage serré à l’élastique, dos calé","Back-supported close-grip band pulldown"],.11,{tool:"band",grip:"neutral",base:"bench",from:[.05,2.2,.72],view:{az:55}}),
  pulldown(["band-supported-underhand-pulldown","Tirage supination à l’élastique, dos calé","Back-supported underhand band pulldown"],.18,{tool:"band",grip:"under",base:"bench",from:[.16,2.2,.72],view:{az:55}}),
  make(["machine-pullover","Pull-over à la machine","Machine pullover","pullover guidé"],["machine"],["lats"],["chest","triceps","abs"],
   "Assis, dos calé, coudes contre les coussins, mains sur la barre.|Pousse les coudes vers l’avant puis vers le bas en gardant le ventre serré.|Laisse remonter lentement jusqu’à sentir les dorsaux s’étirer.|À éviter : creuser le dos ou tirer avec les mains.",
   "Sit with your back supported, elbows against the pads, hands on the bar.|Drive the elbows forward and down with your abs tight.|Let them rise slowly until you feel your lats stretch.|Avoid: arching your back or pulling with your hands.",
   {a:pulloverMachine(true),b:pulloverMachine(false),props:[{type:"bench",angle:82,pos:[0,0,-.13]},...elbowPads,rod("handL","handR",.015)],view:{az:60}}),

  /* Seated and standing rows */
  seatedRow(["cable-rope-seated-row","Tirage horizontal à la corde","Seated rope row","rowing corde assis"],{tool:"rope"}),
  seatedRow(["cable-v-high-row","Tirage assis poulie haute au triangle","Seated high row with V-handle"],{tool:"v",from:[0,1.98,1.35]}),
  seatedRow(["cable-rope-high-row","Tirage assis poulie haute à la corde","Seated high rope row"],{tool:"rope",from:[0,1.98,1.35]}),
  seatedRow(["cable-underhand-high-row","Tirage assis poulie haute en supination","Seated underhand high row"],{tool:"bar",grip:"under",from:[0,1.98,1.35],elbow:[.05,-1,-.4]}),
  seatedRow(["cable-underhand-row","Tirage horizontal en supination","Seated underhand cable row","rowing poulie supination"],{tool:"bar",grip:"under"}),
  seatedRow(["cable-lean-back-row","Tirage large buste incliné en arrière","Lean-back wide cable row"],{tool:"bar",from:[0,2.12,1.2],lean:-30,el:112,end:[.36,.12,.175],first:["Incline le buste en arrière et bloque-le, dos long, bras tendus vers la poulie haute.","Lean your torso back and lock it there, back long, arms reaching to the high pulley."]}),
  seatedRow(["cable-floor-wide-row","Tirage large assis au sol","Floor-seated wide cable row"],{tool:"bar",base:"floor",from:[0,.55,1.35],first:["Assis au sol, jambes presque tendues, dos droit, barre tenue large.","Sit on the floor with nearly straight legs, back tall, wide grip on the bar."]}),
  {...seatedRow(["cable-seated-alternating-row","Tirage assis alterné","Alternating seated cable row"],{tool:"handle",alt:true})},
  seatedRow(["cable-rotational-row","Tirage assis avec rotation des poignets","Rotating-grip cable row","rowing pronation supination"],{tool:"handle",turn:true,first:["Assis, bras tendus, paumes vers le sol. Tourne-les vers le haut en tirant.","Sit with straight arms, palms down. Turn them up as you pull."]}),
  seatedRow(["cable-crossed-row","Tirage assis poulies croisées","Crossed-cable seated row"],{tool:"handle",w:.20,wEnd:.27,from:[-.42,.92,1.3],view:{az:140},first:["Tiens la poignée gauche venant de droite et la droite venant de gauche.","Hold the left handle from the right pulley and the right one from the left."]}),
  seatedRow(["cable-standing-row","Rowing debout à la poulie","Standing cable row","tirage debout au triangle"],{tool:"v",base:"stand",first:["Debout, genoux souples, buste un peu penché, bras tendus vers la poulie.","Stand with soft knees, torso slightly forward, arms reaching to the pulley."]}),
  {...seatedRow(["cable-standing-twist-row","Rowing debout avec rotation","Standing cable row with a twist"],{tool:"v",base:"stand",twist:[0,26],first:["Debout, genoux souples, bras tendus vers la poulie.","Stand with soft knees, arms reaching to the pulley."]}),tempo:"alt"},
  seatedRow(["cable-twisting-one-arm-row","Rowing à un bras avec rotation du buste","One-arm cable row with torso rotation","tirage unilatéral en rotation"],{tool:"handle",base:"stand",one:true,twist:[-20,24],first:["Debout, laisse la poulie avancer ton épaule. Bassin de face.","Stand and let the cable draw your shoulder forward. Keep your hips square."]}),
  seatedRow(["cable-squat-row","Rowing à la corde en squat","Squat cable row","tirage en position de squat"],{tool:"rope",base:"squat",from:[0,.86,1.35],bend:92,el:78,first:["Descends en squat et restes-y, dos droit, bras tendus vers la poulie.","Sit into a squat and hold it, back flat, arms reaching to the pulley."]}),
  row(["cable-one-arm-bent-over-row","Rowing penché à un bras à la poulie basse","One-arm bent-over cable row"],"cable",{one:true,w:.27,start:far(.24,74),props:[{type:"cable",grip:"handle",side:"l",from:[.24,.14,1.0]}],view:{az:75}}),
  make(["cable-kayak-row","Tirage pagaie à la corde","Kayak cable pull","rowing kayak"],["cable"],["lats"],["obliques","upper-back","rear-delts"],
   "À genoux face à la poulie haute, corde tenue bras presque tendus.|Tire la corde vers une hanche comme un coup de pagaie, le buste tourne un peu.|Remonte en contrôle, puis passe de l’autre côté.|À éviter : plier les coudes et tirer avec les biceps.",
   "Kneel facing the high pulley, holding the rope with nearly straight arms.|Pull the rope to one hip like a paddle stroke, letting your torso turn a little.|Return under control, then go to the other side.|Avoid: bending the elbows and pulling with your biceps.",
   {a:kayak(false),b:kayak(true),tempo:"alt",props:[{type:"pad",size:[.55,.035,.68],pos:[0,.0175,-.21]},{type:"cable",grip:"rope",from:[0,2.1,1.2]}],view:{az:60}}),
  seatedRow(["machine-narrow-row","Rowing serré à la machine","Close-grip machine row","rowing assis prise serrée machine"],{tool:"lever",w:.12}),
  seatedRow(["machine-underhand-row","Rowing en supination à la machine","Underhand machine row"],{tool:"lever",grip:"under",w:.22}),
  seatedRow(["machine-one-arm-row","Rowing à un bras à la machine","One-arm machine row"],{tool:"lever",one:true}),
  {...seatedRow(["machine-alternating-row","Rowing alterné à la machine","Alternating machine row"],{tool:"lever",alt:true})},
  seatedRow(["machine-one-arm-high-row","Rowing haut à un bras à la machine","One-arm machine high row"],{tool:"lever",one:true,el:122}),
  seatedRow(["band-twisting-one-arm-row","Rowing assis à l’élastique avec rotation","Seated one-arm band row with a twist"],{tool:"band",one:true,twist:[-18,24],from:[.14,.86,1.35]}),
  seatedRow(["band-standing-one-arm-row","Rowing debout à un bras à l’élastique","Standing one-arm band row"],{tool:"band",base:"stand",one:true,from:[.2,.5,1.35],el:70,first:["Élastique fixé bas devant toi, genoux souples, bras tendu.","Anchor the band low in front of you, knees soft, arm long."]}),

  /* Bent-over rows */
  row(["barbell-pendlay-row","Rowing Pendlay","Pendlay row","rowing barre départ au sol","dead-stop row"],"barbell",{lean:88,still:[0,.803,-.33],w:.31,end:[.31,.055,.15],view:{az:62},steps:say("Buste presque à l’horizontale, dos plat, barre posée au sol sous les épaules.|Tire la barre d’un coup vers le bas de la poitrine.|Repose-la au sol à chaque répétition et remets-toi en place.|À éviter : te redresser ou arrondir le dos.","Torso almost level, back flat, bar resting on the floor under your shoulders.|Pull the bar fast to your lower chest.|Set it back on the floor every rep and get set again.|Avoid: standing up or rounding your back.")}),
  row(["dumbbell-underhand-row","Rowing haltères en supination","Underhand dumbbell row","reverse-grip dumbbell row"],"dumbbell",{grip:"under",w:.25}),
  row(["dumbbell-rotating-row","Rowing haltères avec rotation","Rotating dumbbell row","rowing pronation vers neutre"],"dumbbell",{turn:true,grip:"over",w:.29}),
  row(["dumbbell-alternating-row","Rowing haltères alterné","Alternating dumbbell row"],"dumbbell",{alt:true}),
  row(["ez-bar-row","Rowing barre EZ","EZ-bar bent-over row"],"ez-bar",{w:.23}),
  row(["ez-bar-underhand-row","Rowing barre EZ en supination","Underhand EZ-bar row"],"ez-bar",{grip:"under",w:.20}),
  row(["smith-underhand-row","Rowing guidé en supination","Underhand Smith machine row"],"smith",{grip:"under",w:.24}),
  row(["smith-narrow-row","Rowing guidé prise serrée","Close-grip Smith machine row"],"smith",{w:.17}),
  landmine(["barbell-v-bar-landmine-row","Rowing T au triangle","V-handle T-bar row","rowing landmine prise serrée"],"v"),

  /* Chest on a bench, shrugs */
  supported(["barbell-incline-underhand-row","Tirage barre en supination sur banc incliné","Underhand incline barbell row"],{tool:"barbell",grip:"under",w:.24,steps:rowSteps(PULLED,PULLEN)}),
  supported(["dumbbell-incline-underhand-row","Rowing haltères en supination sur banc incliné","Underhand incline dumbbell row"],{grip:"under",steps:rowSteps(PULLED,PULLEN)}),
  supported(["dumbbell-incline-one-arm-underhand-row","Rowing à un bras en supination sur banc incliné","One-arm underhand incline dumbbell row"],{grip:"under",one:true,steps:rowSteps(PULLED,PULLEN)}),
  supported(["dumbbell-incline-shrug","Shrugs haltères sur banc incliné","Incline dumbbell shrug","haussements d'épaules banc incliné"],{shrug:"up",main:["traps"],help:["upper-back","rear-delts"],steps:say("Poitrine sur le banc incliné, haltères qui pendent, bras tendus.|Monte les épaules vers les oreilles en gardant les bras longs.|Marque un temps, puis relâche lentement.|À éviter : plier les coudes ou décoller la poitrine.","Chest on the incline bench, dumbbells hanging, arms straight.|Raise your shoulders toward your ears, keeping the arms long.|Pause, then release slowly.|Avoid: bending the elbows or lifting your chest.")}),
  supported(["machine-t-bar-underhand-row","Rowing T en supination avec appui","Underhand chest-supported T-bar row","T-bar row prise inversée"],{tool:"lever",grip:"under",w:.22}),
  supported(["cable-incline-row","Rowing à la poulie sur banc incliné","Incline bench cable row"],{tool:"handle",steps:rowSteps("Banc incliné face à la poulie basse, poitrine posée, bras tendus.","Set the incline bench facing the low pulley, chest down, arms long.")}),
  supported(["cable-rope-incline-row","Rowing à la corde sur banc incliné","Incline bench rope row"],{tool:"rope",w:.13,end:[.24,.02,.21],steps:rowSteps("Banc incliné face à la poulie basse, corde tenue bras tendus.","Set the incline bench facing the low pulley and hold the rope with long arms.")}),
  supported(["dumbbell-lying-rear-delt-row","Rowing coudes ouverts allongé sur banc","Lying rear delt dumbbell row","rowing arrière d'épaule allongé"],{flat:true,grip:"over",w:.36,end:[.44,.18,.20],elbow:[1,-.1,-.6],main:["rear-delts","upper-back"],help:["traps","biceps"],steps:say("Allongé sur le ventre sur un banc haut, bras qui pendent, paumes vers les pieds.|Tire les coudes vers le haut, bien ouverts, à hauteur d’épaule.|Redescends lentement.|À éviter : ramener les coudes le long du corps.","Lie face down on a high bench, arms hanging, palms facing your feet.|Pull the elbows up and wide, level with your shoulders.|Lower slowly.|Avoid: tucking the elbows by your sides.")}),
  make(["machine-gripless-shrug","Shrugs à la machine sans poignées","Gripless machine shrug","shrug avant-bras sur coussins"],["machine"],["traps"],["upper-back"],
   "Debout, coudes pliés, avant-bras posés sur les coussins.|Monte les épaules vers les oreilles sans pousser avec les bras.|Marque un temps, puis redescends lentement.|À éviter : rouler les épaules ou avancer la tête.",
   "Stand with your elbows bent and your forearms on the pads.|Lift your shoulders toward your ears without pushing with your arms.|Pause, then lower slowly.|Avoid: rolling your shoulders or poking your head forward.",{a:forearmShrug(false),b:forearmShrug(true),props:forearmPads,view:{az:52}}),

  /* More vertical pulls */
  make(["behind-neck-wide-pull-up","Traction nuque prise très large","Wide-grip behind-the-neck pull-up"],["pullup-bar","bodyweight"],["lats"],["upper-back","rear-delts","biceps"],
   "Prends la barre près des montants, bras tendus, tête en avant de la barre.|Tire les coudes vers le bas et l’extérieur jusqu’à approcher la barre de la nuque.|Redescends lentement.|À éviter : forcer si l’épaule pince.",
   "Grip the bar near its ends, arms long, head in front of the bar.|Pull the elbows down and out until the bar comes near your neck.|Lower slowly.|Avoid: forcing through a pinching shoulder.",{a:{...behind(false,.53),pelvis:[0,1.245,.06]},b:{...behind(true,.53),pelvis:[0,1.72,.045]},props:[bar],view:{az:62}}),
  chin(["weighted-close-chin-up","Traction supination serrée lestée","Weighted close-grip chin-up"],.10,{grip:"under",props:belt,gear:["pullup-bar","plate"],view:{az:35},first:["Charge à la ceinture, mains presque collées, paumes vers toi.","Hang a weight from your belt, hands almost touching, palms facing you."]}),
  make(["elevator-pull-up","Traction par paliers","Elevator pull-up","traction avec arrêts","paused pull-up"],["pullup-bar","bodyweight"],["lats"],["biceps","upper-back","forearms"],
   "Suspendu bras tendus, corps gainé.|Monte à mi-hauteur et tiens deux secondes, puis monte tout en haut et tiens encore.|Redescends par les mêmes paliers.|À éviter : te balancer entre deux arrêts.",
   "Hang with straight arms, body braced.|Pull to halfway and hold two seconds, then go to the top and hold again.|Come down through the same stops.|Avoid: swinging between stops.",{props:[bar],view:{az:145},...film(8,[0,tall()],[.05,tall()],[.18,midway],[.29,midway],[.41,over()],[.53,over()],[.65,midway],[.76,midway],[.93,tall()],[1,tall()])}),
  make(["kipping-muscle-up","Muscle-up avec élan","Kipping muscle-up"],["pullup-bar","bodyweight"],["lats","triceps"],["chest","abs","biceps","upper-back"],
   "Suspendu, avance la poitrine puis ramène les jambes devant toi pour créer l’élan.|Tire au moment où le corps remonte et bascule les coudes au-dessus de la barre.|Pousse jusqu’aux bras tendus.|À éviter : lancer l’élan avec les épaules relâchées.",
   "Hang, push your chest forward, then drive your legs in front to build the swing.|Pull as your body rises and roll your elbows over the bar.|Press to straight arms.|Avoid: swinging with loose shoulders.",{props:[bar],view:{az:65},...film(5,[0,mu(0)],[.12,swing(198,6,-16,-6)],[.25,swing(152,-10,42,5)],[.37,mu(.28)],[.43,mu(.36)],[.48,mu(.42)],[.58,mu(.54)],[.66,mu(.54)],[.76,mu(.42)],[.81,mu(.36)],[.87,mu(.28)],[1,mu(0)])}),
  ringMuscleUp(["rings-muscle-up","Muscle-up aux anneaux","Ring muscle-up"],["rings","bodyweight"],[],"Suspendu aux anneaux, bras tendus, corps gainé.","Hang from the rings with straight arms, body braced."),
  ringMuscleUp(["rings-weighted-muscle-up","Muscle-up lesté aux anneaux","Weighted ring muscle-up"],["rings","plate"],belt,"Charge à la ceinture, suspendu aux anneaux, corps gainé.","Hang from the rings with a weight on your belt, body braced."),
  pulldown(["cable-shoulder-width-behind-neck-pulldown","Tirage nuque largeur d’épaules","Shoulder-width behind-the-neck pulldown"],.31,{lean:12,el:172,end:[.31,.32,-.125],from:[0,2.22,-.42],elbow:[1,-1,-.1],view:{az:48},first:["Assis bien droit, tête légèrement en avant, mains à largeur d’épaules.","Sit tall with your head slightly forward, hands shoulder-width apart."]}),
  make(["cable-full-range-pulldown","Tirage vertical grande amplitude","Full-range handle pulldown","tirage vertical avec rotation"],["cable"],["lats"],["biceps","upper-back"],
   "Assis sous deux poignées, bras très hauts, omoplates relâchées vers le haut.|Abaisse les épaules, puis tire les coudes vers les côtes en tournant les paumes l’une vers l’autre.|Remonte jusqu’à l’étirement complet.|À éviter : te jeter en arrière.",
   "Sit under two handles, arms fully overhead, shoulder blades gliding up.|Lower your shoulders, then pull the elbows to your ribs, turning the palms in.|Go back up to a full stretch.|Avoid: throwing yourself backward.",{a:fullRange(false),b:fullRange(true),props:[seat,...thighPad,{type:"cable",from:[.16,2.3,.42],grip:"handle"}],view:{az:130}}),
  sweep(["cable-straight-arm-pushdown","Poussée bras tendus à la poulie, buste droit","Upright straight-arm pushdown"],"upright"),

  /* More rows */
  seatedRow(["cable-low-seated-row","Tirage assis poulie basse au sol","Low-pulley seated row"],{from:[0,.27,1.45],el:70,end:[.09,-.09,.18],first:["Poulie au ras du sol, jambes souples, bras tendus vers le bas.","Set the pulley near the floor, knees soft, arms reaching down to it."]}),
  seatedRow(["cable-straight-back-seated-row","Tirage assis dos droit, poignées séparées","Straight-back seated row"],{tool:"handle",w:.21,first:["Buste vertical et immobile, une poignée dans chaque main, bras tendus.","Hold your torso upright and still, one handle in each hand, arms long."]}),
  landmine(["machine-v-bar-bent-over-row","Rowing buste penché à la machine, poignée triangle","V-handle machine bent-over row"],"v",true),
  landmine(["machine-one-arm-bent-over-row","Rowing buste penché à la machine, un bras","One-arm machine bent-over row"],"one",true),

  /* Bodyweight */
  inverted(["inverted-row-straight-legs","Traction australienne jambes tendues","Straight-leg inverted row"],{straight:true}),
  inverted(["inverted-row-feet-elevated","Traction australienne pieds surélevés","Feet-elevated inverted row","rowing inversé pieds sur banc"],{raised:true}),
  make(["suspension-row","Rowing aux sangles, corps incliné","Suspension strap row","rowing TRX","rowing sangles"],["rings","bodyweight"],["upper-back","lats"],["biceps","rear-delts","abs"],
   "Talons au sol, corps droit incliné en arrière, bras tendus sur les sangles.|Tire la poitrine vers les poignées, coudes près du corps.|Redescends lentement sans plier les hanches.|À éviter : laisser les fesses tomber.",
   "Heels on the floor, body straight and leaning back, arms long on the straps.|Pull your chest to the handles, elbows close.|Lower slowly without bending at the hips.|Avoid: letting your hips sag.",{a:strapRow(false),b:strapRow(true),props:[{type:"lever",pivot:[.05,2.45,.95],to:"hands",r:.008},{type:"pullup",y:2.45,z:.95}],view:{az:62}}),
  frameRow(["bodyweight-standing-row","Rowing debout à un cadre","Standing bodyweight row","rowing encadrement de porte","doorway row"],{},"Tiens un cadre solide à deux mains, pieds près du cadre, corps droit incliné en arrière.|Tire la poitrine vers le cadre en serrant les omoplates.|Repars lentement jusqu’aux bras tendus.|À éviter : plier les hanches.","Hold a solid frame with both hands, feet close to it, body straight and leaning back.|Pull your chest to the frame and squeeze your shoulder blades.|Return slowly to straight arms.|Avoid: bending at the hips."),
  frameRow(["bodyweight-one-arm-standing-row","Rowing debout à un bras à un montant","One-arm standing bodyweight row"],{one:true,w:.035},"Tiens un montant solide d’une main, pieds près du montant, corps droit incliné en arrière.|Tire le coude vers la hanche sans tourner le buste.|Repars lentement, puis change de bras.|À éviter : laisser l’épaule partir vers l’avant.","Hold a solid upright with one hand, feet close to it, body straight and leaning back.|Pull your elbow to your hip without turning your torso.|Return slowly, then switch arms.|Avoid: letting your shoulder roll forward."),
  frameRow(["bodyweight-close-standing-row","Rowing debout prise serrée à un poteau","Close-grip standing bodyweight row"],{post:true,w:.004},"Tiens un poteau solide, une main au-dessus de l’autre, un pied de chaque côté, corps incliné en arrière.|Tire la poitrine vers le poteau, coudes près des côtes.|Repars lentement jusqu’aux bras tendus.|À éviter : hausser les épaules.","Hold a solid post with one hand above the other, one foot on each side, body leaning back.|Pull your chest to the post with your elbows near your ribs.|Return slowly to straight arms.|Avoid: shrugging."),
  frameRow(["bodyweight-squat-row","Rowing en squat à un cadre","Squatting bodyweight row"],{squat:true},"Tiens un cadre solide et descends en squat, bras tendus, dos droit.|Reste en squat et tire la poitrine vers le cadre.|Recule lentement jusqu’aux bras tendus.|À éviter : te relever avec les jambes.","Hold a solid frame and sit into a squat, arms long, back straight.|Stay in the squat and pull your chest to the frame.|Sit back slowly to straight arms.|Avoid: standing up with your legs."),
  make(["rope-hand-over-hand-lean","Descente et remontée à la corde, corps droit","Hand-over-hand rope lean","rope pull to stand"],["box","bodyweight"],["lats","upper-back"],["biceps","forearms","abs"],
   "Debout sur un support stable, corde tenue devant toi, corps droit comme une planche.|Penche-toi en arrière en descendant une main après l’autre le long de la corde.|Remonte de la même façon, main après main.|À éviter : plier les hanches ou lâcher les deux mains.",
   "Stand on a stable support holding the rope in front of you, body straight as a board.|Lean back, moving one hand at a time down the rope.|Climb back up the same way, hand over hand.|Avoid: bending your hips or letting go with both hands.",{tempo:"cycle",seconds:8,pose:(_,t)=>handOver(t),props:[{type:"box",size:[.6,.45,.45],pos:[0,0,.10]},rod(ROPE,"hands",.016),rod("hands",[.75,.02,.30],.016)],view:{az:68}}),
  make(["elbow-lift","Pompe inversée sur les coudes","Elbow lift","reverse push-up","poussée des coudes au sol"],["bodyweight"],["upper-back","rear-delts"],["lats"],
   "Allongé sur le dos, bras écartés, coudes pliés à angle droit, poings vers le plafond.|Pousse les coudes dans le sol pour décoller le haut du dos.|Serre les omoplates un instant, puis redescends lentement.|À éviter : tirer sur la nuque.",
   "Lie on your back, arms out, elbows bent square, fists to the ceiling.|Drive your elbows into the floor to lift your upper back.|Squeeze your shoulder blades briefly, then lower slowly.|Avoid: straining your neck.",{a:elbowPush(false),b:elbowPush(true),props:[{type:"mat"}],view:{az:70}}),
  make(["standing-archer","Tir à l’arc debout","Standing archer","geste de l’archer"],["bodyweight"],["upper-back"],["rear-delts","obliques"],
   "Debout, les deux bras tendus devant toi à hauteur d’épaule.|Tourne le buste en ramenant un coude loin en arrière, comme pour tendre un arc.|Reviens au centre et change de côté.|À éviter : hausser l’épaule qui tire.",
   "Stand with both arms straight in front at shoulder height.|Turn your torso as you draw one elbow far back, like pulling a bow.|Return to the middle and switch sides.|Avoid: shrugging the pulling shoulder.",{a:bow(false),b:bow(true),tempo:"alt",view:{az:25}}),
  make(["dumbbell-side-plank-rear-fly","Gainage latéral avec oiseau","Side plank with rear fly"],["dumbbell"],["rear-delts","upper-back"],["obliques","abductors"],
   "En gainage latéral sur une main, haltère léger devant la poitrine, bras presque tendu.|Ouvre le bras vers le plafond sans bouger le bassin.|Redescends lentement devant toi, puis change de côté.|À éviter : laisser les hanches descendre.",
   "Hold a side plank on one hand, light dumbbell in front of your chest, arm nearly straight.|Open the arm to the ceiling without moving your hips.|Lower slowly in front of you, then switch sides.|Avoid: letting your hips drop.",{a:sideFly(false),b:sideFly(true),props:[{type:"dumbbells",side:"r"}],view:{az:20}}),
];
export type { Arm, V3 };
