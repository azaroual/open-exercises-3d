import type { Arm, Exercise, Gear, Pose, Prop } from "../types.ts";
import { standing, hang, seated, hinged, supine, foot, flat, plank, byChest, onBar, kneeling, mix } from "../postures.ts";

type Name = [string, string, string, ...string[]];
const title = ([id, fr, en, ...also]: Name) => ({ id, fr, en, also });
const seat: Prop = { type: "bench", length: .62, pos: [0,0,-.12] };
const bench: Prop = { type: "bench", pos: [0,0,-.17] };
const bar = (ez = false): Prop => ({ type: "barbell", ez, plates: "small", length: 1.3 });
const db = (one = false): Prop => ({ type: "dumbbells", side: one ? "l" : undefined });
const curlSteps = (fr: string, en: string, alt=false) => ({
  fr: [fr, "Plie les coudes sans avancer les épaules.", alt?"Redescends lentement puis change de bras.":"Redescends lentement jusqu’à presque tendre les bras.", "À éviter : prendre de l’élan avec le dos."],
  en: [en, "Bend your elbows without rolling your shoulders forward.", alt?"Lower slowly, then switch arms.":"Lower slowly to nearly straight arms.", "Avoid: swinging your torso."],
});
function curl(name: Name, gear: Gear, grip = 0, width = .2, style = ""): Exercise {
  const alt = style === "alt" || style === "cross", one = style === "one", cable = gear === "cable", free = gear === "dumbbell" || gear === "band" || gear === "kettlebell";
  const props: Prop[] = [free ? gear === "band" ? { type: "band", from: "feet" } : gear === "kettlebell" ? {type:"kettlebell"} : db(one)
    : cable ? {type:"cable", from:[one ? .24 : 0,.1,.78], grip:one ? "handle" : grip===90 ? "rope" : "bar", side:one?"l":undefined}
    : bar(gear==="ez-bar")];
  const rope = cable && !one && grip === 90;
  const arm = (top:boolean):Arm => ({ shoulder: free || one ? [12,65,style==="wide"?38:style==="cross"?-43:0] : [9,0,0],
    elbow:top?124:12, grip, ...(rope ? {width:.145} : !free && !one ? {bar:"x",width} as const : {}) });
  const pose = (top:boolean) => standing({arms: alt || one ? {l:arm(top),r:one?hang():arm(false)} : arm(top)});
  return {...title(name),area:"arms",gear:[gear],main:grip>=160?["forearms","biceps"]:["biceps"],help:grip>=160?[]:["forearms"],props,
    a:pose(false),b:pose(true),tempo:alt?"alt":"slow",view:{az:cable?65:42},
    steps:curlSteps("Debout, ventre serré, poignets droits et coudes près des flancs.","Stand tall with your core braced, wrists straight and elbows close to your sides.",alt)};
}


function sittingCurl(name:Name, incline=false, style=""):Exercise {
  const alt=style==="alt"||style==="altHammer", angle=incline?30:0;
  // Palms face the thighs at the bottom and turn up as the dumbbells rise.
  const arm=(d:number):Arm=>({shoulder:[incline?32:16,incline?148:80,style==="wide"?38:0],elbow:9+116*d,grip:style==="hammer"||style==="altHammer"?90:style==="wide"?50*(1-d):85*(1-d)});
  const pose=(d:number)=>seated(.43,{lean:-angle,legs:foot(.13,8,.40),arms:alt?{l:arm(d),r:arm(0)}:arm(d)});
  return {...title(name),area:"arms",gear:["dumbbell","bench"],main:["biceps"],help:["forearms"],a:pose(0),b:pose(1),pose,tempo:alt?"alt":"slow",
    props:[db(),incline?{type:"bench",angle:60,pos:[0,0,-.08]}:seat],view:{az:55},
    steps:curlSteps("Assieds-toi, pieds au sol, bras pendants de chaque côté du banc.","Sit with feet planted and arms hanging on either side of the bench.",alt)};
}

const triSteps=(fr:string,en:string)=>({
 fr:[fr,"Tends les bras en gardant les coudes en place.","Replie doucement les coudes sans déplacer les épaules.","À éviter : donner un coup de reins."],
 en:[en,"Straighten your arms with elbows held in place.","Bend the elbows slowly without moving your shoulders.","Avoid: swinging your back."]});
function pushdown(name:Name,style="bar"):Exercise {
 const one=style==="one",band=style==="band",v=style==="v",reverse=style==="reverse";
 const pose=(end:boolean)=>{
 const h:Arm={shoulder:[13,0,0],elbow:end?v?17:9:108,grip:reverse?0:v?142:band?90:180,...(v?{width:.1,bar:[1,-.75,end?-.45:0]} as const:!one&&!band?{width:.18,bar:"x"} as const:{})};
 return standing({lean:10,arms:one?{l:h,r:hang()}:h});};
 return {...title(name),area:"arms",gear:[band?"band":"cable"],main:["triceps"],help:["forearms"],a:pose(false),b:pose(true),view:{az:62},
 props:[band?{type:"band",from:[.18,2.1,.55]}:{type:"cable",from:[one?.2:0,2.12,.62],grip:one?"handle":v?"v":"bar",side:one?"l":undefined}],
 steps:triSteps("Face au point haut, incline un peu le buste et serre les coudes contre tes côtes.","Face the high anchor, lean slightly forward and tuck your elbows by your ribs.")};
}
function kick(name:Name,one=false,sit=false,cable=false):Exercise {
 const pose=(end:boolean)=>{
 const h:Arm={shoulder:[sit?34:27,158,0],elbow:end?7:95,grip:90};
 const arms=one?{l:h,r:{shoulder:[42,25,0],elbow:18,grip:90} as Arm}:h;
 return sit?seated(.43,{lean:56,arms}):hinged(69,28,{arms});};
 return {...title(name),area:"arms",gear:sit?["dumbbell","bench"]:[cable?"cable":"dumbbell"],main:["triceps"],help:["rear-delts"],a:pose(false),b:pose(true),view:{az:78},
 props:[cable?{type:"cable",from:[.29,.34,1.08],grip:"handle",side:"l"}:db(one),...sit?[seat]:[]],
 steps:triSteps("Penche le buste, dos plat, haut des bras parallèle au sol.","Hinge with a flat back and hold the upper arms parallel to the floor.")};
}

function overhead(name:Name,gear:Gear,style=""):Exercise {
 const one=style==="one",sit=style==="sit",low=style==="low"||one,rope=gear==="cable",band=gear==="band",shared=gear==="dumbbell"&&!one,lean=rope&&!low?36:0;
 const pose=(end:boolean)=>{
 const h:Arm=shared?{hand:[.06,(end?2.02:1.64)-(sit?.38:0),end?-.05:-.29],palm:[-1,0,0],elbow:[.56,1,.42]}:{shoulder:[lean?153:174,0,0],elbow:end?gear==="kettlebell"?16:9:103,grip:gear==="ez-bar"?155:gear==="barbell"||gear==="kettlebell"?180:90,
 ...gear==="ez-bar"||gear==="barbell"||gear==="kettlebell"?{bar:"x" as const,width:gear==="kettlebell"?.065:.18}:{}};
 const p:Partial<Pose>={lean,arms:one?{l:h,r:hang()}:h};
 return sit?seated(.43,p):standing({...p,bend:lean?26:7});};
 const prop:Prop=rope?{type:"cable",from:[one?.22:0,low?.15:1.9,-1.05],grip:one?"handle":"rope",side:one?"l":undefined}:band?{type:"band",from:[.21,.2,-.92]}:shared?{type:"dumbbell",hold:"between"}:gear==="kettlebell"?{type:"kettlebell",side:"both"}:one?db(true):bar(gear==="ez-bar");
 return {...title(name),area:"arms",gear:sit?[gear,"bench"]:[gear],main:["triceps"],help:["abs"],a:pose(false),b:pose(true),props:[prop,...sit?[seat]:[]],view:{az:108},
 steps:triSteps("Monte les coudes près des oreilles, ventre serré et côtes basses.","Bring elbows near your ears, brace and keep your ribs down.")};
}

function skull(name:Name,gear:Gear,grip=180,one=false,angle=0):Exercise {
 const dumb=gear==="dumbbell",cable=gear==="cable",band=gear==="band";
 const pose=(end:boolean)=>{
 const h:Arm={shoulder:[106+angle,0,0],elbow:end?9:103,grip,...(!dumb&&!band?{bar:"x",width:.185} as const:{})};
 const arms=one?{l:h,r:{shoulder:[15,80,0],elbow:9,grip:90} as Arm}:h;
 return angle?seated(.43,{lean:angle-90,arms,neck:[0,0]}):supine(.43,{arms});};
 const props:Prop[]=[angle?{type:"bench",angle,pos:[0,0,-.055]}:bench,dumb?db(one):cable?{type:"cable",grip:"bar",from:[0,.16,-1.45]}:band?{type:"band",from:[.21,.1,-1.32]}:bar(gear==="ez-bar")];
 return {...title(name),area:"arms",gear:[gear,"bench"],main:["triceps"],a:pose(false),b:pose(true),props,view:{az:72},
 steps:triSteps("Dos contre le banc, pointe les coudes légèrement vers l’arrière.","Rest your back on the bench and point elbows slightly past vertical toward your head.")};
}

function dip(name:Name,style="bars"):Exercise {
 const rings=style==="rings",low=style==="bench",machine=style==="machine";
 const pose=(bottom:boolean):Pose=>{
 const h:Arm={hand:[.28,machine?bottom?.665:.475:1.04,machine?.17:0],bar:machine?"x":"z",palm:machine?[0,-1,.4]:[-1,0,0],elbow:[.32,-.4,-1]};
 if(machine)return seated(.43,{arms:h});
 if(low)return {pelvis:[0,bottom?.302:.46,.16],lean:0,legs:foot(.14,6,.60),arms:flat(.23,.012,.43,[.3,-.25,-1],0)};
 return {pelvis:[0,bottom?.885:1.14,bottom?.05:0],lean:bottom?10:4,legs:{hip:[8,3,0],knee:65,ankle:30},arms:h};};
 const props:Prop[]=machine?[seat,{type:"lever",pivot:[.36,.63,-.43],to:"hands"}]:[low?{type:"bench",turn:90,pos:[0,0,-.098]}:rings?{type:"rings"}:{type:"dipbars",x:.28,y:1.04}];
 if(machine)for(const x of [-.36,.36])props.push({type:"rod",from:[x,.63,-.43],to:[x,0,-.43]});
 return {...title(name),area:"arms",gear:machine?["machine"]:["bodyweight",low?"bench":rings?"rings":"dip-bars"],main:["triceps"],help:["chest","front-delts"],up:false,a:pose(false),b:pose(true),props,view:{az:58},
 steps:{fr:["Prends appui sur tes mains, épaules basses, poitrine haute.","Plie les coudes vers l’arrière sans forcer l’épaule.","Pousse dans les mains pour tendre les bras.","À éviter : descendre au-delà de ton amplitude confortable."],
 en:["Press into your hands with shoulders down and chest tall.","Bend the elbows back within a comfortable range.","Push through your hands to straighten your arms.","Avoid: forcing the shoulders into a deep stretch."]}};
}
function closePush(incline:boolean):Exercise {
 const pose=(bottom:boolean)=>plank((incline?16:0)+(bottom?5:17),{arms:flat(.135,incline?.51:.64,incline?.43:0,[.18,-1,-1],5)});
 return {...title(incline?["incline-close-push-up","Pompe inclinée serrée","Close-grip incline push-up"]:["close-grip-push-up","Pompe serrée","Close-grip push-up","pompe triceps"]),area:"arms",gear:incline?["bodyweight","bench"]:["bodyweight"],main:["triceps","chest"],help:["abs","front-delts"],up:false,a:pose(false),b:pose(true),props:[incline?{type:"bench",turn:90,pos:[0,0,.54]}:{type:"mat"}],view:{az:55},
 steps:{fr:["Mains sous la poitrine, corps gainé.","Descends en gardant les coudes près des côtes.","Repousse le support sans casser la ligne du corps.","À éviter : laisser tomber le bassin."],en:["Set your hands beneath your chest and brace.","Lower with elbows near your sides.","Press away while keeping a straight body line.","Avoid: sagging hips."]}};
}

function press(name:Name,gear:Gear,style=""):Exercise {
 const floor=style==="floor",dumb=gear==="dumbbell",smith=gear==="smith",reverse=style==="reverse",jm=style==="jm";
 const pose=(bottom:boolean)=>{
 const h=floor?0:.43,w=dumb?floor?.315:.14:reverse?.32:.227;
 const arms:Arm={hand:[w,h+(bottom?floor?.395:jm?.33:.245:.679),bottom?jm?-.26:smith?-.155:-.08:smith?-.155:-.212],palm:dumb?[-1,0,0]:[0,.4,reverse?-1:1],bar:dumb?"z":"x",elbow:[floor?.75:.32,-1,jm?.9:-.25]};
 return supine(h,{arms,reach:-9});};
 const props:Prop[]=[floor?{type:"mat"}:bench,dumb?db():gear==="ez-bar"?bar(true):{type:"barbell"}];
 if(smith)props.push({type:"smith"});
 return {...title(name),area:"arms",gear:floor?[gear]:[gear,"bench"],main:["triceps","chest"],help:["front-delts"],up:false,a:pose(false),b:pose(true),props,view:{az:52,el:17},
 steps:{fr:["Ancre les pieds au sol et rapproche les omoplates.",jm?"Fléchis les coudes vers le plafond en guidant la barre vers le menton.":"Descends lentement, coudes près des flancs.","Pousse en gardant les poignets droits.","À éviter : rebondir en bas ou décoller les fesses."],
 en:["Plant your feet and squeeze your shoulder blades together.",jm?"Bend the elbows toward the ceiling as you guide the bar toward the chin.":"Lower slowly, keeping elbows near your sides.","Press up with straight wrists.","Avoid: bouncing or lifting the hips."]}};
}

function preacher(name:Name,gear:Gear,grip=0,one=false,extend=false,width=.195):Exercise {
 const machine=gear==="machine",dumb=gear==="dumbbell";
 const pose=(top:boolean)=>{
 const h:Arm={shoulder:[47,0,0],elbow:top?107:16,grip,...(!dumb?{bar:"x",width} as const:{})};
 return seated(.43,{arms:one?{l:h,r:hang()}:h});};
 const props:Prop[]=[seat,{type:"pad",size:[.54,.085,.33],pos:[0,.84,.105],tilt:43},{type:"rod",from:[0,.03,.105],to:[0,.84,.105]}];
 if(machine){
 props.push({type:"lever",pivot:[.26,.86,.215],to:"hands"});
 for(const x of [-.26,.26])props.push({type:"rod",from:[x,0,.215],to:[x,.86,.215]});
 }else props.push(dumb?db(one):gear==="cable"?{type:"cable",grip:"bar",from:[0,.16,.99]}:bar(gear==="ez-bar"));
 const setup=["Cale le haut des bras sur le pupitre, épaules basses.","Rest your upper arms on the pad and keep shoulders down."] as const;
 return {...title(name),area:"arms",gear:machine?[gear]:[gear,"bench"],main:[extend?"triceps":"biceps"],help:["forearms"],a:pose(extend),b:pose(!extend),props,view:{az:gear==="barbell"||gear==="ez-bar"?32:62},
 steps:extend?triSteps(...setup):curlSteps(...setup)};
}

function wrist(name:Name,gear:Gear,reverse=false,over=false,one=false):Exercise {
 const sign=reverse?-1:1;
 // Rotate the grip around a fixed wrist, including the offset into the palm.
 const pose=(end:boolean)=>{
 const a=(end?.46:-.56),s=Math.sin(a),c=Math.cos(a),y=over?.61:.646,z=over?.57:.535;
 const h:Arm={hand:[.16,y+.078*s+sign*.031*c,z+.078*c-sign*.031*s],palm:[0,sign*c,-sign*s],bar:"x",wrist:0,elbow:[0,-1,-1]};
 const arms=one?{l:h,r:hang()}:h;
 return over?kneeling({lean:39,legs:{hip:[39,5,0],knee:90,ankle:62},arms}):seated(.43,{lean:41,legs:foot(.17,6,.41),arms});};
 return {...title(name),area:"forearms",gear:[gear,"bench"],main:["forearms"],a:pose(false),b:pose(true),view:{az:gear==="barbell"?42:68,el:17},
 props:[over?{type:"bench",height:.55,length:.73,turn:90,pos:[0,0,.395]}:seat,gear==="cable"?{type:"cable",grip:"bar",from:[0,.09,.81]}:gear==="barbell"?bar():db(one)],
 steps:{fr:[over?"Pose les avant-bras sur le banc, poignets libres.":"Assieds-toi et pose les avant-bras sur les cuisses, mains au-delà des genoux.","Relève les mains en bougeant seulement les poignets.","Laisse redescendre doucement la charge.","À éviter : décoller les avant-bras."],
 en:[over?"Rest your forearms on the bench with wrists clear.":"Sit with forearms on thighs and hands beyond the knees.","Raise your hands by moving only the wrists.","Lower the weight slowly.","Avoid: lifting your forearms."]}};
}

function spider(name:Name,gear:Gear,high=false,grip=0):Exercise {
 const pose=(top:boolean):Pose=>({pelvis:[0,high?.86:.64,0],lean:high?90:55,neck:[-5,-5],reach:4,
 legs:high?{hip:[0,4,0],knee:5,ankle:30}:foot(.24,8,-.745,{tip:43}),
 arms:{shoulder:[high?90:55,0,0],elbow:top?116:10,grip:gear==="ez-bar"?25:grip,...gear==="dumbbell"?{}:{bar:"x" as const,width:.2}}});
 return {...title(name),area:"arms",gear:[gear,"bench"],main:["biceps"],help:["forearms"],a:pose(false),b:pose(true),view:{az:gear==="dumbbell"?62:34},
 props:[high?{type:"bench",height:.755,pos:[0,0,-.32],length:1.28}:{type:"pad",size:[.275,.085,.59],pos:[0,.67,.29],tilt:-35},...high?[]:[{type:"rod",from:[0,0,.12],to:[0,.56,.12]} as Prop],gear==="dumbbell"?db():bar(gear==="ez-bar")],
 steps:curlSteps("Poitrine sur le banc, laisse les bras pendre à la verticale.","Lie chest down on the bench and let your arms hang vertically.")};
}
function zottman(preach=false):Exercise {
 const e=preach?preacher(["dumbbell-zottman-preacher-curl","Curl Zottman au pupitre","Zottman preacher curl"],"dumbbell"):curl(["dumbbell-zottman-curl","Curl Zottman","Zottman curl"],"dumbbell");
 return {...e,pose:(d,t)=>{
 const top=Math.min(1,d*1.12),grip=180*Math.min(1,Math.max(0,(t-.36)/.16),(1-t)/.16);
 return {...e.a,arms:{shoulder:preach?[47,0,0]:[12,65,0],elbow:preach?16+91*top:12+112*top,grip}};},
 steps:{fr:[e.steps.fr[0],"Monte paumes vers le haut, puis tourne les paumes vers le sol.","Redescends en pronation puis retourne les mains.","À éviter : casser les poignets."],en:[e.steps.en[0],"Curl palms up, then turn your palms down.","Lower overhand and rotate back at the bottom.","Avoid: bending the wrists."]}};
}
function cableBiceps(name:Name,style:string):Exercise {
 const high=style==="high",lying=style==="lying",behind=style==="behind";
 const pose=(top:boolean)=>{
 const h:Arm={shoulder:high?[88,90,90]:behind?[19,165,0]:[style==="over"?95:9,0,0],elbow:top?style==="over"?95:116:12,grip:0,...high||behind?{}:{bar:"x" as const,width:.16}};
 return high||behind?standing({arms:behind?{l:h,r:hang()}:h}):supine(.43,{arms:h});};
 return {...title(name),area:"arms",gear:high||behind?["cable"]:["cable","bench"],main:["biceps"],help:["forearms"],a:pose(false),b:pose(true),view:{az:high?24:67},
 props:[{type:"cable",from:high?[1.38,1.9,.05]:behind?[.25,.15,-1]:lying?[0,.55,1.15]:[0,2.1,1.02],grip:high||behind?"handle":"bar",side:behind?"l":undefined},...high||behind?[]:[bench]],
 steps:curlSteps(high?"Entre les poulies, ouvre les bras à hauteur d’épaules.":behind?"Dos à la poulie basse, coude derrière le buste.":"Allonge-toi sur le banc face à la poulie.",high?"Stand between pulleys with upper arms at shoulder height.":behind?"Face away from the low pulley with your elbow behind your torso.":"Lie on the bench with your feet toward the pulley.")};
}

function focus(name:Name,stand=false,both=false,grip=0):Exercise {
 const pose=(top:boolean)=>{
 const h:Arm={shoulder:[stand?65:46,both?0:-10,both?0:-17],elbow:top?116:13,grip,...both?{bar:"x" as const,width:.12}:{}};
 const p:Partial<Pose>={arms:both?h:{l:h,r:{shoulder:[stand?64:53,32,0],elbow:18,grip:90}},legs:foot(.39,24,stand?-.045:.38)};
 return stand?hinged(66,34,p):seated(.43,{...p,lean:46});};
 return {...title(name),area:"arms",gear:stand?["dumbbell"]:[both?"barbell":"dumbbell","bench"],main:["biceps"],help:["forearms"],a:pose(false),b:pose(true),props:[both?bar():db(true),...stand?[]:[seat]],view:{az:34},
 steps:curlSteps("Écarte les genoux, penche-toi et garde le coude entre les cuisses.","Take a wide stance, lean forward and keep the elbow inside the thighs.")};
}
function rotate(reverse=false):Exercise {
 const pose=(grip:number)=>supine(.43,{arms:{shoulder:[12,90,0],elbow:90,grip}});
 return {...title(reverse?["dumbbell-lying-supination","Supination couchée avec haltères","Dumbbell lying supination"]:["dumbbell-lying-pronation","Pronation couchée avec haltères","Dumbbell lying pronation"]),area:"forearms",gear:["bench","dumbbell"],main:["forearms"],a:pose(90),b:pose(reverse?15:160),props:[bench,db()],view:{az:42,el:30},
 steps:{fr:["Sur le dos, garde les coudes près des côtes, pliés à angle droit.",reverse?"Tourne les paumes vers ta tête.":"Tourne les paumes vers les pieds.","Reviens doucement à la prise de départ.","À éviter : bouger les coudes."],en:["Lie back with elbows close to ribs and bent at right angles.",reverse?"Rotate your palms toward your head.":"Rotate your palms toward your feet.","Return slowly to your starting grip.","Avoid: shifting the elbows."]}};
}
function dragCurl():Exercise {
 const e=curl(["barbell-drag-curl","Curl barre glissé","Drag curl"],"barbell");
 return {...e,b:standing({arms:byChest([.22,.025,.165],[0,1,-1],[.12,-.6,-1])}),
 steps:{fr:["Barre devant les cuisses, paumes vers l’avant.","Recule les coudes pour monter la barre le long du corps.","Redescends par le même chemin.","À éviter : hausser les épaules."],en:["Start with the bar at your thighs, palms forward.","Draw elbows back to slide the bar up close to the torso.","Retrace the same path down.","Avoid: lifting your shoulders."]},
 a:standing({arms:byChest([.22,-.35,.17],[0,.2,1],[.12,-.6,-1])})};
}

function bodyExtension(raised=false):Exercise {
 const pose=(top:boolean)=>{
 const h:Arm=raised?{hand:[.195,.87,.7],bar:"x",palm:[0,-1,.3],elbow:[.15,-1,-.15]}:flat(.18,.978,0,[.1,-1,-.12],0);
 return plank(raised?top?49.6:37:top?15.35:8.3,{arms:h});};
 return {...title(raised?["bodyweight-triceps-press","Extension triceps à la barre fixe","Body tricep press"]:["body-up","Extension triceps au sol","Body-up","sphinx push-up"]),area:"arms",gear:raised?["bodyweight","pullup-bar"]:["bodyweight"],main:["triceps"],help:["abs","front-delts"],a:pose(false),b:pose(true),props:[raised?{type:"pullup",y:.87,z:.7}:{type:"mat",z:.13}],view:{az:62},
 steps:{fr:["En planche, mains devant les épaules, abdos serrés.","Pousse dans les mains pour déplier les coudes.","Ramène les coudes vers le bas sans creuser le dos.","À éviter : écarter les coudes."],en:["Brace in a plank with hands ahead of shoulders.","Push through your hands to straighten the elbows.","Lower elbows without arching the back.","Avoid: flaring the elbows."]}};
}
function decline(dumb:boolean):Exercise {
 const e=skull(dumb?["dumbbell-decline-extension","Extension triceps déclinée aux haltères","Decline dumbbell triceps extension"]:["ez-bar-decline-extension","Barre au front déclinée EZ","Decline EZ-bar triceps extension"],dumb?"dumbbell":"ez-bar",dumb?90:155);
 const pose=(end:boolean)=>supine(.53,{lean:-102,neck:[0,0],legs:foot(.2,8,.74),arms:{shoulder:[94,0,0],elbow:end?10:98,grip:dumb?90:155,...dumb?{}:{bar:"x" as const,width:.18}}});
 return {...e,a:pose(false),b:pose(true),props:[{type:"pad",size:[.3,.07,1.3],pos:[0,.424,-.105],tilt:-12},{type:"rod",from:[0,0,-.55],to:[0,.325,-.55]},{type:"rod",from:[0,0,.37],to:[0,.52,.37]},dumb?db():bar(true)]};
}
function kneelingExtension():Exercise {
 const pose=(end:boolean)=>kneeling({pelvis:[0,.54,0],lean:52,legs:{hip:[52,5,0],knee:90,ankle:62},arms:{shoulder:[142,0,0],elbow:end?10:106,grip:90}});
 return {...title(["cable-kneeling-extension","Extension triceps à genoux","Kneeling cable triceps extension"]),area:"arms",gear:["cable"],main:["triceps"],a:pose(false),b:pose(true),props:[{type:"pad",size:[.54,.035,.68],pos:[0,.0175,-.21]},{type:"cable",from:[0,1.95,-.91],grip:"rope"}],view:{az:66},
 steps:triSteps("À genoux, dos à la poulie, incline le buste en gardant le dos plat.","Kneel facing away from the pulley and hinge forward with a flat back.")};
}
function behindWrist():Exercise {
 const pose=(end:boolean)=>{
 const a=end?.53:-.38,s=Math.sin(a),c=Math.cos(a);
 return standing({lean:3,arms:{in:"chest",hand:[.185,-.275-.078*c+.031*s,-.195-.078*s-.031*c],bar:"x",palm:[0,s,-c],wrist:0,elbow:[.3,-1,-1]}});};
 return {...title(["barbell-behind-back-wrist-curl","Flexion des poignets derrière le dos","Behind-the-back barbell wrist curl"]),area:"forearms",gear:["barbell"],main:["forearms"],a:pose(false),b:pose(true),props:[bar()],view:{az:124},
 steps:{fr:["Tiens la barre derrière les cuisses, paumes vers l’arrière.","Fléchis les poignets pour soulever la barre.","Relâche en contrôle.","À éviter : plier les coudes."],en:["Hold the bar behind your thighs with palms facing back.","Flex the wrists to raise the bar.","Release under control.","Avoid: bending the elbows."]}};
}

function partialPress(name:Name,style:string):Exercise {
 const board=style==="board",pin=style==="pin",bands=style==="band",power=style==="power";
 const pose=(bottom:boolean)=>supine(.43,{arms:onBar(power?.39:.335,bottom?pin?.81:board?.765:power?.69:.665:power?1.07:1.09,bottom?-.10:-.20,[0,.4,1],[.7,-.85,.1]),reach:-12,spine:power?[-10,9]:[-3,3]});
 const props:Prop[]=[bench,{type:"barbell"}];
 if(board)props.push({type:"box",size:[.2,.099,.23],pos:[0,.648,-.1]});
 if(pin||bands)for(const x of [-.57,.57]){
 for(const z of [-.5,.26])props.push({type:"rod",from:[x,0,z],to:[x,1.66,z]});
 const y=pin?.774:1.65;
 props.push({type:"rod",from:[x,y,-.5],to:[x,y,.26]});
 }
 if(bands)props.push({type:"band",from:[.57,1.65,-.18]});
 return {...title(name),area:"arms",gear:bands?["barbell","band","bench"]:["barbell","bench"],main:["triceps","chest"],help:["front-delts"],up:false,a:pose(false),b:pose(true),props,view:{az:46,el:17},
 steps:{fr:[board?"Fais maintenir la cale sur ta poitrine par un partenaire.":pin?"Règle les butées à la même hauteur de chaque côté.":bands?"Fixe les élastiques symétriquement en haut du cadre.":"Serre les omoplates, ancre les pieds et garde les fesses sur le banc.","Descends la barre en contrôle et marque un arrêt en bas.","Repousse la barre en gardant les poignets droits.","À éviter : rebondir ou décoller le bassin."],
 en:[board?"Have a partner steady the board on your chest.":pin?"Set the safety pins at equal height.":bands?"Secure the bands evenly at the top of the rack.":"Set your shoulder blades, plant your feet and keep hips on the bench.","Lower the bar under control and pause at the bottom.","Press up with straight wrists.","Avoid: bouncing or lifting the hips."]}};
}
function tate():Exercise {
 const pose=(top:boolean)=>supine(.43,{arms:{hand:top?[.295,1.09,-.2]:[.104,.793,-.155],bar:top?[1,0,0]:[.28,1,0],palm:[0,.28,1],elbow:[1,-.12,.2]}});
 return {...title(["dumbbell-tate-press","Développé Tate","Tate press"]),area:"arms",gear:["bench","dumbbell"],main:["triceps"],help:["chest"],a:pose(false),b:pose(true),props:[bench,db()],view:{az:20,el:22},
 steps:{fr:["Sur le banc, place les haltères près de la poitrine, coudes ouverts.","Déplie les coudes pour lever les haltères au-dessus des épaules.","Incline doucement les haltères vers l’intérieur en redescendant.","À éviter : cogner la poitrine."],en:["Lie back with dumbbells near your chest, elbows out.","Extend the elbows to raise the dumbbells over your shoulders.","Tip the weights inward as you lower slowly.","Avoid: hitting the chest."]}};
}

function extraCurl(style:"supine"|"standing"|"plate"):Exercise {
 const lying=style==="supine",single=style==="standing";
 const name:Name=lying?["dumbbell-supine-curl","Curl allongé sur le dos","Lying supine dumbbell curl"]:single?["dumbbell-standing-preacher-curl","Curl unilatéral sur dossier incliné","Standing one-arm dumbbell curl over incline bench"]:["plate-reverse-curl","Curl inversé au disque","Reverse plate curl"];
 const pose=(top:boolean)=>{
 if(lying)return supine(.43,{arms:{shoulder:[61,158,0],elbow:top?122:16,grip:top?0:60}});
 if(single)return standing({balance:false,pelvis:[0,.92,-.05],lean:0,arms:{l:{shoulder:[47,0,0],elbow:top?107:16,grip:0},r:hang()}});
 return standing({arms:{shoulder:[16,0,0],elbow:top?109:14,grip:180,width:.19,bar:"x"}});};
 const props:Prop[]=lying?[bench,db()]:single?[db(true),{type:"pad",size:[.28,.085,.36],pos:[.18,1.17,.085],tilt:43},{type:"rod",from:[.18,0,.24],to:[.18,1.07,.19]}]:[{type:"plate"}];
 return {...title(name),area:"arms",gear:lying||single?["dumbbell","bench"]:["plate"],main:["biceps"],help:["forearms"],a:pose(false),b:pose(true),props,view:{az:62},
 steps:curlSteps(lying?"Allonge-toi sur le banc, bras de chaque côté, sans forcer les épaules.":single?"Appuie le haut du bras sur le dossier incliné.":"Debout, saisis les bords du disque en pronation.",lying?"Lie back with arms beside the bench in a comfortable shoulder range.":single?"Brace your upper arm on the inclined backrest.":"Stand and take an overhand grip on the rim of the plate.")};
}
function unilateralFloor():Exercise {
 const e=press(["dumbbell-one-arm-floor-press","Développé au sol à un bras","One-arm dumbbell floor press"],"dumbbell","floor");
 const unilateral=(p:Pose):Pose=>({...p,arms:{l:p.arms as Arm,r:{shoulder:[32,98,0],elbow:5,grip:180,open:true}}});
 return {...e,a:unilateral(e.a!),b:unilateral(e.b!),props:[{type:"mat"},db(true)]};
}

function comboPress():Exercise {
 const base=decline(false);
 const pos=(y:number,z:number):Pose=>({...base.a,arms:onBar(.2,y,z,[0,.3,1],[.2,-1,.3])});
 const low=pos(.724,-.079),high=pos(1.09,-.195);
 return {...base,...title(["ez-bar-decline-press-extension","Développé serré décliné et barre au front","Decline close-grip bench to skull crusher"]),help:["chest"],seconds:7,
 pose:(d)=>d<.5?mix(low,high,2*d):pos(.77+.32*Math.cos((2*d-1)*1.48),-.195-.32*Math.sin((2*d-1)*1.48)),
 steps:{fr:["Sur le banc décliné, tiens la barre en prise serrée au-dessus de la poitrine.","Développe la barre puis fléchis les coudes pour la guider vers le front.","Retends les bras et reviens au-dessus de la poitrine.","À éviter : charger lourd ou toucher le visage."],en:["On a decline bench, hold the bar close-grip just above your chest.","Press up, then bend your elbows to guide the bar toward the forehead.","Straighten the arms and lower back to the chest.","Avoid: heavy loading or touching the face."]}};
}
function barRotation():Exercise {
 const pose=(top:boolean)=>{
 const a=top?.36:-.38,c=Math.cos(a),s=Math.sin(a);
 return standing({arms:{in:"chest",hand:[.21,-.07+.078*s-.031*c,.275+.078*c+.031*s],palm:[0,-c,s],wrist:0,bar:"x",elbow:[.1,-1,-1]}});};
 return {...title(["barbell-wrist-rotation","Rotation de barre aux poignets","Wrist rotations with straight bar"]),area:"forearms",gear:["barbell"],main:["forearms"],help:["biceps"],a:pose(false),b:pose(true),props:[{type:"barbell",length:1.15,plates:"none"}],view:{az:52},steps:{fr:["Tiens une barre légère en pronation, coudes au corps à angle droit.","Fais tourner la barre en relevant les mains.","Tourne dans l’autre sens sans bouger les avant-bras.","À éviter : hausser les épaules."],en:["Hold a light bar overhand with elbows tucked and bent at right angles.","Roll the bar by lifting your knuckles.","Reverse direction without moving the forearms.","Avoid: shrugging."]}};
}

function flexorCurl():Exercise {
 const base=sittingCurl(["dumbbell-flexor-incline-curl","Curl incliné poignets fléchis","Flexor incline dumbbell curl"],true);
 // Keep a small fixed flexion between the forearm and the hand through the curl.
 return {...base,pose:(d)=>{
 const a=(15+98*d)*Math.PI/180,b=a+.24,c=Math.cos(b),s=Math.sin(b);
 return seated(.43,{lean:-30,arms:{hand:[.25,.677-.25*Math.cos(a)-.078*c+.031*s,-.239+.25*Math.sin(a)+.078*s+.031*c],
 palm:[0,s,c],bar:"x",wrist:0,elbow:[.28,-1,-1]}});
 },steps:curlSteps("Dos au dossier, charge légère, poignets légèrement fléchis et fixes.","Rest on the backrest with light weights and hold a slight wrist curl.")};
}

const movements: Exercise[] = [
  curl(["barbell-curl","Curl à la barre","Barbell biceps curl","Barbell curl"],"barbell"),
  curl(["ez-bar-curl","Curl à la barre EZ","EZ-bar curl"],"ez-bar",22),
  curl(["dumbbell-biceps-curl","Curl simultané aux haltères","Dumbbell biceps curl"],"dumbbell"),
  curl(["dumbbell-hammer-curl","Curl marteau","Dumbbell hammer curls"],"dumbbell",90),
  curl(["dumbbell-alternating-hammer-curl","Curl marteau alterné","Alternating hammer curl"],"dumbbell",90,.2,"alt"),
  curl(["cable-curl","Curl à la poulie basse","Cable biceps curl"],"cable"),
  curl(["cable-hammer-curl","Curl marteau à la corde","Cable rope hammer curl"],"cable",90),
  curl(["barbell-reverse-curl","Curl inversé à la barre","Reverse barbell curl"],"barbell",180),
  curl(["barbell-close-curl","Curl barre prise serrée","Close-grip barbell curl"],"barbell",0,.115),
  curl(["barbell-wide-curl","Curl barre prise large","Wide-grip barbell curl"],"barbell",0,.31),
  curl(["ez-bar-close-curl","Curl EZ serré","Close-grip EZ curl"],"ez-bar",25,.12),
  curl(["cable-reverse-curl","Curl inversé à la poulie","Reverse cable curl"],"cable",180),
  curl(["cable-one-arm-curl","Curl unilatéral à la poulie","One-arm cable curl"],"cable",0,.2,"one"),
  curl(["dumbbell-reverse-curl","Curl inversé aux haltères","Dumbbell reverse curl"],"dumbbell",180),
  curl(["dumbbell-wide-curl","Curl haltères en ouverture","Standing inner biceps curl"],"dumbbell",0,.2,"wide"),
  curl(["band-curl","Curl à l’élastique","Band curl"],"band"),
  curl(["dumbbell-cross-hammer-curl","Curl marteau croisé","Cross-body hammer curl"],"dumbbell",90,.2,"cross"),
  sittingCurl(["dumbbell-incline-curl","Curl incliné aux haltères","Dumbbell incline curl","Dumbbell incline biceps curl"],true),
  sittingCurl(["dumbbell-incline-alternating-curl","Curl incliné alterné","Alternating incline dumbbell curl"],true,"alt"),
  sittingCurl(["dumbbell-incline-hammer-curl","Curl marteau incliné","Incline hammer curl"],true,"hammer"),
  sittingCurl(["dumbbell-incline-wide-curl","Curl incliné en ouverture","Incline inner biceps curl"],true,"wide"),
  sittingCurl(["dumbbell-seated-curl","Curl assis aux haltères","Seated dumbbell curl"]),
  sittingCurl(["dumbbell-seated-wide-curl","Curl assis en ouverture","Seated inner biceps curl"],false,"wide"),
  sittingCurl(["dumbbell-seated-hammer-curl","Curl marteau assis","Seated hammer curl"],false,"hammer"),
  pushdown(["cable-triceps-pushdown","Extension triceps à la barre droite","Triceps pushdown (straight bar)","Triceps bar extension"]),
  pushdown(["cable-reverse-pushdown","Extension poulie en supination","Reverse grip triceps pushdown"],"reverse"),
  pushdown(["cable-v-pushdown","Extension à la barre en V","V-bar triceps pushdown"],"v"),
  pushdown(["cable-one-arm-pushdown","Extension poulie à un bras","One-arm cable triceps pushdown"],"one"),
  pushdown(["band-pushdown","Extension triceps à l’élastique","Band pushdown"],"band"),
  kick(["dumbbell-kickback","Kickback à un bras","Dumbbell kickback","Standing bent-over one-arm dumbbell triceps extension"],true),
  kick(["dumbbell-double-kickback","Kickback à deux bras","Two-arm dumbbell kickback"]),
  kick(["dumbbell-seated-kickback","Kickback assis à un bras","Seated single-arm dumbbell kickback"],true,true),
  kick(["dumbbell-seated-double-kickback","Kickback assis à deux bras","Seated two-arm dumbbell kickback"],false,true),
  kick(["cable-kickback","Kickback à la poulie","Cable kickback"],true,false,true),
  overhead(["dumbbell-overhead-extension","Extension nuque avec haltère","Overhead triceps extension (dumbbell)","Overhead triceps extension","French press"],"dumbbell"),
  overhead(["dumbbell-seated-extension","Extension nuque assis","Seated triceps press"],"dumbbell","sit"),
  overhead(["dumbbell-one-arm-extension","Extension nuque unilatérale","One-arm dumbbell overhead extension"],"dumbbell","one"),
  overhead(["barbell-overhead-extension","Extension nuque à la barre","Standing overhead barbell triceps extension"],"barbell"),
  overhead(["kettlebell-overhead-extension","Extension nuque avec kettlebell","Kettlebell overhead triceps extension"],"kettlebell"),
  overhead(["cable-rope-overhead-extension","Extension au-dessus de la tête à la corde","Cable rope overhead triceps extension"],"cable"),
  overhead(["cable-low-extension","Extension nuque à la poulie basse","Low cable triceps extension"],"cable","low"),
  overhead(["cable-one-arm-overhead-extension","Extension nuque unilatérale poulie basse","One-arm low cable overhead extension"],"cable","one"),
  overhead(["band-overhead-extension","Extension nuque à l’élastique","Band overhead triceps extension"],"band"),
  skull(["ez-bar-skullcrusher","Barre au front EZ","EZ-bar skullcrusher","Lying triceps press"],"ez-bar",155),
  skull(["barbell-lying-extension","Extension barre derrière la tête couché","Lying close-grip barbell triceps extension behind the head"],"barbell"),
  skull(["dumbbell-lying-extension","Extension couchée aux haltères","Lying dumbbell triceps extension"],"dumbbell",90),
  skull(["dumbbell-lying-pronated-extension","Extension couchée en pronation","Pronated dumbbell triceps extension"],"dumbbell"),
  skull(["dumbbell-one-arm-pronated-extension","Extension couchée unilatérale en pronation","One-arm pronated dumbbell triceps extension"],"dumbbell",180,true),
  skull(["dumbbell-one-arm-supinated-extension","Extension couchée unilatérale en supination","One-arm supinated dumbbell triceps extension"],"dumbbell",0,true),
  skull(["band-skullcrusher","Extension couchée à l’élastique","Band skull crusher"],"band",90),
  skull(["cable-lying-extension","Extension couchée à la poulie","Cable lying triceps extension"],"cable"),
  skull(["barbell-incline-extension","Barre au front inclinée","Incline barbell triceps extension"],"barbell",180,false,35),
  skull(["cable-incline-extension","Extension inclinée à la poulie","Cable incline triceps extension"],"cable",180,false,35),
  dip(["bench-dips","Dips sur banc","Bench dips"],"bench"),
  dip(["parallel-bar-dip","Dips aux barres parallèles","Parallel bar dip","Triceps dips"]),
  dip(["rings-dip","Dips aux anneaux","Ring dips"],"rings"),
  dip(["machine-dip","Dips à la machine","Seated dip machine"],"machine"),
  closePush(false),closePush(true),
  press(["barbell-close-grip-press","Développé couché serré","Close-grip barbell bench press"],"barbell"),
  press(["ez-bar-close-press","Développé serré barre EZ","Close-grip EZ-bar press"],"ez-bar"),
  press(["smith-close-press","Développé serré à la barre guidée","Smith machine close-grip bench press"],"smith"),
  press(["dumbbell-close-press","Développé serré aux haltères","Close-grip dumbbell press"],"dumbbell"),
  press(["barbell-reverse-press","Développé couché en supination","Reverse grip triceps bench press"],"barbell","reverse"),
  press(["barbell-floor-press","Développé au sol à la barre","Barbell floor press"],"barbell","floor"),
  press(["dumbbell-floor-press","Développé au sol aux haltères","Dumbbell floor press"],"dumbbell","floor"),
  press(["barbell-jm-press","Développé JM","JM press","Lying close-grip triceps press to chin"],"barbell","jm"),
  preacher(["barbell-preacher-curl","Curl au pupitre à la barre","Biceps preacher curls","Preacher curl","Larry Scott"],"barbell"),
  preacher(["ez-bar-preacher-curl","Curl au pupitre barre EZ","EZ-bar preacher curl"],"ez-bar",22),
  preacher(["ez-bar-reverse-preacher-curl","Curl inversé au pupitre","Reverse EZ-bar preacher curl"],"ez-bar",165),
  preacher(["dumbbell-preacher-curl","Curl au pupitre à deux haltères","Two-arm dumbbell preacher curl"],"dumbbell"),
  preacher(["dumbbell-one-arm-preacher-curl","Curl au pupitre unilatéral","One-arm dumbbell preacher curl"],"dumbbell",0,true),
  preacher(["dumbbell-hammer-preacher-curl","Curl marteau au pupitre","Dumbbell hammer preacher curl"],"dumbbell",90,true),
  preacher(["dumbbell-double-hammer-preacher-curl","Curl marteau au pupitre à deux haltères","Two-arm dumbbell hammer preacher curl"],"dumbbell",90),
  preacher(["cable-preacher-curl","Curl au pupitre à la poulie","Cable preacher curl"],"cable"),
  preacher(["machine-preacher-curl","Curl au pupitre guidé","Machine preacher curl","Machine bicep curl"],"machine"),
  preacher(["machine-triceps-extension","Extension triceps à la machine","Machine triceps extension"],"machine",180,false,true),
  wrist(["barbell-seated-wrist-curl","Flexion des poignets assis à la barre","Seated barbell wrist curl"],"barbell",false,false,false),
  wrist(["barbell-seated-reverse-wrist-curl","Extension des poignets assis à la barre","Seated barbell reverse wrist curl"],"barbell",true,false,false),
  wrist(["dumbbell-seated-wrist-curl","Flexion des poignets assis aux haltères","Seated dumbbell wrist curl"],"dumbbell",false,false,false),
  wrist(["dumbbell-seated-reverse-wrist-curl","Extension des poignets assis aux haltères","Seated dumbbell reverse wrist curl"],"dumbbell",true,false,false),
  wrist(["dumbbell-one-arm-seated-wrist-curl","Flexion des poignets assis à un haltère","Seated one-arm dumbbell wrist curl"],"dumbbell",false,false,true),
  wrist(["dumbbell-one-arm-seated-reverse-wrist-curl","Extension des poignets assis à un haltère","Seated one-arm dumbbell reverse wrist curl"],"dumbbell",true,false,true),
  wrist(["cable-seated-wrist-curl","Flexion des poignets assis à la poulie","Seated cable wrist curl"],"cable",false,false,false),
  wrist(["barbell-bench-wrist-curl","Flexion des poignets sur banc à la barre","Over-bench barbell wrist curl"],"barbell",false,true,false),
  wrist(["barbell-bench-reverse-wrist-curl","Extension des poignets sur banc à la barre","Over-bench barbell reverse wrist curl"],"barbell",true,true,false),
  wrist(["dumbbell-bench-wrist-curl","Flexion des poignets sur banc aux haltères","Over-bench dumbbell wrist curl"],"dumbbell",false,true,false),
  wrist(["dumbbell-bench-reverse-wrist-curl","Extension des poignets sur banc aux haltères","Over-bench dumbbell reverse wrist curl"],"dumbbell",true,true,false),
  spider(["ez-bar-spider-curl","Curl araignée EZ","Spider curl"],"ez-bar"),
  spider(["barbell-spider-curl","Curl barre sur banc incliné ventral","Prone incline barbell curl"],"barbell"),
  spider(["dumbbell-spider-curl","Curl araignée aux haltères","Dumbbell prone incline curl"],"dumbbell"),
  spider(["barbell-high-bench-curl","Curl barre sur banc haut","Lying high bench barbell curl"],"barbell",true),
  zottman(),zottman(true),
  cableBiceps(["cable-high-curl","Curl vis-à-vis en hauteur","High cable curls","Overhead cable curl"],"high"),
  cableBiceps(["cable-lying-curl","Curl couché à la poulie basse","Lying cable curl"],"lying"),
  cableBiceps(["cable-lying-high-curl","Curl couché à la poulie haute","Lying close-grip high cable curl"],"over"),
  cableBiceps(["cable-bayesian-curl","Curl bayésien","Bayesian cable curl"],"behind"),
  focus(["dumbbell-concentration-curl","Curl concentré","Concentration curls"]),
  focus(["dumbbell-standing-concentration-curl","Curl concentré debout","Standing concentration curl"],true),
  focus(["barbell-concentration-curl","Curl concentré serré à la barre","Seated close-grip concentration barbell curl"],false,true),
  rotate(),rotate(true),dragCurl(),
  {...curl(["ez-bar-banded-curl","Curl EZ serré avec élastique","Banded close-grip EZ curl"],"ez-bar",25,.12),gear:["ez-bar","band"],props:[bar(true),{type:"band",from:"feet"}]},
  {...overhead(["band-fast-overhead-extension","Extension nuque dynamique à l’élastique","Speed band overhead triceps extension"],"band"),tempo:"fast"},
  bodyExtension(),bodyExtension(true),decline(true),decline(false),kneelingExtension(),behindWrist(),
  partialPress(["barbell-board-press","Développé couché sur cale","Board press"],"board"),
  partialPress(["barbell-pin-press","Développé couché sur butées","Pin press"],"pin"),
  partialPress(["barbell-reverse-band-press","Développé couché assisté par élastiques","Reverse band bench press"],"band"),
  partialPress(["barbell-powerlifting-press","Développé couché de force athlétique","Powerlifting bench press"],"power"),
  tate(),
  extraCurl("supine"),extraCurl("standing"),extraCurl("plate"),unilateralFloor(),
  comboPress(),barRotation(),
  flexorCurl(),
];

// Catalogue discovery flattens every module export. Keep the builders on the array.
export const arms = Object.assign(movements, {curl,sittingCurl,preacher,spider,wrist,kick,skull,overhead,bar,seat,db,focus,dragCurl,zottman,press,behindWrist});
