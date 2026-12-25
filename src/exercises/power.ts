import type { Exercise, Leg, Pose, Prop, V3 } from "../types.ts";
import { foot, mix, along, standing, hang, hinged } from "../postures.ts";

const down:V3=[0,-1,0], forward:V3=[0,0,1], out:V3=[.18,0,-1];
/** Half grip width: clean and jerk, snatch. */
const close=.32, broad=.49;
function bar(w:number,y:number,z:number,lean:number,h:number,back:number,palm=down,elbow=out,shrug=0):Pose{
  return {pelvis:[0,h,-back],lean,shrug,legs:foot(.15,14,-.045),arms:{hand:[w,y,z],bar:"x",palm,elbow}};
}
function lift(id:string,en:string,fr:string,keys:[number,Pose][],english:string,french:string,options:Partial<Exercise>={}):Exercise {
  return {id,en,fr,area:"full-body",gear:["barbell"],main:["quads","glutes"],help:["traps","hamstrings","lower-back"],props:[{type:"barbell"}],
    steps:{en:english.split("|"),fr:french.split("|")},view:{az:62,el:9},seconds:4.6,tempo:"cycle",
    pose:(_,t)=>{
      const i=keys.findIndex(([time])=>t<=time);
      if(i<=0)return keys[0][1];
      const [a,p]=keys[i-1],[b,q]=keys[i];
      return mix(p,q,(t-a)/(b-a));
    },...options};
}
function pull(wide:boolean){
  const w=wide?broad:close;
  const floor=bar(w,.225,.05,wide?51:50,wide?.448:.517,.285);
  const knee=bar(w,.522,.092,wide?46:43,wide?.714:.779,.26);
  const thigh=bar(w,wide?.755:.695,.14,24,.838,.138);
  const tall=bar(w,wide?.922:.832,.118,0,.95,.02);
  const drive=bar(w,wide?1.045:.946,.118,-5,1.0,-.02,down,out,17);
  drive.legs=foot(.15,14,-.045,{tip:30});
  return {w,floor,knee,thigh,tall,drive};
}
function trainingPull(wide=false,high=false,shrug=false):Exercise{
  const {floor,knee,thigh,tall,drive}=pull(wide);
  const prefix=wide?"snatch":"clean",name=wide?"Snatch":"Clean",style=wide?"arraché":"épaulé";
  const finish=high||shrug?drive:tall;
  return lift(prefix+(shrug?"-shrug":high?"-pull":"-deadlift"),name+(shrug?" shrug":high?" pull":" deadlift"),
    (shrug?"Haussement explosif":high?"Tirage":"Soulevé de terre")+" prise "+style,
    shrug?[[0,thigh],[.24,drive],[.44,tall],[1,thigh]]:[[0,floor],[.24,knee],[.34,thigh],[.43,finish],[.57,tall],[.7,thigh],[.81,knee],[1,floor]],
    (wide?"Take a wide grip.":"Grip just outside the legs.")+(shrug?" Start above the knees.":" Brace over the bar.")+"|"+(high||shrug?"Extend hips and knees fast, then shrug with long arms.":"Push through the floor and stand tall, bar close.")+"|Guide the bar down with a neutral spine.",
    (wide?"Prise large.":"Prise juste hors des jambes.")+(shrug?" Pars au-dessus des genoux.":" Gaine le buste.")+"|"+(high||shrug?"Tends vivement jambes et hanches puis hausse les épaules, bras longs.":"Pousse dans le sol et redresse-toi, barre proche.")+"|Accompagne la descente, dos neutre.",
    {seconds:shrug?2.1:4,main:shrug?["traps","glutes"]:["quads","glutes"],help:shrug?["quads","calves"]:["traps","hamstrings","lower-back"]});
}
/** Bar height and depth for a point of the chest frame [up, front], trunk straight. */
function onChest(h:number,lean:number,back:number,up:number,front:number):[number,number]{
  const c=Math.cos(lean*Math.PI/180),s=Math.sin(lean*Math.PI/180);
  return [h+(up+.255)*c-(front-.02)*s,(up+.255)*s+(front-.02)*c-back];
}
/** Bar resting on the front of the shoulders, elbows high. */
function racked(h:number,lean:number,back:number):Pose{
  const [y,z]=onChest(h,lean,back,.252,.105);
  return bar(close,y,z,lean,h,back,[0,Math.cos(lean*Math.PI/180),Math.sin(lean*Math.PI/180)],[-.4,-.15,1]);
}
/** Bar overhead, arms almost straight, above z (mid-foot). */
function overhead(w:number,h:number,lean:number,back:number,z=.01):Pose{
  const [y,s]=onChest(h,lean,back,.312,.008);
  return bar(w,y+Math.sqrt(.604**2-(w-.166)**2-(z-s)**2),z,lean,h,back,forward,[1,-.3,.2],9);
}
const front=racked(.95,0,.035);
const dip=racked(.845,3,.07);
const face=bar(close,1.70,.165,-5,.95,.01,forward,[.8,-1,.3],7);
const lock=overhead(close,.95,0,.02);
const wideLock=overhead(broad,.95,0,.02);
const wideCatch=overhead(broad,.715,17,.151);
const wideBottom=overhead(broad,.49,31,.25);
const catchFront=racked(.72,15,.15);
const bottomFront=racked(.49,27,.24);
function olympic(wide:boolean,start:"floor"|"hang"|"below"="floor",power=false):Exercise{
  const {w,floor,knee,thigh,drive}=pull(wide);
  const high=bar(w,wide?1.38:1.19,.175,-4,.93,.02,down,[1,.5,0],14);
  const turn=wide?bar(w,1.56,.19,2,.80,.081,forward,[1,-.4,-.1],10):bar(w,1.32,.165,4,.80,.1,[0,.3,1],[0,-1,0]);
  const receive=wide?wideCatch:catchFront,end=wide?wideLock:front;
  const first=start==="floor"?floor:start==="below"?mix(floor,knee,.66):thigh;
  const prefix=start==="floor"?"":"hang-",suffix=start==="below"?"-below-knees":"";
  const name=wide?"snatch":"clean";
  return lift(prefix+(power?"power-":"")+name+suffix,
    (power?"Power ":prefix?"Hang ":"")+(power||prefix?name:wide?"Snatch":"Clean")+(suffix?" - below knees":""),
    (wide?"Arraché":"Épaulé")+(power?" en puissance":"")+(prefix?" en suspension":"")+(suffix?" sous les genoux":""),
    [[0,first],[.14,start==="hang"?thigh:knee],[.21,thigh],[.27,drive],[.31,high],[.335,turn],[.37,receive],
      [.46,power?receive:wide?wideBottom:bottomFront],[.54,wide?power?overhead(w,.82,8,.085):wideCatch:mix(power?receive:bottomFront,end,.5)],[.62,end],[.7,end],...(wide?[]:[[.735,bar(w,1.47,.13,0,.95,.035,[0,.3,1],[.6,-1,.3])] as [number,Pose]]),
      [.78,wide?bar(w,1.7,.194,-4,.93,.02,forward,[1,-.5,0]):bar(w,1.33,.22,0,.93,.04,[0,.3,1],[.5,-1,-.3])],
      [.84,bar(w,1.08,wide?.17:.24,0,.92,.05,down,wide?[1,0,0]:[.5,-.6,-1])],[.9,thigh],[.95,start==="hang"?thigh:knee],[1,first]],
    (wide?"Grip wide":"Grip just outside the legs")+(prefix?suffix?", bar below the knees.":", bar at mid-thigh.":", bar over midfoot.")+
    "|Drive through the floor, extending hips and knees with the bar close.|"+(wide?"Punch under the bar to catch overhead":"Turn elbows through to catch on the shoulders")+(power?" above parallel.":" and settle into a squat.")+"|Stand securely before guiding a light bar back down.",
    (wide?"Prise large":"Prise juste hors des jambes")+(prefix?suffix?", barre sous les genoux.":", barre à mi-cuisse.":", barre à mi-pied.")+
    "|Pousse dans le sol et tends hanches et genoux, barre proche.|"+(wide?"Passe dessous, bras tendus en haut":"Passe les coudes devant, barre sur les épaules")+(power?", en légère flexion.":", puis fléchis en squat.")+"|Redresse-toi puis accompagne la barre légère vers le bas.");
}
function carry(single=false,kettle=false):Exercise{
  const step=(t:number)=>{
    const a=2*Math.PI*t;
    return {foot:[.095,.095*Math.max(0,-Math.sin(a)),.231*Math.cos(a)-.05] as V3,tip:15*Math.max(0,-Math.cos(a))};
  };
  return {id:single?"suitcase-carry":kettle?"kettlebell-farmer-walk":"farmer-walk",en:single?"Suitcase carry":kettle?"Kettlebell farmer walk":"Farmer’s walk",
    fr:single?"Marche valise":"Marche du fermier avec "+(kettle?"kettlebells":"haltères"),also:single?[]:kettle?[]:["Farmer's walk","Farmer carry"],area:"full-body",
    gear:[kettle?"kettlebell":"dumbbell"],main:single?["obliques","forearms"]:["forearms","traps"],help:["glutes","quads","abs"],
    tempo:"cycle",seconds:1.04,props:kettle?[{type:"kettlebell"}]:[{type:"dumbbells",side:single?"l":undefined}],
    pose:(_,t)=>({pelvis:[0,.885+.025*Math.sin(t*2*Math.PI)**2,0],lean:3,legs:{l:step(t),r:step(t+.5)},arms:hang(90,{elbow:4,shoulder:[13,90,0]})}),
    steps:{en:[single?"Hold one weight at your side. Switch after each length.":"Stand tall between two weights, one in each hand.","Walk with short steady strides.","Keep shoulders level and set the load down with bent knees."],
      fr:[single?"Porte une charge d’un côté. Change après chaque longueur.":"Debout, une charge dans chaque main.","Avance à petits pas réguliers.","Garde les épaules de niveau et plie les genoux pour poser la charge."]}};
}
function swing():Exercise{
  return {id:"double-kettlebell-swing",en:"Double kettlebell swing",fr:"Balancé avec deux kettlebells",area:"full-body",gear:["kettlebell"],main:["glutes","hamstrings"],help:["abs","forearms","lower-back"],tempo:"flow",seconds:1.52,
    props:[{type:"kettlebell",hold:"hang"}],view:{az:72},
    pose:d=>{
      const drive=Math.min(1,d*1.52),arm={shoulder:[30+61*d*d,-4-8*(1-d)**2,0] as V3,elbow:6,grip:180};
      return hinged(61-57*drive,52-45*drive,{legs:foot(.295,25),arms:arm});
    },steps:{en:["Stand wide and hike both bells high between your thighs.","Snap the hips to stand and let the bells float to chest height.","Hinge as the bells return. Avoid lifting with your arms."],
      fr:["Pieds écartés, lance les charges entre les cuisses.","Tends vivement les hanches et laisse monter les charges à hauteur de poitrine.","Recule les hanches au retour. Évite de tirer avec les bras."]}};
}
const receiveJerk=overhead(close,.80,6,.08);
const jerk=lift("power-jerk","Power jerk","Jeté en flexion",[[0,front],[.18,dip],[.28,face],[.37,receiveJerk],[.49,receiveJerk],[.63,lock],[.78,lock],[.91,face],[1,front]],
  "Brace in the front rack.|Dip and drive, then bend under the bar with arms locked.|Stand before lowering a light bar to the shoulders.",
  "Gaine-toi, barre aux épaules.|Fléchis, pousse puis replie les jambes sous la barre, bras tendus.|Redresse-toi avant de ramener la barre légère aux épaules.");
function blocks(wide:boolean,quick=false):Exercise{
  const e=olympic(wide,"below",quick);
  const name=wide?"snatch":"clean";
  return {...e,id:(quick?"power-":"")+name+"-from-blocks",en:(quick?"Power ":"")+(quick?name:wide?"Snatch":"Clean")+" from blocks",
    fr:(wide?"Arraché":"Épaulé")+(quick?" en puissance":"")+" sur plots",props:[{type:"barbell"},
      {type:"box",size:[.39,.195,.51],pos:[.765,0,.06]},{type:"box",size:[.39,.195,.51],pos:[-.765,0,.06]}]};
}
function split(wide=false,clean=false):Exercise{
  const source=clean||wide?olympic(wide,"floor",true):jerk;
  const receive=clean?catchFront:wide?wideCatch:receiveJerk;
  const end=clean?front:wide?wideLock:lock;
  const splitPose:Pose={...receive,pelvis:[0,.707,-.035],lean:6,arms:(clean?racked(.707,6,.035):overhead(wide?broad:close,.707,6,.035)).arms,legs:{l:foot(.14,6,.37),r:foot(.14,4,-.54,{tip:48})}};
  const recover:Pose={...mix(splitPose,end,.42),legs:{l:foot(.15,14,-.045),r:foot(.14,4,-.54,{tip:48})}};
  const name=clean?"clean":wide?"snatch":"jerk";
  return {...source,id:"split-"+name,en:"Split "+name,fr:(clean?"Épaulé":wide?"Arraché":"Jeté")+" en fente",
    pose:(d,t)=>{
      const start=clean||wide?.335:.28,landed=clean||wide?.37:.4;
      if(t<start||t>=.63)return source.pose!(d,t);
      const p=source.pose!(d,start);
      const step=(a:Pose,b:Pose,u:number,left:boolean,right:boolean)=>{
        const pose=mix(a,b,u);
        if(u>0&&u<1&&"l" in pose.legs){
          const {l,r}=pose.legs;
          if(left&&"foot" in l)l.foot[1]+=.046*Math.sin(u*Math.PI);
          if(right&&"foot" in r)r.foot[1]+=.046*Math.sin(u*Math.PI);
        }
        return pose;
      };
      if(t<landed)return step(p,splitPose,(t-start)/(landed-start),true,true);
      if(t<.46)return splitPose;
      if(t<.53)return step(splitPose,recover,(t-.46)/.07,true,false);
      return step(recover,end,(t-.53)/.1,false,true);
    },steps:{en:[source.steps.en[0],"Drive tall, then split your feet to receive "+(clean?"on the shoulders.":"overhead."),"Recover front foot first, then back foot. Lower a light bar under control."],
      fr:[source.steps.fr[0],"Pousse puis passe en fente pour recevoir "+(clean?"aux épaules.":"bras tendus en haut."),"Ramène le pied avant puis le pied arrière. Accompagne la barre légère en bas."]}};
}
function sled(back=false):Exercise{
  const props:Prop[]=[{type:"box",size:[.67,.092,.68],pos:[0,0,1.22],soft:true},{type:"rod",from:[0,.09,1.24],to:[0,.55,1.24],r:.047},
    {type:"rod",from:[0,.1,1.24],to:[0,.235,1.24],r:.192}];
  for(const s of [-1,1])props.push(back?{type:"rod",from:[s*.22,.075,.95],to:s===1?"handL":"handR",r:.013}:
    {type:"rod",from:[s*.26,.08,.966],to:[s*.26,1.36,.966],r:.024});
  const stride=(t:number):Leg=>{
    const a=2*Math.PI*t;
    return {foot:[.135,.146*Math.max(0,-Math.sin(a)),(back?.11:-.25)+(back?-.22:.31)*Math.cos(a)],tip:back?4:41-18*Math.cos(a)};
  };
  return {id:back?"backward-drag":"sled-push",en:back?"Backward drag":"Sled push",fr:back?"Traction de traîneau à reculons":"Poussée de traîneau",area:"full-body",
    gear:["machine"],main:["quads","glutes"],help:back?["forearms","calves"]:["calves","front-delts","triceps"],tempo:"cycle",seconds:1.04,props,view:{az:72},
    pose:(_,t)=>({pelvis:[0,(back?.8:.76)+.024*Math.sin(2*t*Math.PI)**2,0],lean:back?-12:49,
      legs:{l:stride(t),r:stride(t+.5)},arms:{hand:back?[.212,.937,.363]:[.26,1.092,.966],bar:"y",elbow:[.6,-1,-1]}}),
    steps:back?{en:["Face the sled with taut straps.","Take small backward steps with knees bent.","Keep arms long and pressure even."],fr:["Face au traîneau, sangles tendues.","Recule à petits pas, genoux fléchis.","Garde les bras longs et la tension régulière."]}:
      {en:["Grip both posts, trunk braced.","Lean in and drive each foot back.","Keep the arms firm and back neutral."],fr:["Saisis les montants, ventre gainé.","Incline-toi et pousse le sol vers l’arrière.","Garde les bras fermes et le dos neutre."]}};
}
export const power:Exercise[]=[
  trainingPull(),trainingPull(true),trainingPull(false,true),trainingPull(true,true),trainingPull(false,false,true),trainingPull(true,false,true),
  lift("push-press","Push press","Développé avec impulsion",[[0,front],[.2,dip],[.31,face],[.42,lock],[.58,lock],[.81,face],[1,front]],
    "Rack the bar on your shoulders.|Dip and drive through both feet, pressing overhead.|Lower to the shoulders without arching.",
    "Barre sur l’avant des épaules.|Fléchis puis pousse sur les jambes et développe en haut.|Ramène aux épaules sans cambrer.",
    {main:["front-delts","quads"],help:["triceps","glutes"],seconds:3}),
  lift("jerk-dip","Jerk dip squat","Flexion préparatoire du jeté",[[0,front],[.45,dip],[.55,dip],[1,front]],
    "Stand in the front rack.|Bend knees with chest tall and heels down.|Drive straight up, keeping elbows lifted.",
    "Barre sur les épaules devant.|Plie les genoux, poitrine haute, talons au sol.|Remonte droit, coudes hauts."),
  olympic(false),olympic(true),olympic(false,"floor",true),olympic(true,"floor",true),
  olympic(false,"hang"),olympic(true,"hang"),olympic(false,"below"),olympic(true,"below"),
  swing(),carry(),carry(false,true),carry(true),jerk,
  lift("overhead-squat","Overhead squat","Squat barre au-dessus de la tête",[[0,wideLock],[.23,wideCatch],[.47,wideBottom],[.54,wideBottom],[.79,wideCatch],[1,wideLock]],
    "Press up into a wide overhead grip.|Squat with the bar above midfoot and elbows locked.|Drive through both feet to stand.",
    "Prise large, pousse la barre vers le plafond.|Fléchis en gardant la barre à l’aplomb des pieds, bras tendus.|Pousse sur les deux pieds pour remonter."),
  {...jerk,id:"clean-and-jerk",en:"Clean and jerk",fr:"Épaulé-jeté",seconds:7.6,pose:((clean)=> (_,t)=> t<.41?clean.pose!(0,t*.62/.41):t<.8?jerk.pose!(0,(t-.41)/.39):clean.pose!(0,.7+(t-.8)*1.5))(olympic(false)),
    steps:{en:["Start over the bar, back neutral.","Drive and catch in a front squat, then stand.","Dip, drive and catch overhead on bent knees.","Stand tall, then guide a light bar back down."],
      fr:["Départ au sol, dos neutre.","Pousse, reçois en squat avant et remonte.","Fléchis, pousse et reçois bras tendus, jambes fléchies.","Redresse-toi puis accompagne la barre légère en bas."]}},
  blocks(false),blocks(true),blocks(false,true),blocks(true,true),
  split(),split(false,true),split(true),
  lift("frankenstein-squat","Frankenstein squat","Squat avant bras tendus",[[0,front],[.5,bottomFront],[1,front]],
    "Balance a light bar across your front delts, arms forward.|Squat with chest high and heels down.|Stand without letting the arms drop.",
    "Barre légère sur les épaules devant, bras tendus.|Descends en gardant la poitrine haute, talons au sol.|Remonte sans baisser les bras.",
    {props:[{type:"barbell",at:"front"}],load:15,tempo:"slow",up:false,pose:d=>standing({legs:foot(.18,21),lean:4+25*d,bend:6+111*d,shrug:-20-6*d,arms:{shoulder:[86+24*d,4,0],elbow:4,open:true}})}),
  sled(),sled(true),
  {id:"crucifix",en:"Crucifix hold",fr:"Maintien en croix avec haltères",area:"full-body",gear:["dumbbell"],main:["side-delts"],help:["forearms","traps"],
    props:[{type:"dumbbells"}],tempo:"hold",a:standing({arms:{shoulder:[90,87,0],elbow:6,grip:90}}),
    steps:{en:["Choose very light dumbbells.","Raise both arms to shoulder height and hold.","Lower before your shoulders start to shrug."],
    fr:["Choisis des haltères très légers.","Monte les bras à hauteur des épaules et tiens.","Redescends avant de hausser les épaules."]}},
  {id:"wide-stance-stiff-leg",en:"Wide stance stiff legs",fr:"Soulevé de terre jambes semi-tendues, pieds écartés",area:"full-body",gear:["barbell"],main:["hamstrings","glutes"],help:["adductors","lower-back"],
    props:[{type:"barbell"}],up:false,pose:d=>hinged(4+65*d,13,{legs:foot(.285,19),arms:along(.18)}),
    steps:{en:["Stand wide with a close grip and soft knees.","Send the hips back, keeping the bar close.","Stand by extending the hips. Stop before your back rounds."],
      fr:["Pieds écartés, prise serrée et genoux souples.","Recule les hanches en gardant la barre proche.","Tends les hanches pour remonter. Ne laisse pas le dos s’arrondir."]}},
];
