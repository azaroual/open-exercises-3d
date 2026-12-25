// Building blocks of the cardio exercises.
import type { Arm, Exercise, Leg, Pose, Prop, V3 } from "../types.ts";
import { flat, plank, mix } from "../postures.ts";

export const rhythm = (id:string,en:string,fr:string,seconds:number,pose:NonNullable<Exercise["pose"]>,english:string,french:string,options:Partial<Exercise>={}):Exercise=>({
  id,en,fr,area:"cardio",gear:["bodyweight"],main:["quads","glutes"],help:["calves","hamstrings"],tempo:"cycle",seconds,pose,
  steps:{en:english.split("|"),fr:french.split("|")},view:{az:65,el:9},...options
});
export const tau=Math.PI*2;
export const step=(z:number,y=0,tip=0,w=.1):Leg=>({foot:[w,y,z],tip});
export const swing=(angle:number,elbow=85,open=false):Arm=>({shoulder:[angle,0,0],elbow,open});
export const rod=(from:V3|string,to:V3|string,r=.026):Prop=>({type:"rod",from,to,r});
export const console=(from:number,h:number,z:number):Prop[]=>[rod([0,from,z],[0,h,z]),{type:"pad",size:[.5,.2,.07],pos:[0,h,z],tilt:-18}];
export function gait(id:string,en:string,fr:string,seconds:number,frames:number[][],cue:string,conseil:string,belt=false):Exercise {
  return rhythm(id,en,fr,seconds,(_,t)=>{
    const sample=(u:number)=>{
      const x=u%1*frames.length,i=Math.floor(x);
      return frames[i].map((v,j)=>v+(frames[(i+1)%frames.length][j]-v)*(x-i));
    };
    const [z,y,tip,h,a]=sample(t), [rz,ry,rt,,ra]=sample(t+.5);
    return {pelvis:[0,h+(belt?.12:0),0],lean:seconds>1?4:9,legs:{l:step(z,y+(belt?.12:0),tip),r:step(rz,ry+(belt?.12:0),rt)},
      arms:{l:swing(a,seconds>1?27:85,seconds>1),r:swing(ra,seconds>1?27:85,seconds>1)}};
  },"Stand tall and look ahead.|"+cue+"|Keep the opposite arm moving and land quietly.","Grandis-toi, regard devant.|"+conseil+"|Avance le bras opposé et pose le pied en douceur.",
  belt?{gear:["machine"],props:[{type:"box",size:[.72,.12,1.9],pos:[0,0,0],soft:true},...console(.12,1.36,.90),...[-.36,.36].flatMap(x=>[rod([x,.12,.86],[x,1.06,.80],.02),rod([x,1.06,.80],[x,1.04,.32],.018),rod([x,.72,.82],[x,1.045,.48],.014)])]}:{});
}
// Ankle depth, sole height, heel lift, pelvis height and opposite arm drive.
export const run=[[.19,0,0,.905,-36],[-.045,0,0,.872,-16],[-.32,0,27,.918,13],[-.55,.085,54,.958,29],[-.59,.23,66,.905,30],[-.37,.32,54,.872,10],[-.04,.245,28,.918,-20],[.18,.11,5,.958,-38]];
export const walk=[[.24,.035,-14,.918,-19],[.11,0,0,.934,-12],[-.04,0,0,.946,0],[-.19,0,8,.934,11],[-.35,0,27,.918,20],[-.33,.034,38,.934,12],[-.08,.085,16,.946,0],[.17,.07,-8,.934,-12]];
export const knees=[[0,0,0,.905,0],[-.05,0,12,.925,24],[-.1,.04,24,.955,33],[-.04,.23,21,.925,23],[.12,.36,9,.905,0],[.28,.42,4,.925,-27],[.26,.34,4,.955,-37],[.12,.16,0,.925,-24]];
export const kicks=knees.map((p,i)=>i<3?p:[[-.42,.25,60],[-.60,.615,122],[-.57,.50,105],[-.27,.24,45],[-.08,.10,18]][i-3].concat(p.slice(3)));
export const machine:Partial<Exercise>={gear:["machine"]};
export function bike(recumbent=false,fan=false):Exercise {
  const y=recumbent?.36:.29,z=recumbent?.58:.19,h=recumbent?.55:1.04;
  const props:Prop[]=[rod([0,.045,-.36],[0,.045,.93],.044),rod([0,.045,0],[0,h-.14,0],.042),
    {type:"pad",size:[recumbent?.41:.23,.06,.27],pos:[0,h-.148,0]},
    rod([0,.045,.84],[0,y,z+.05],.05),rod([-.045,y,z+.05],[.045,y,z+.05],.07),{type:"lever",pivot:[.045,y,z+.05],to:"feet",r:.013}];
  if(recumbent)props.push({type:"pad",pos:[0,.8,-.25],size:[.41,.63,.055],tilt:-19},rod([-.32,.49,.11],[.32,.49,.11]));
  else if(fan){
    for(let i=0;i<16;i++){
      const rim=(a:number):V3=>[0,.34+.31*Math.cos(a*tau/16),.81+.31*Math.sin(a*tau/16)];
      props.push(rod(rim(i),rim(i+1),.023),rod([0,.34,.81],rim(i),.012));
    }
    props.push({type:"lever",pivot:[.28,.32,.71],to:"hands"});}
  else props.push(rod([0,.04,.84],[0,1.3,.72]),rod([-.32,1.3,.72],[.32,1.3,.72]));
  return rhythm(recumbent?"recumbent-bike":fan?"fan-bike":"stationary-bike",recumbent?"Recumbent bike":fan?"Fan bike":"Bicycling, stationary",
    recumbent?"Vélo semi-allongé":fan?"Vélo à air":"Vélo d’appartement",.86,(_,t)=>{
      const pedal=(s:number)=>step(z+s*.150*Math.sin(t*tau),y-.02+s*.150*Math.cos(t*tau),0,.135);
      const hand=(s:number):Arm=>({hand:recumbent?[.29,.49,.11]:fan?[.28,1.35,.55+s*.19*Math.cos(t*tau)]:[.25,1.3,.72],bar:"x",elbow:[.7,-1,-1]});
      return {pelvis:[0,h,0],lean:recumbent?-19:fan?20:34,legs:{l:pedal(1),r:pedal(-1)},arms:{l:hand(1),r:hand(-1)}};
    },"Adjust the saddle for a soft knee at full reach.|"+(fan?"Push and pull as you pedal.":"Turn the pedals smoothly.")+"|Keep the hips level throughout.",
    "Règle la selle pour garder le genou souple en extension.|"+(fan?"Pousse et tire en pédalant.":"Pédale régulièrement.")+"|Garde le bassin stable.",{...machine,props});
}
export function pedals(stairs=false):Exercise {
  const front=stairs?.62:.80, props:Prop[]=[rod([0,.04,-.62],[0,.04,front],.04),rod([-.24,.03,-.62],[.24,.03,-.62],.03),rod([-.24,.03,front],[.24,.03,front],.03),...console(.04,1.45,front+.04)];
  for(const s of [-1,1]){
    const foot=s===1?"footL":"footR";
    if(stairs)props.push(rod([s*.14,.10,-.60],foot),rod([s*.31,1.02,front-.02],[s*.31,.98,-.04],.018),rod([0,1.04,front+.04],[s*.31,1.02,front-.02],.02),rod([s*.31,.98,-.04],[s*.24,.03,-.2],.018));
    else props.push(rod([s*.15,.32,-.62],foot),rod([s*.20,.40,front],foot),rod([s*.24,.03,-.62],[s*.15,.32,-.62]),rod([0,.62,front],[s*.30,.62,front],.022));
  }
  if(!stairs)props.push({type:"lever",pivot:[.30,.62,front],to:"hands"});
  return rhythm(stairs?"stair-stepper":"elliptical",stairs?"Stair stepper":"Elliptical trainer",stairs?"Stepper à pédales":"Vélo elliptique",1.24,(_,t)=>{
    const x=Math.sin(t*tau),y=Math.cos(t*tau);
    const pedal=(s:number)=>step(stairs?.03:.24*x*s,.22+s*y*(stairs?.13:.075),0,.14);
    const hand=(s:number):Arm=>stairs?{hand:[.31,.995,.20],bar:[0,.06,1],palm:[-1,0,0],elbow:[.5,0,-1]}:{hand:[.30,1.27+.03*x*s,.44-.15*x*s],bar:"y",palm:[-1,0,0],elbow:[.7,-1,-.7]};
    return {pelvis:[0,stairs?.98:1.025,0],lean:stairs?10:8,arms:{l:hand(1),r:hand(-1)},legs:{l:pedal(1),r:pedal(-1)}};
  },"Stand on both pedals with a light grip.|"+(stairs?"Press one step down as the other rises.":"Stride smoothly and push the opposite handle.")+"|Change sides without leaning on the handles.",
  "Monte sur les pédales, prise légère.|"+(stairs?"Abaisse une marche en laissant remonter l’autre.":"Allonge le pas en poussant la poignée opposée.")+"|Alterne sans peser sur les poignées.",{...machine,props});
}
export function sequence(t:number,keys:[number,Pose][]):Pose {
  const i=keys.findIndex(([time])=>t<=time);
  if(i<=0)return keys[0][1];
  const [a,p]=keys[i-1],[b,q]=keys[i];
  return mix(p,q,(t-a)/(b-a));
}
export const jumpPose=(h:number,y:number,lean:number,arm:number,z=0,back=0,tip=0):Pose=>({
  pelvis:[0,h,z-back],lean,arms:swing(arm,13,true),legs:step(z,y,tip,.16)
});
export const ready=jumpPose(.94,0,3,7), dip=jumpPose(.68,0,38,-28,0,.19), launch=jumpPose(.992,0,4,91,0,0,37);
export function plyo(id:string,en:string,fr:string,peak:Pose,cue:string,conseil:string):Exercise {
  return rhythm(id,en,fr,1.58,(_,t)=>sequence(t,[[0,ready],[.22,dip],[.34,launch],[.49,peak],[.64,launch],[.78,dip],[1,ready]]),
    "Stand with feet hip-width apart.|Dip and drive upward. "+cue+"|Land softly, knees tracking over toes.",
    "Pieds largeur du bassin.|Fléchis puis pousse vers le haut. "+conseil+"|Amortis, genoux dans l’axe des pieds.");
}
export const top=jumpPose(1.21,.30,3,7,.68);
export const box:Prop={type:"box",size:[.8,.30,.62],pos:[0,0,.74]};
export const crouch:Pose={pelvis:[0,.51,-.08],lean:84,legs:step(0,0,24,.175),arms:flat(.26,.55)};
export const board=plank(17,{arms:flat(.26,.55)},{z:-.91,w:.175});
/** fingers: where they point, in degrees above the horizontal. */
export const rise=(height:number,y:number,angle:number,hand:V3,fingers:number):Pose=>({pelvis:[0,height,0],lean:angle,legs:step(0,y,0,.175),arms:{hand,open:true,palm:[-1,0,0],bar:[0,-Math.cos(fingers*tau/360),Math.sin(fingers*tau/360)],wrist:0,elbow:[.6,-1,-1]}});
export const sprint=run.map(([z,y,tip,h,a],i)=>[z+(i===3?-.05:i===6?.19:0),y+(i>=3&&i<=6?.12:0),tip,h,a*1.35]);
export const guard=(d:number,s:number):Arm=>({hand:[.105-.05*d,.34-.07*d,.20+.41*d],in:"chest",palm:[-1+d,-d,0],bar:[-d,.5*(1-d),-.85*(1-d)],elbow:[s,-1,0]});
export function splitJump(short=false):Exercise{
  return rhythm(short?"scissors-jump":"split-jump",short?"Scissors jump":"Split jump",short?"Sauts en ciseaux":"Fentes sautées alternées",1.56,(d,t)=>{
    const air=Math.sin(t*tau)**2;
    const stride=(s:number)=>step((short?.19:.36)*s-.055,air*.175,Math.max(0,-s)*42,.125);
    return {pelvis:[0,(short?.83:.666)+air*(short?.24:.397),0],lean:12,
      legs:{l:stride(2*d-1),r:stride(1-2*d)},arms:{l:swing(34-63*d),r:swing(63*d-29)}};
  },"Start with one foot forward.|Jump and switch legs in the air.|Land softly, front knee aligned with toes.",
  "Pars un pied devant.|Saute et inverse les jambes en l’air.|Amortis, genou avant dans l’axe du pied.",{also:short?[]:["Alternating split squat jumps"]});
}
export function lateral(single=false):Exercise{
  return rhythm(single?"single-leg-lateral-hop":"lateral-hops",single?"Single-leg lateral hop":"Lateral line hops",single?"Sauts latéraux sur un pied":"Sauts latéraux pieds joints",1.04,(d,t)=>{
    const x=(d-.5)*.37,air=.126*Math.sin(t*tau)**2;
    return {pelvis:[x,.859+1.41*air,0],lean:11,legs:{l:step(0,air,18,x+(single?0:.085)),r:single?{hip:[20,3,0],knee:82,ankle:29}:step(0,air,18,.085-x)},arms:swing(12,65)};
  },single?"Balance on one foot. Change feet after the set.|Hop sideways across an imaginary line.|Spring back with the knee soft.":"Keep feet together.|Hop sideways across an imaginary line.|Spring back with knees soft.",
  single?"Sur un pied, change après la série.|Saute de côté par-dessus une ligne imaginaire.|Reviens en souplesse.":"Pieds joints.|Saute de côté par-dessus une ligne imaginaire.|Reviens en souplesse.",{view:{az:12},main:["calves","quads"],help:["abductors"]});
}
