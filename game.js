const rooms = [
  {
    id:"gallery", name:"Gallery A", type:"EXHIBITION HALL",
    description:"The Bellweather's prized painting is gone. The frame is still on the wall, and the gallery has been sealed since closing.",
    hotspots:[
      {x:.50,y:.43,label:"Empty frame",clue:"frame",title:"The Empty Frame",text:"The frame is undamaged. A clean rectangle in the dust shows that the canvas was lifted out carefully. Whoever took it had time, access and a way to carry it safely."},
      {x:.19,y:.77,label:"Visitor book",clue:"visitor",title:"The Visitor Book",text:"The final public visitor left at 8:00 PM. A staff entry was added at 8:42 PM, but the signature is smudged. Someone wanted a reason to be in the gallery after closing."},
      {x:.81,y:.76,label:"Display latch",clue:"fiber",title:"A Blue Thread",text:"A short strand of dark blue conservation cloth is caught on the display-case latch. It is not from the guard's uniform: the fibres are identical to the cloth stored in the Restoration Lab."},
      {x:.50,y:.87,label:"Floor marks",clue:"tracks",title:"Wheeling Marks",text:"Two faint parallel marks lead from the painting wall towards the service corridor. The canvas was probably moved inside a narrow trolley or protective sleeve."}
    ]
  },
  {
    id:"security", name:"Security Room", type:"STAFF ONLY",
    description:"Monitor light flickers across the desk. The Gallery A recording has a gap exactly when the painting disappeared.",
    hotspots:[
      {x:.50,y:.42,label:"Monitor bank",clue:"camera",title:"The Camera Gap",text:"Gallery A's camera was paused from 8:47 to 8:59 PM. The system records a manual pause, not a power failure. Whoever did it knew the security console."},
      {x:.79,y:.77,label:"Access terminal",clue:"access",title:"The Access Record",text:"Victor's guard card opened the Security Room at 8:54 PM. Arthur's curator card opened his office at 8:51 PM. No card was recorded at the gallery door during the camera gap."},
      {x:.20,y:.77,label:"Shift sheet",clue:"shift",title:"The Shift Sheet",text:"Victor was assigned to the front entrance until 8:45 PM, then to the Security Room. His handwritten note says he was 'checking a camera reset'—but the system shows no reset, only a deliberate pause."}
    ]
  },
  {
    id:"lab", name:"Restoration Lab", type:"CONSERVATION WING",
    description:"Varnish and linseed oil scent the air. Elena's workbench is tidy, but one piece of equipment is missing.",
    hotspots:[
      {x:.24,y:.73,label:"Work order",clue:"workorder",title:"Restoration Work Order",text:"Elena signed out a large protective canvas sleeve at 6:15 PM. The return box is still empty. The sleeve is wide enough to carry the missing painting without bending it."},
      {x:.74,y:.45,label:"Cloth roll",clue:"cloth",title:"The Matching Cloth",text:"The dark blue cloth roll has a freshly torn edge. Its weave matches the strand from the gallery latch. Elena signed for this roll earlier in the week."},
      {x:.52,y:.82,label:"Worktable",clue:"pigment",title:"Gold Pigment Dust",text:"A fine line of gold pigment lies beneath the worktable, matching the lower decorative edge of Dawn Over Bellweather. It is fresh—not part of the room's usual conservation dust."},
      {x:.85,y:.78,label:"Screen",clue:"screen",title:"The Movable Screen",text:"The conservation screen is heavier than it looks. Its feet have fresh scrape marks, and there is a narrow gap behind it. Something large may have been moved here recently."}
    ]
  },
  {
    id:"office", name:"Curator Office", type:"PRIVATE OFFICE",
    description:"The curator's office overlooks the courtyard. Insurance papers and board correspondence cover the desk.",
    hotspots:[
      {x:.24,y:.75,label:"Board letter",clue:"letter",title:"The Board's Letter",text:"The board warns Arthur that the museum may lose its funding. It asks him to prepare an updated insurance valuation and says the collection may have to be reviewed for sale."},
      {x:.72,y:.75,label:"Appointment book",clue:"appointment",title:"The Appointment Book",text:"Arthur arranged a private meeting with an insurance assessor for the morning after the disappearance. The note beside it reads: 'Do not let the board rush the valuation.'"}
    ]
  }
];

const suspects = {
  arthur:{
    name:"Arthur Vale", role:"Museum curator",
    intro:"Arthur straightens his cuffs before answering. He looks exhausted, but his answers are precise.",
    questions:[
      {label:"Ask about the board's letter", clue:"letter", answer:"The board is frightened about money. I was trying to protect the collection, not sell it. That appointment was to challenge their valuation."},
      {label:"Ask about his office access", clue:"access", answer:"My card opened my office at 8:51. I was there with the insurance papers. The office clock and my unfinished notes can confirm that."},
      {label:"Ask why the painting matters", clue:"frame", answer:"Dawn Over Bellweather is the reason this museum exists. I would never risk it in a rushed move."}
    ]
  },
  elena:{
    name:"Elena Cross", role:"Art restorer",
    intro:"Elena keeps glancing towards the Restoration Lab. Her hands are stained with the faint gold dust used in conservation.",
    questions:[
      {label:"Ask about the protective sleeve", clue:"workorder", answer:"I signed it out for a conservation transfer. I planned to return it in the morning. It is large enough for the painting, yes—but that does not mean I took it."},
      {label:"Ask about the blue cloth", clue:"cloth", answer:"That cloth is used to protect frames and canvases. A loose thread could have travelled anywhere in the lab. I did not notice one missing."},
      {label:"Ask about the camera gap", clue:"camera", answer:"I was in the lab. I cannot access the security console with my card. Victor knows the system far better than I do."},
      {label:"Ask about the screen", clue:"screen", answer:"I moved it after closing. I needed room to work. Please don't move it yourself—the frame behind it is delicate."}
    ]
  },
  victor:{
    name:"Victor Hale", role:"Security guard",
    intro:"Victor folds his arms. He insists the camera problem was routine, but his explanation keeps changing.",
    questions:[
      {label:"Ask about the camera pause", clue:"camera", answer:"I said it reset itself. All right—the pause was manual. I used the console because the feed was flickering. I did not think it mattered."},
      {label:"Ask about his access record", clue:"access", answer:"My card opened the Security Room at 8:54. I was checking the feed. I never went into Gallery A."},
      {label:"Ask about the shift sheet", clue:"shift", answer:"I wrote 'reset' out of habit. It was a pause, not a reset. I should have reported it properly."},
      {label:"Ask about the blue thread", clue:"fiber", answer:"That isn't from my uniform. It looks like the cloth the restorers use. I wouldn't know why it was by the display case."}
    ]
  }
};

const CLUE_TARGET = 8;
const found = new Set();
const interviewed = new Set();
const questioned = new Set();
let currentRoom = 0;
let roomCanvas = null;
let roomCtx = null;
let solved = false;

const $ = id => document.getElementById(id);
function showModal(kicker,title,body,actions=[]){
  $("modalEyebrow").textContent=kicker;
  $("modalTitle").textContent=title;
  $("modalText").textContent=body;
  const wrap=$("modalActions"); wrap.innerHTML="";
  actions.forEach(a=>{
    const b=document.createElement("button");
    b.className="modal-action"+(a.secondary?" secondary":"");
    b.textContent=a.label; b.onclick=a.action; wrap.appendChild(b);
  });
  $("modal").classList.remove("hidden");
}
function closeModal(){ $("modal").classList.add("hidden"); }
function clueById(id){ return rooms.flatMap(r=>r.hotspots).find(s=>s.clue===id); }
function inspect(spot){
  if(found.has(spot.clue)){
    showModal("CASE NOTE",spot.title,"You have already recorded this detail. Revisit your evidence notebook to compare it with the other clues.",[{label:"Back to the room",action:closeModal}]);
    return;
  }
  found.add(spot.clue); updatePanels();
  showModal("NEW EVIDENCE ADDED",spot.title,spot.text,[{label:"Add to case notebook",action:closeModal}]);
}
function updatePanels(){
  $("evidenceCount").textContent=found.size;
  $("progressText").textContent=found.size+" / "+CLUE_TARGET+" key clues";
  $("progressBar").style.width=Math.min(100,found.size/CLUE_TARGET*100)+"%";
  $("evidenceList").innerHTML="";
  [...found].forEach(id=>{
    const s=clueById(id); if(!s)return;
    const item=document.createElement("div"); item.className="evidence-item";
    const title=document.createElement("b"); title.textContent=s.title;
    const desc=document.createElement("small"); desc.textContent=s.text;
    item.append(title,desc); $("evidenceList").appendChild(item);
  });
  $("deduceBtn").disabled=found.size<CLUE_TARGET || interviewed.size<3;
  $("deduceBtn").textContent=found.size<CLUE_TARGET
    ? "Find "+(CLUE_TARGET-found.size)+" more clue"+(CLUE_TARGET-found.size===1?"":"s")
    : interviewed.size<3 ? "Interview all 3 suspects" : "Make your deduction →";
  $("interviewStatus").textContent=interviewed.size+" / 3 interviewed";
}
function paintRoom(index){
  currentRoom=index;
  const canvas=roomCanvas, c=roomCtx;
  if(!canvas||!c)return;
  const w=900,h=500;
  c.clearRect(0,0,w,h);
  const palettes=[
    {wall:"#887052",floor:"#49382d",trim:"#d2b47d",accent:"#63746a"},
    {wall:"#485b59",floor:"#273936",trim:"#c6a46c",accent:"#9cb6ac"},
    {wall:"#9a8465",floor:"#554638",trim:"#e0c99a",accent:"#58746c"},
    {wall:"#77614c",floor:"#3b3029",trim:"#d0b27b",accent:"#6d7c70"}
  ];
  const p=palettes[index];
  const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,p.wall);grad.addColorStop(1,"#3e3931");
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.fillStyle=p.trim;c.fillRect(40,45,820,8);
  c.fillStyle=p.floor;c.fillRect(0,395,w,105);
  c.fillStyle="#2b2925";c.globalAlpha=.35;c.fillRect(0,385,w,12);c.globalAlpha=1;
  for(let i=0;i<4;i++){
    const x=68+i*198;
    c.fillStyle="#4b392d";c.fillRect(x,85,153,255);
    c.fillStyle="#d4bd91";c.fillRect(x+7,92,139,241);
    c.fillStyle=p.accent;c.fillRect(x+15,100,123,225);
    c.fillStyle="#25332f";c.globalAlpha=.45;c.beginPath();c.ellipse(x+76,210,40,62,0,0,Math.PI*2);c.fill();c.globalAlpha=1;
    c.strokeStyle="#49372b";c.lineWidth=4;c.strokeRect(x,85,153,255);
  }
  if(index===0){
    c.fillStyle="#392b22";c.fillRect(342,100,216,235);
    c.fillStyle="#d0ad70";c.fillRect(355,113,190,209);
    c.fillStyle="#4b4538";c.fillRect(370,130,160,175);
    c.strokeStyle="#c7a86e";c.lineWidth=3;c.strokeRect(382,142,136,150);
    c.fillStyle="#6d4d32";c.fillRect(279,345,342,34);
  }else if(index===1){
    for(let i=0;i<3;i++){const x=125+i*225;c.fillStyle="#1c2928";c.fillRect(x,120,180,115);c.strokeStyle=p.trim;c.lineWidth=6;c.strokeRect(x,120,180,115);c.fillStyle=i===0?"#6c9a8d":"#263d43";c.fillRect(x+10,130,160,95);}
    c.fillStyle="#40352c";c.fillRect(252,310,396,60);
  }else if(index===2){
    c.fillStyle="#49372b";c.fillRect(90,310,720,65);c.fillStyle="#d5bd91";c.fillRect(125,280,650,34);
    c.fillStyle="#50665d";c.fillRect(520,185,190,95);c.fillStyle="#dbc28f";c.fillRect(180,160,180,100);
    c.fillStyle="#92704d";c.beginPath();c.arc(270,210,38,0,Math.PI*2);c.fill();
    c.fillStyle="#2e3934";c.fillRect(430,110,30,195);
  }else{
    c.fillStyle="#4b382b";c.fillRect(105,290,690,85);c.fillStyle="#c9b184";c.fillRect(150,305,600,12);
    c.fillStyle="#283b36";c.fillRect(378,135,150,130);c.fillStyle="#d4c09a";c.fillRect(180,175,115,105);c.strokeStyle="#49372b";c.lineWidth=4;c.strokeRect(180,175,115,105);
  }
  c.fillStyle="#172824";c.globalAlpha=.85;c.fillRect(25,20,270,42);c.globalAlpha=1;
  c.fillStyle="#f0dfbd";c.font="18px Georgia";c.fillText(rooms[index].name.toUpperCase(),42,47);
  rooms[index].hotspots.forEach(spot=>{
    const x=w*spot.x,y=h*spot.y;
    c.beginPath();c.arc(x,y,found.has(spot.clue)?11:14,0,Math.PI*2);c.fillStyle=found.has(spot.clue)?"#6d9278":"#d3ad68";c.fill();
    c.strokeStyle="#34291f";c.lineWidth=3;c.stroke();
    c.beginPath();c.arc(x,y,23,0,Math.PI*2);c.fillStyle="rgba(255,255,255,.12)";c.fill();
    c.font="14px Arial";const tw=c.measureText(spot.label).width;
    c.fillStyle="rgba(23,40,36,.88)";c.fillRect(x-tw/2-7,y+20,tw+14,23);
    c.fillStyle="#fff4dd";c.fillText(spot.label,x-tw/2,y+36);
  });
}
function goRoom(i){
  currentRoom=i;paintRoom(i);
  $("roomTitle").textContent=rooms[i].name;
  $("roomType").textContent=rooms[i].type;
  $("roomNumber").textContent=String(i+1).padStart(2,"0")+" / 04";
  $("roomDescription").textContent=rooms[i].description;
  document.querySelectorAll(".room-btn").forEach((b,n)=>b.classList.toggle("active",n===i));
}
function buildNavigation(){
  const nav=$("roomNav");nav.innerHTML="";
  rooms.forEach((r,i)=>{
    const b=document.createElement("button");b.className="room-btn"+(i===0?" active":"");
    b.textContent=r.name;b.onclick=()=>goRoom(i);nav.appendChild(b);
  });
}
function interview(id){
  const s=suspects[id];interviewed.add(id);updatePanels();
  const actions=s.questions.map(q=>({
    label:q.label,
    action:()=>{
      const key=id+":"+q.clue;
      if(questioned.has(key)){
        showModal("FOLLOW-UP",s.name,"You have already asked this question. Compare the answer with the evidence in your notebook.",[{label:"Back to interview",action:()=>interview(id)}]);
        return;
      }
      questioned.add(key);
      showModal("CROSS-EXAMINATION",s.name,q.answer,[
        {label:"Ask another question",action:()=>interview(id)},
        {label:"Return to investigation",secondary:true,action:closeModal}
      ]);
    }
  }));
  actions.push({label:"End interview",secondary:true,action:closeModal});
  showModal("INTERVIEW · "+s.role.toUpperCase(),s.name,s.intro,actions);
}
function startDeduction(){
  if(found.size<CLUE_TARGET||interviewed.size<3)return;
  showModal("FINAL DEDUCTION","Who hid the masterpiece?","Choose the suspect whose story best fits the physical evidence, the camera gap and the missing protective sleeve.",[
    {label:"Arthur Vale — Curator",action:()=>accuse("arthur")},
    {label:"Elena Cross — Art restorer",action:()=>accuse("elena")},
    {label:"Victor Hale — Security guard",action:()=>accuse("victor")},
    {label:"Review the evidence",secondary:true,action:closeModal}
  ]);
}
function accuse(id){
  if(id==="elena"){
    solved=true;
    showModal("CASE SOLVED · 001","The Missing Masterpiece", "You got it. Elena used the protective sleeve to move the painting, and the blue thread and fresh gold pigment place her route between Gallery A and the Restoration Lab. Victor's deliberate camera pause gave her the window she needed. The painting is hidden behind the movable conservation screen.\\n\\nElena admits she hid it after discovering a concealed artist's signature beneath the old varnish. She feared the board would sell the painting before its history could be verified. She should have reported the discovery—but the masterpiece is safe, and the museum's next chapter can begin.",[
      {label:"Reveal the painting",action:revealPainting},
      {label:"Play the case again",secondary:true,action:restartGame}
    ]);
  }else if(id==="victor"){
    showModal("DEDUCTION INCOMPLETE","Victor's lie is not the whole story","Victor deliberately paused the camera, but the blue thread, protective sleeve and gold pigment lead into the Restoration Lab. He helped create the blind spot; he did not move the painting. Revisit the evidence and try again.",[{label:"Try another deduction",action:startDeduction},{label:"Back to investigation",secondary:true,action:closeModal}]);
  }else{
    showModal("DEDUCTION INCOMPLETE","Arthur had a motive—but not the evidence","The board's letter gives Arthur a reason to worry about the painting's future. But the sleeve, matching cloth and fresh pigment connect the disappearance to the Restoration Lab. A motive alone is not proof.",[{label:"Try another deduction",action:startDeduction},{label:"Back to investigation",secondary:true,action:closeModal}]);
  }
}
function revealPainting(){
  closeModal();goRoom(2);
  showModal("HIDDEN IN PLAIN SIGHT","Behind the conservation screen","A narrow panel swings open. Dawn Over Bellweather is wrapped safely inside the protective sleeve. In the lower corner, beneath a thin layer of varnish, a small signature catches the light. The case is closed—and the museum finally knows what it owns.",[
    {label:"Case file complete",action:()=>{closeModal();$("deduceBtn").textContent="CASE COMPLETED ✓";$("deduceBtn").disabled=true;}}
  ]);
}
function restartGame(){
  found.clear();interviewed.clear();questioned.clear();solved=false;updatePanels();
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.tab==="evidence"));
  $("evidencePanel").classList.remove("hidden");$("suspectsPanel").classList.add("hidden");
  goRoom(0);closeModal();
}
function startGame(){
  $("intro").classList.add("hidden");$("game").classList.remove("hidden");
  buildNavigation();updatePanels();
  if(!roomCanvas){
    roomCanvas=document.createElement("canvas");
    roomCanvas.width=900;roomCanvas.height=500;
    roomCanvas.setAttribute("aria-label","Illustrated museum room. Tap glowing markers to inspect clues.");
    $("gameCanvas").appendChild(roomCanvas);
    roomCtx=roomCanvas.getContext("2d");
    roomCanvas.addEventListener("click",e=>{
      const rect=roomCanvas.getBoundingClientRect();
      const x=(e.clientX-rect.left)/rect.width*900,y=(e.clientY-rect.top)/rect.height*500;
      const spot=rooms[currentRoom].hotspots.find(s=>Math.hypot(x-900*s.x,y-500*s.y)<30);
      if(spot)inspect(spot);
    });
  }
  goRoom(0);
}
$("beginBtn").onclick=startGame;
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));
  $("evidencePanel").classList.toggle("hidden",b.dataset.tab!=="evidence");
  $("suspectsPanel").classList.toggle("hidden",b.dataset.tab!=="suspects");
});
document.querySelectorAll(".suspect-card").forEach(b=>b.onclick=()=>interview(b.dataset.suspect));
$("deduceBtn").onclick=startDeduction;
$("modalClose").onclick=closeModal;
$("modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
