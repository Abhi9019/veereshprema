const opening = document.getElementById("opening");
const invitation = document.getElementById("invitation");
const envelope = document.getElementById("envelope");
const openBtn = document.getElementById("openBtn");
const skipBtn = document.getElementById("skipBtn");
const replayBtn = document.getElementById("replayBtn");
let opened = false;

function launchPaperBlast() {
  const layer = document.getElementById("paperBurst");
  if (!layer) return;
  layer.innerHTML = "";
  const colors = ["#d5aa58", "#f3dcae", "#b84b58", "#31563b", "#f8eee0", "#d78d9b"];
  for (let i = 0; i < 76; i++) {
    const bit = document.createElement("span");
    bit.className = "paper-bit";
    bit.style.background = colors[Math.floor(Math.random() * colors.length)];
    bit.style.setProperty("--x", `${Math.random() * 110 - 55}vw`);
    bit.style.setProperty("--y", `${Math.random() * 115 - 65}vh`);
    bit.style.setProperty("--r", `${Math.random() * 1100 - 550}deg`);
    bit.style.animationDelay = `${Math.random() * 180}ms`;
    bit.style.width = `${4 + Math.random() * 6}px`;
    bit.style.height = `${8 + Math.random() * 11}px`;
    layer.appendChild(bit);
    setTimeout(() => bit.remove(), 2200);
  }
}

function showInvitation() {
  if (opened) return;
  opened = true;
  launchPaperBlast();
  const music = document.getElementById("weddingMusic");
  if (music) {
    music.volume = 0.72;
    music.play().then(() => {
      const soundButton = document.getElementById("soundToggle");
      if (soundButton) soundButton.textContent = "♫";
    }).catch(() => {
      // Some browsers may require another tap before audio can play.
    });
  }
  opening.classList.add("opened");
  openBtn.textContent = "Opening Invitation…";
  setTimeout(() => {
    opening.style.display = "none";
    invitation.classList.add("visible");
    invitation.scrollIntoView({behavior:"smooth"});
    startPetals();
  }, 1450);
}
openBtn.addEventListener("click", showInvitation);
skipBtn.addEventListener("click", showInvitation);
envelope.addEventListener("click", showInvitation);
replayBtn.addEventListener("click", () => {
  const music = document.getElementById("weddingMusic");
  if (music) {
    music.pause();
    music.currentTime = 0;
  }
  const soundButton = document.getElementById("soundToggle");
  if (soundButton) soundButton.textContent = "♪";
  invitation.classList.remove("visible");
  invitation.style.display = "none";
  opening.style.display = "flex";
  opening.classList.remove("opened");
  openBtn.textContent = "Open Invitation";
  opened = false;
  window.scrollTo({top:0,behavior:"smooth"});
  setTimeout(()=> invitation.style.display = "", 50);
});

const wedding = new Date("2026-12-13T08:15:00+05:30").getTime();
function updateCountdown() {
  let remaining = Math.max(0, wedding - Date.now());
  const values = {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor(remaining % 86400000 / 3600000),
    minutes: Math.floor(remaining % 3600000 / 60000),
    seconds: Math.floor(remaining % 60000 / 1000)
  };
  Object.entries(values).forEach(([id,value]) => {
    const node = document.getElementById(id);
    if(node) node.textContent = String(value).padStart(2,"0");
  });
}
updateCountdown();
setInterval(updateCountdown,1000);

let petalTimer;
function startPetals(){
  if(petalTimer) return;
  const holder = document.getElementById("petals");
  petalTimer = setInterval(()=>{
    const p = document.createElement("span");
    p.className = "petal";
    p.textContent = Math.random() > .5 ? "✿" : "❀";
    p.style.left = Math.random()*100+"vw";
    p.style.setProperty("--drift",(Math.random()*180-90)+"px");
    p.style.animationDuration=(7+Math.random()*6)+"s";
    p.style.fontSize=(10+Math.random()*12)+"px";
    holder.appendChild(p);
    setTimeout(()=>p.remove(),14000);
  },550);
}
document.getElementById("soundToggle").addEventListener("click",()=>{
  const b=document.getElementById("soundToggle");
  const music=document.getElementById("weddingMusic");
  if(!music) return;
  if(music.paused){
    music.play().then(()=>{b.textContent="♫";}).catch(()=>{b.textContent="♪";});
  } else {
    music.pause();
    b.textContent="♪";
  }
  b.title=music.paused ? "Play music" : "Pause music";
});

// Scratch the gold panel to reveal the wedding date, then celebrate with a paper burst.
(function initScratchDate(){
  const canvas = document.getElementById('scratchCanvas');
  const wrap = document.getElementById('scratchWrap');
  if (!canvas || !wrap) return;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let drawing = false, revealed = false, lastCheck = 0;
  function paintCover(){
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const w = rect.width, h = rect.height;
    const grad = ctx.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,'#c49a43');
    grad.addColorStop(.22,'#fff0a9');
    grad.addColorStop(.48,'#b88932');
    grad.addColorStop(.72,'#f7e9a8');
    grad.addColorStop(1,'#b5832e');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = 'rgba(255,248,205,.72)';
    ctx.lineWidth = 2;
    ctx.strokeRect(5,5,w-10,h-10);
    // Keep the instruction on the scratch foil itself so it disappears
    // wherever the visitor scratches; it can never overlap the revealed date.
    ctx.save();
    ctx.fillStyle = '#513817';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 ' + Math.max(13, Math.min(19, w * 0.035)) + 'px Georgia, serif';
    ctx.shadowColor = 'rgba(255,242,189,.75)';
    ctx.shadowBlur = 1;
    ctx.fillText('✦  SCRATCH TO REVEAL  ✦', w/2, h/2);
    ctx.restore();
  }
  function point(e){
    const r = canvas.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top};
  }
  function scratch(e){
    if (!drawing || revealed) return;
    const p = point(e);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(p.x,p.y,22,0,Math.PI*2);
    ctx.fill();
    const now = performance.now();
    if (now-lastCheck > 220){ lastCheck=now; checkProgress(); }
  }
  function checkProgress(){
    const pixels = ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let clear=0, total=0;
    const step= Math.max(4, Math.floor(pixels.length/12000/4)*4);
    for(let i=3;i<pixels.length;i+=step){ total++; if(pixels[i]<40) clear++; }
    if(total && clear/total > .34){
      revealed=true;
      wrap.classList.add('scratched');
      launchPaperBlast();
      setTimeout(()=>{canvas.style.display='none';},600);
    }
  }
  canvas.addEventListener('pointerdown',e=>{if(revealed)return;drawing=true;canvas.setPointerCapture?.(e.pointerId);scratch(e);});
  canvas.addEventListener('pointermove',scratch);
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,()=>drawing=false));
  paintCover();
  window.addEventListener('resize',()=>{if(!revealed)paintCover();});
})();
