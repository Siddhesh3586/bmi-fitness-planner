"use strict";
const $=id=>document.getElementById(id);
const state={gender:"male"};
const fmt=n=>Math.round(n).toLocaleString("en-IN");
let shown={cal:0,bmr:0};
function countUp(el,from,to,suffix=""){
  const t0=performance.now(),dur=650;
  function tick(t){const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
    el.textContent=fmt(from+(to-from)*e)+suffix;
    if(p<1)requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}
const PLANS={
  "-450":{note:"Fat-loss plan: strength rakho taaki muscle bache, roz walk pakki. Crash diet nahi — slow aur steady.",days:[
    ["Monday","Full-body strength","Squats, push-ups, rows — 3 rounds","💪 Strength"],
    ["Tuesday","Brisk walk 40 min","Phone pocket me, pace tez rakho","🚶 Cardio"],
    ["Wednesday","Upper body + core","Dips, pike push-ups, plank 3×40s","💪 Strength"],
    ["Thursday","Halki walk + stretching","20 min walk, 10 min mobility","🧘 Recovery"],
    ["Friday","Legs day","Lunges, glute bridge, calf raises","🦵 Legs"],
    ["Saturday","Fun cardio 45 min","Cycling, badminton ya dance — jo pasand ho","🎉 Fun"],
    ["Sunday","Full rest","Neend poori, paani zyada","😴 Rest"]]},
  "0":{note:"Maintain plan: hafte me 3 strength + 2 cardio. Consistency hi progress hai.",days:[
    ["Monday","Full-body strength","Compound moves, form pehle","💪 Strength"],
    ["Tuesday","Walk / cycle 30 min","Aaram se, saans phoolna nahi chahiye","🚶 Cardio"],
    ["Wednesday","Upper body","Push + pull dono barabar","💪 Strength"],
    ["Thursday","Yoga / mobility","20 min, khaaskar hips aur back","🧘 Recovery"],
    ["Friday","Legs + core","Squats, deadlift pattern, dead bug","🦵 Legs"],
    ["Saturday","Khel-kood","Jo game pasand ho, 45 min","🎉 Fun"],
    ["Sunday","Full rest","Kal phir shuru karenge","😴 Rest"]]},
  "350":{note:"Muscle-gain plan: progressive overload — har hafte thoda weight ya ek rep zyada. Protein target miss mat karna.",days:[
    ["Monday","Push day","Chest, shoulders, triceps — 4 sets","💪 Push"],
    ["Tuesday","Pull day","Back aur biceps, rows heavy","💪 Pull"],
    ["Wednesday","Rest + walk","20 min halki walk, khana time pe","🧘 Recovery"],
    ["Thursday","Legs day","Squats main lift, phir accessories","🦵 Legs"],
    ["Friday","Upper pump","Arms aur shoulders superset","💪 Upper"],
    ["Saturday","Full body light","Technique practice, halka weight","🏋️ Skill"],
    ["Sunday","Full rest","Muscle rest me banta hai","😴 Rest"]]}
};
function inputs(){
  return{age:+$("age").value,height:+$("height").value,weight:+$("weight").value,
    activity:+$("activity").value,goal:$("goal").value};
}
function calc(){
  const{age,height,weight,activity,goal}=inputs();
  $("ageVal").textContent=age;$("heightVal").textContent=height;$("weightVal").textContent=weight;
  const totalIn=height/2.54,ft=Math.floor(totalIn/12),inch=Math.round(totalIn%12);
  $("heightFt").textContent=ft+"′"+inch+"″";
  const m=height/100,bmi=weight/(m*m);
  $("bmiNum").textContent=bmi.toFixed(1);
  const angle=Math.max(-82,Math.min(82,(bmi-14)/(40-14)*164-82));
  $("needle").style.transform="rotate("+angle+"deg)";
  let cat;
  if(bmi<18.5)cat="Underweight — khana badhao 🍛";
  else if(bmi<25)cat="Healthy range ✅";
  else if(bmi<30)cat="Overweight — plan shuru karo 💪";
  else cat="Obese range — doctor se salah lo 🩺";
  $("bmiCat").textContent=cat;
  $("healthyRange").textContent="Tumhaari height ke liye healthy weight: "+(18.5*m*m).toFixed(1)+"–"+(24.9*m*m).toFixed(1)+" kg";
  const bmr=10*weight+6.25*height-5*age+(state.gender==="male"?5:-161);
  const tdee=bmr*activity;
  const target=Math.max(1200,Math.round(tdee+ +goal));
  countUp($("calories"),shown.cal,target);shown.cal=target;
  countUp($("bmr"),shown.bmr,bmr);shown.bmr=bmr;
  $("water").textContent=(weight*0.035).toFixed(1);
  $("steps").textContent=goal==="-450"?"10,000":goal==="350"?"7,000":"8,500";
  const protein=Math.round(weight*(goal==="350"?2.0:goal==="-450"?1.8:1.4));
  const fats=Math.round(target*0.25/9);
  const carbs=Math.max(0,Math.round((target-protein*4-fats*9)/4));
  $("proteinG").textContent=protein+" g";$("carbsG").textContent=carbs+" g";$("fatsG").textContent=fats+" g";
  const total=protein+carbs+fats||1;
  $("proteinBar").style.width=(protein/total*100)+"%";
  $("carbsBar").style.width=(carbs/total*100)+"%";
  $("fatsBar").style.width=(fats/total*100)+"%";
  renderWeek(goal);
  localStorage.setItem("fitdost-inputs",JSON.stringify({age,height,weight,activity:$("activity").value,goal,gender:state.gender}));
  return{bmi,target,protein,water:(weight*0.035).toFixed(1),cat};
}
function weekKey(){return "fitdost-week-"+$("goal").value;}
function renderWeek(goal){
  const plan=PLANS[goal];$("planNote").textContent=plan.note;
  let done=[];try{done=JSON.parse(localStorage.getItem(weekKey())||"[]");}catch(e){done=[];}
  const box=$("week");box.innerHTML="";
  plan.days.forEach((d,i)=>{
    const b=document.createElement("button");b.type="button";
    b.className="day"+(done.includes(i)?" done":"");
    b.setAttribute("aria-pressed",done.includes(i)?"true":"false");
    b.innerHTML='<span class="box">✓</span><span><b></b><small></small></span><span class="tag"></span>';
    b.querySelector("b").textContent=d[0]+" — "+d[1];
    b.querySelector("small").textContent=d[2];
    b.querySelector(".tag").textContent=d[3];
    b.addEventListener("click",()=>{
      let cur=[];try{cur=JSON.parse(localStorage.getItem(weekKey())||"[]");}catch(e){}
      cur=cur.includes(i)?cur.filter(x=>x!==i):[...cur,i];
      localStorage.setItem(weekKey(),JSON.stringify(cur));renderWeek(goal);
    });
    box.appendChild(b);
  });
  $("weekScore").textContent=done.length+"/7 din done"+(done.length===7?" 🏆":"");
}
$("resetWeek").addEventListener("click",()=>{localStorage.removeItem(weekKey());calc();});
function setGender(g){
  state.gender=g;
  $("gMale").classList.toggle("on",g==="male");$("gFemale").classList.toggle("on",g==="female");
  $("gMale").setAttribute("aria-pressed",g==="male");$("gFemale").setAttribute("aria-pressed",g==="female");
  calc();
}
$("gMale").addEventListener("click",()=>setGender("male"));
$("gFemale").addEventListener("click",()=>setGender("female"));
["age","height","weight","activity","goal"].forEach(id=>$(id).addEventListener("input",calc));
const PRESETS={student:{age:20,height:170,weight:60,activity:"1.375",goal:"350"},
  desk:{age:30,height:172,weight:78,activity:"1.2",goal:"-450"},
  gym:{age:26,height:175,weight:74,activity:"1.55",goal:"350"},
  runner:{age:28,height:168,weight:62,activity:"1.725",goal:"0"}};
document.querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",()=>{
  const p=PRESETS[b.dataset.preset];
  $("age").value=p.age;$("height").value=p.height;$("weight").value=p.weight;
  $("activity").value=p.activity;$("goal").value=p.goal;calc();
  $("toast").textContent="Preset lag gaya — ab apne hisaab se tweak karo 👍";
}));
$("copyBtn").addEventListener("click",async()=>{
  const r=calc();
  const text="💪 Mera VitalFit plan\nBMI: "+r.bmi.toFixed(1)+" ("+r.cat+")\nCalories: "+fmt(r.target)+" kcal/din\nProtein: "+r.protein+" g/din\nPaani: "+r.water+" litre/din\nPlan: "+$("goal").selectedOptions[0].textContent;
  try{await navigator.clipboard.writeText(text);$("toast").textContent="Copy ho gaya! Kahin bhi paste kar do 📋";}
  catch(e){$("toast").textContent=text;}
});
/* weight log */
function getLog(){try{return JSON.parse(localStorage.getItem("fitdost-log")||"[]");}catch(e){return[];}}
function renderLog(){
  const log=getLog(),chart=$("chart"),list=$("logList");
  list.innerHTML="";
  if(!log.length){
    chart.innerHTML='<div class="empty">🌱 Abhi koi entry nahi.<br>Pehla weight daalo, trend yahin dikhega.</div>';
    return;
  }
  const ws=log.map(e=>e.w),min=Math.min(...ws)-1,max=Math.max(...ws)+1;
  const W=640,H=180,pad=26;
  const pts=log.map((e,i)=>{
    const x=log.length===1?W/2:pad+i*(W-2*pad)/(log.length-1);
    const y=H-pad-((e.w-min)/(max-min))*(H-2*pad);
    return[x,y];
  });
  const line=pts.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ");
  chart.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Weight trend chart">'
    +'<polyline points="'+line+'" fill="none" stroke="#1d4d33" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
    +pts.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="6" fill="#c6e265" stroke="#1d4d33" stroke-width="3"/><text x="'+p[0]+'" y="'+(p[1]-14)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#15241b">'+log[i].w+'</text>').join("")
    +"</svg>";
  [...log].reverse().forEach((e,ri)=>{
    const idx=log.length-1-ri,li=document.createElement("li");
    const prev=log[idx-1];
    const delta=prev?e.w-prev.w:null;
    li.innerHTML="<b></b><span></span>"+(delta!==null?'<span class="delta '+(delta<=0?"down":"up")+'">'+(delta>0?"+":"")+delta.toFixed(1)+" kg</span>":"")
      +'<button type="button" aria-label="Entry delete karo">🗑</button>';
    li.querySelector("b").textContent=e.w+" kg";
    li.querySelector("span").textContent=new Date(e.t).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
    li.querySelector("button").addEventListener("click",()=>{
      const cur=getLog();cur.splice(idx,1);
      localStorage.setItem("fitdost-log",JSON.stringify(cur));renderLog();
    });
    list.appendChild(li);
  });
}
$("logForm").addEventListener("submit",e=>{
  e.preventDefault();
  const w=parseFloat($("logWeight").value);
  if(!(w>=25&&w<=300))return;
  const log=getLog();log.push({w:Math.round(w*10)/10,t:Date.now()});
  localStorage.setItem("fitdost-log",JSON.stringify(log.slice(-60)));
  $("logWeight").value="";renderLog();
});
/* restore */
try{
  const s=JSON.parse(localStorage.getItem("fitdost-inputs")||"null");
  if(s){$("age").value=s.age;$("height").value=s.height;$("weight").value=s.weight;
    $("activity").value=s.activity;$("goal").value=s.goal;state.gender=s.gender||"male";}
}catch(e){}
setGender(state.gender);
renderLog();
