const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const sections = all("section"),
  state = { n: -1, f: 0, angle: -0.5, fire: new Set(), start: 0 };
const names = [
  "Welcome",
  "Gopuram",
  "The ascent",
  "The threshold",
  "Pillar hall",
  "The families",
  "Our story",
  "Muhurtham",
  "Celebrations",
  "Venue",
  "Feast",
  "Your reply",
  "Blessings",
  "A thousand lamps",
];
function button(parent, text, fn) {
  let b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.onclick = fn;
  $(parent).append(b);
  return b;
}
function go(i) {
  $("nav").hidden = true;
  const target = sections[i];
  if (!lenis) return target.scrollIntoView({ behavior: "instant" });
  lenis.scrollTo(target, {
    duration: Math.min(1.85, 0.85 + Math.abs(i - state.n) * 0.12),
    easing: gsap.parseEase("power2.inOut"),
  });
}
names.forEach((name, i) => {
  button("nav", name, () => go(i));
  button("aside", "", () => go(i)).setAttribute("aria-label", name);
});
all("[data-go]").forEach((b) => (b.onclick = () => go(b.dataset.go)));
$("#menu").onclick = () => ($("nav").hidden = !$("nav").hidden);

const music = document.createElement("audio");
music.loop = true;
music.preload = "auto";
try { music.volume = 0.25; } catch { /* Fixed-volume media element */ }
document.body.append(music);
const toggle = $("#sound");
let audio, sound = false, mutedByGuest = false;

function showSound(enabled) {
  sound = enabled;
  toggle.textContent = "♫　Sound " + (enabled ? "on" : "off");
  toggle.setAttribute("aria-pressed", String(enabled));
}
function chime(freq = 440) {
  if (!sound || audio?.state !== "running") return;
  const note = audio.createOscillator(), gain = audio.createGain();
  note.frequency.value = freq;
  note.connect(gain).connect(audio.destination);
  gain.gain.value = 0.018;
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 1.5);
  note.start();
  note.stop(audio.currentTime + 1.5);
}
const needsGain = music.volume !== 0.25;
const AudioEngine = window.AudioContext || window.webkitAudioContext;
function prepareAudio(){
  if(audio || !AudioEngine) return;
  try {
    audio = new AudioEngine();
    if(needsGain){
      const gain = audio.createGain();
      gain.gain.value = 0.25;
      audio.createMediaElementSource(music).connect(gain).connect(audio.destination);
      audio.addEventListener("statechange",syncSound);
    }
  } catch {
    audio = undefined;
  }
}
function syncSound(){
  showSound(!music.paused && !music.error && (!needsGain || audio?.state === "running"));
}
function playMusic(event){
  if(mutedByGuest || (event && toggle.contains(event.target))) return;
  if(event || needsGain) prepareAudio();
  if(needsGain && !audio) return;
  if(audio && audio.state !== "running") audio.resume().catch(syncSound);
  if(music.paused) music.play().catch(syncSound);
}
for(const type of ["playing","pause","error"]) music.addEventListener(type,syncSound);
toggle.onclick = () => {
  mutedByGuest = sound;
  if(mutedByGuest){
    music.autoplay = false;
    music.pause();
    syncSound();
  } else playMusic({target:document.body});
};
// Retry synchronously during the first permitted gesture, including touch drags.
for(const type of ["pointerdown","pointerup","touchend","keydown","click"]){
  document.addEventListener(type,playMusic,{capture:true,passive:true});
}
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden) playMusic();
});
window.addEventListener("pageshow",()=>playMusic());
showSound(false);
if(needsGain) prepareAudio();
music.autoplay = !needsGain || !!audio;
music.src = "./wedding.m4a";
playMusic();
const skies = all(".sky"),
  backgrounds = [
    "#062c76,#3864aa",
    "#3470ae,#fff1cf",
    "#284d8a,#edb790",
    "#8a5432,#322017",
    "#35231e,#140e12",
    "#662e18,#110509",
    "#547194,#e7bfa5",
    "#8d3860,#ffb268",
    "#0c1533,#49302e",
    "#091630,#321913",
    "#622d16,#1f0e08",
    "#0b1433,#935125",
    "#081128,#134151",
    "#090d28,#682716",
  ];


const motion = matchMedia("(prefers-reduced-motion: reduce)");
let lenis,
  offsets,
  render,
  previous = -1;
function configure() {
  lenis?.destroy();
  state.reduce = motion.matches;
  lenis = state.reduce
    ? null
    : new Lenis({
        autoRaf: false,
        lerp: 0.105,
        smoothWheel: true,
        syncTouch: false,
        prevent: (node) =>
          node.matches?.("dialog, nav, select, article") || $("dialog").open,
      });
  previous = -1;
}
configure();
motion.addEventListener("change", configure);
function measure() {
  offsets = sections.map((s) => s.offsetTop);
  previous = -1;
}
measure();
const observer = new ResizeObserver(measure);
sections.forEach((s) => observer.observe(s));
observer.observe($("#walk"));
addEventListener("resize",measure);
function paint(sky, n) {
  if (+sky.dataset.chapter === n) return;
  sky.style.background = "linear-gradient(" + backgrounds[n] + ")";
  let image = {
    3: "threshold",
    
    6: "our-story",
    12: "blessings",
  }[n];
  sky.style.setProperty(
    "--image",
    image ? "url(screenshots/" + image + ".webp)" : "none",
  );
  sky.style.setProperty(
    "--alpha",
    { 0: 1, 3: 0.45, 4: 0.95, 5: 0.16, 6: 0.42, 10: 0.16, 12: 0.94 }[n] || 1,
  );
  sky.style.setProperty(
    "--mask",
    n === 0
      ? "linear-gradient(transparent 71%,black 87%)"
      : n === 12
        ? "linear-gradient(transparent 23%,black 38%,black 84%,transparent 91%)"
        : "linear-gradient(transparent,black 15%,black 80%,transparent)",
  );
  sky.dataset.chapter = n;
  if (n === 6)
    sky.style.setProperty(
      "--mask",
      "linear-gradient(transparent,black 12%,black 33%,transparent 41%)",
    );
  if (n === 3)
    sky.style.setProperty(
      "--mask",
      "radial-gradient(ellipse 55% 28%,transparent 56%,black 85%),linear-gradient(transparent,transparent)",
    );
}

$("#enterTemple").onclick=()=>{
 if(!lenis||!document.body.classList.contains("projected")) return go(4);
 lenis.scrollTo($("#hall"),{duration:6.2,easing:v=>v});
};
const blend = gsap.parseEase("sine.inOut");
function scroll() {
  const y = Math.max(0, scrollY);
  if (y === previous) return;
  previous = y;
  placeAlbum(y);
  const i = Math.max(
    0,
    offsets.findLastIndex((top) => top <= y),
  );
  const u =
    offsets[i + 1] == null
      ? 0
      : (y - offsets[i]) / (offsets[i + 1] - offsets[i]);
  const n = i===6 && u<.87 ? 6 : i + Math.round(u);
  state.progress = state.reduce ? n : i + u;


  const travel=state.progress-3;
  $("#lineage h2").style.opacity=1-blend(gsap.utils.clamp(0,1,(travel-2)/.13));
  const show=(a,b,c,d)=>blend(Math.max(0,Math.min(1,(travel-a)/(b-a),(d-travel)/(d-c))));
  $("#passageTitle").style.opacity=show(.32,.39,.47,.54);
  $("#passageLine").style.opacity=show(.52,.58,.67,.74);
  $("#hall").style.opacity=state.reduce||!document.body.classList.contains("projected")?1:blend(Math.max(0,Math.min(1,(travel-.925)/.075)));
  // Keep adjacent images decoded on separate compositor layers.
  const a = skies[i % 2],
    b = skies[1 - (i % 2)];
  paint(a, i);
  if (i + 1 < sections.length) paint(b, i + 1);
  const mix = state.reduce
    ? Math.round(u)
    : blend(gsap.utils.clamp(0, 1, (u - 0.14) / 0.72));
  skies[0].style.opacity = 1;
  skies[1].style.opacity = i % 2 ? 1 - mix : mix;
  if (state.n === n) return;
  state.n = n;
  chime(330 + n * 22);
  all("aside button").forEach((b, j) => b.classList.toggle("on", j === n));

  if (n > 7) for (let i = 0; i < 5; i++) wick(i);
}

// Chukkala muggu. Each dot has four diagonal tangents. Join a pair
// across the gap to make a crossing, or turn back around the same dot.
const muggu = $("#kolam");
const flour = document.createElement("canvas");
flour.width = flour.height = 1200;
flour.setAttribute("aria-hidden", "true");
muggu.replaceChildren(flour);
const brush = flour.getContext("2d");
let seed = 125;
function randomGrain(){
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed/4294967296;
}
const rice = "#fff8e7", kumkum = "#b63017", turmeric = "#f9aa1f";
function sprinkle(x,y,r,color=rice){
  brush.fillStyle=color;
  brush.globalAlpha=.69+randomGrain()*.26;
  brush.beginPath();
  brush.ellipse(x,y,r,r*.89,randomGrain()*3,0,Math.PI*2);
  brush.fill();
  for(let i=0;i<r*6;i++){
    const angle=randomGrain()*Math.PI*2,d=r*(.72+randomGrain()*.48);
    brush.globalAlpha=.15+.6*randomGrain();
    brush.fillRect(x+Math.cos(angle)*d,y+Math.sin(angle)*d,1.6,1.6);
  }
}
function trail(point, steps, width=6.5,color=rice){
  const phase=randomGrain()*6.28;
  for(let i=0;i<=steps;i++){
    let [x,y]=point(i/steps);
    const ripple=Math.sin(i*.07+phase);
    sprinkle(x+1.15*ripple,y+Math.cos(i*.09+phase),width*(.95+.09*ripple+.1*randomGrain()),color);
  }
}
const spacing=128, tau=Math.PI*2;
function dotAt(x,y){return Math.max(Math.abs(x),Math.abs(y))<=3 && Math.abs(x)+Math.abs(y)<=4 && (x||y)}
for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){
  if(!dotAt(x,y))continue;
  const X=600+x*spacing,Y=600+y*spacing;
  sprinkle(X,Y,10);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const u=x+dx,v=y+dy;
    const join=dotAt(u,v)&&!(Math.abs(x+u)===3&&Math.abs(y+v)===2)&&!(Math.abs(x+u)===2&&Math.abs(y+v)===3);
    const at=(a,b)=>[X+spacing*(dx*a-dy*b),Y+spacing*(dy*a+dx*b)];
    if(join){
      if(dx+dy<0)continue;
      for(const sign of [-1,1])trail(t=>at(.25+.5*t,sign*(.25-.5*t)),62);
    }else{
      trail(t=>{const a=(t-.5)*Math.PI/2;return at(Math.SQRT1_2*.5*Math.cos(a),Math.SQRT1_2*.5*Math.sin(a))},48);
    }
  }
}
// Eight folded lotus petals and a vermilion and turmeric centre.
function lotus(X,Y,r){
  for(let k=0;k<8;k++){
    const a=k*tau/8;
    for(const side of [-1,1])trail(t=>{
      const length=r*(.19+.81*t),spread=side*r*.139*Math.sin(t*Math.PI);
      return [X+length*Math.cos(a)-spread*Math.sin(a),Y+length*Math.sin(a)+spread*Math.cos(a)]
    },48,4.1);
  }
  sprinkle(X,Y,21,rice);sprinkle(X,Y,16,kumkum);sprinkle(X,Y,7,turmeric);
}
lotus(600,600,68);
for(const i of [-1,1])for(const j of [-1,1]){
  const X=600+i*363,Y=600+j*363;
  lotus(X,Y,83);
  for(let k=0;k<3;k++){
    sprinkle(X+i*(74+19*k),Y+j*(74+19*k),9-k*2);
  }
}
for(let k=0;k<4;k++){
  const a=k*tau/4;
  for(const sign of [-1,1])trail(t=>{
    const u=448+111*t,v=sign*29*Math.sin(Math.PI*t);
    return [600+Math.cos(a)*u-Math.sin(a)*v,600+Math.sin(a)*u+Math.cos(a)*v];
  },72,5);
  sprinkle(600+Math.cos(a)*502,600+Math.sin(a)*502,12,kumkum);
  sprinkle(600+Math.cos(a)*502,600+Math.sin(a)*502,6,turmeric);
}
const pigment=brush.getImageData(0,0,1200,1200);
for(let i=3;i<pigment.data.length;i+=4){
  if(pigment.data[i])pigment.data[i]*=randomGrain()<.05?.13:.7+randomGrain()*.3;
}
brush.putImageData(pigment,0,0);
let strokes=0;
function drawKolam(){
  if(strokes===8)return;
  const a=strokes++*tau/8;
  sprinkle(600+Math.cos(a)*50,600+Math.sin(a)*50,6,turmeric);
  state.flourDirty=true; if(strokes===8){
    chime(880);
    $("#kolam + em").textContent="Welcome to the temple";
  }
}
muggu.onclick=drawKolam;
muggu.onpointermove=e=>{if(e.buttons)drawKolam()};

state.flour=flour;
const modal = $("dialog"),
  content = $("#content");
$("#close").onclick = () => modal.close();

const hall = $("#hall");
for(let i=0;i<32;i++){
  const mote=document.createElement("span");
  mote.className="dust";
  mote.style.cssText="left:"+((i*37)%98)+"%;top:"+((i*19)%85+9)+"%;animation-delay:-"+(i*.83)+"s;animation-duration:"+(7+i%6)+"s";
  hall.append(mote);
}
$("#hall .book").onclick=()=>$("#leaf").click();
$("#leaf").onclick=()=>{
  content.innerHTML='<div class="olai"><small>Our wedding invitation</small><h2 id="couple">Laxman &amp; Harika</h2><p>With the blessings of our families, we invite you to join us as we take our first steps together in marriage.</p><strong>Thursday, 11 February 2027 · 7:30 am</strong><p>Sri Meenakshi Kalyana Mandapam<br>Madurai</p></div>';
  modal.setAttribute("aria-labelledby","couple");
  modal.showModal();
};
modal.addEventListener("close",()=>modal.removeAttribute("aria-labelledby"));
const revealFamilies=[];
[
  [
    "Chi. Laxman",
    "Sundaram",
    "Son of",
    "Mr. Rajeshwara Swamy",
    "Mrs. Kavitha",
  ],
  [
    "Sow. Harika",
    "Rajendran",
    "Daughter of",
    "Aruna",
    "Ajay",
  ],
].forEach(([a, b, c, d, e]) => {
  let open=false, startY, startAmount, amount=0, moved=false;
  const el=button("#families","",ev=>{
    if(moved && ev?.detail){moved=false;return;}
    settle(!open);
  });
  el.setAttribute("aria-label","Family of "+a);
  el.setAttribute("aria-expanded","false");
  el.innerHTML='<i aria-hidden="true"></i><div class="silk"><div class="inscription"><small>The '+(c==='Son of'?'groom':'bride')+'’s family</small><strong>'+a+'</strong>'+b+'<small>'+c+'</small>'+d+'<em>&amp;</em>'+e+'<small>❦</small></div></div>';
  const silk=el.querySelector(".silk");
  function drawPull(value){
    amount=Math.min(1,Math.max(0,value));
    silk.style.height="calc(var(--drop) * "+amount+")";
  }
  function settle(value){
    open=value;
    el.setAttribute("aria-expanded",String(open));
    el.setAttribute("aria-label",open?el.innerText:"Family of "+a);
    el.classList.remove("pulling");
    drawPull(open?1:0);
  }
  revealFamilies.push(()=>settle(true));
  el.onpointerdown=ev=>{
    if(!ev.isPrimary||ev.button!==0)return;
    el.setPointerCapture(ev.pointerId);
    moved=false;startY=ev.clientY;
    startAmount=silk.offsetHeight/el.querySelector(".inscription").offsetHeight;
    el.classList.add("pulling");
  };
  el.onpointermove=ev=>{
    if(!el.hasPointerCapture(ev.pointerId))return;
    const delta=ev.clientY-startY;
    if(Math.abs(delta)>4)moved=true;
    if(moved)drawPull(startAmount+delta/el.querySelector(".inscription").offsetHeight);
  };
  el.onpointerup=ev=>{
    if(!el.hasPointerCapture(ev.pointerId))return;
    el.classList.remove("pulling");
    if(moved)settle(amount>(open?.78:.22));
  };
  el.onpointercancel=()=>settle(open);
});

const photos=[
  ["garlands",0,"Laxman & Harika","Side by side beneath the flowers."],
  ["garlands",1,"The ring","A promise made with a ring."],
  ["garlands",2,"The sacred thread","A quiet moment as Laxman ties the mangalsutra."],
  ["ceremony",1,"A closer look","The gold thread rests against Harika’s garland."],
  ["ceremony",0,"In full bloom","Red and white garlands frame our wedding portrait."],
  ["ceremony",2,"By the sacred fire","Together we make our offering."],
  ["ceremony",3,"At the mandapam","A moment together between the rituals."],
  ["garlands",3,"Hand in hand","Our first steps as husband and wife."],
];
const moments=photos.map(p=>p[2]), lines=photos.map(p=>p[3]);
const lastPhoto=photos.length-1;
let photo=0;
const story=$("#story"), strip=$("#photos");
function picture(el,i){
  const [file,tile]=photos[i];
  el.style.backgroundImage="url(screenshots/"+file+".jpg)";
  el.style.backgroundPosition=(tile%2?"99%":"1%")+" "+(tile<2?"1%":"99%");
  el.setAttribute("aria-label",moments[i]);
}
function gallery(i){
  photo=(i+moments.length)%moments.length;
  if(!modal.open){
    content.innerHTML='<div id="photo" role="img"></div><em id="caption"></em>';
    button("#content","‹",()=>gallery(photo-1)).setAttribute("aria-label","Previous portrait");
    button("#content","›",()=>gallery(photo+1)).setAttribute("aria-label","Next portrait");
    modal.setAttribute("aria-labelledby","caption");
    modal.showModal();
    $("#close").focus();
  }
  picture($("#photo"),photo);
  $("#caption").textContent=moments[photo]+"  ·  "+(photo+1)+" / "+photos.length;
}
let swipeX;
modal.addEventListener("touchstart",e=>swipeX=e.touches[0].clientX,{passive:true});
modal.addEventListener("touchend",e=>{
  const dx=e.changedTouches[0].clientX-swipeX;
  if($("#photo")&&Math.abs(dx)>45)gallery(photo-Math.sign(dx));
},{passive:true});
modal.addEventListener("keydown",e=>{
  if($("#photo")&&["ArrowLeft","ArrowRight"].includes(e.key)){
    e.preventDefault();gallery(photo+(e.key==="ArrowRight"?1:-1));
  }
});
modal.addEventListener("close",()=>{if($("#photo"))content.replaceChildren()});
moments.forEach((m,i)=>{
  const b=button("#photos","",()=>gallery(i));
  picture(b,i);
  b.style.setProperty("--tilt",[-3,2,-2,3][i%4]+"deg");
  b.style.animationDelay=-i*1.32+"s";
});
let selected=-1;
function placeAlbum(y){
  const distance=story.offsetHeight-$("#album").offsetHeight;
  const u=Math.max(0,Math.min(1,(y-story.offsetTop)/Math.max(1,distance)));
  const cursor=(state.reduce?Math.round(u*lastPhoto):u*lastPhoto);
  strip.style.setProperty("--cursor",cursor);
  const current=Math.round(cursor);
  if(selected===current)return;
  selected=current;
  $("#later").setAttribute("aria-label",current===lastPhoto?"Continue to Muhurtham":"Next memory");
  $("#earlier").setAttribute("aria-label",current===0?"Back to families":"Previous memory");
  $("#moment").textContent=moments[current];
  $("#storyLine").textContent=lines[current];
  $("#count").textContent="0"+(current+1)+" / 0"+photos.length;
  [...strip.children].forEach((el,j)=>{
    el.tabIndex=j===current?0:-1;
    el.setAttribute("aria-current",String(j===current));
  });
}
$("#view").onclick=()=>gallery(selected);
function stepMoment(direction){
  if(selected===lastPhoto&&direction===1)return go(7);
  if(selected===0&&direction===-1)return go(5);
  const dest=story.offsetTop+(story.offsetHeight-$("#album").offsetHeight)*Math.max(0,Math.min(lastPhoto,selected+direction))/lastPhoto;
  if(lenis)lenis.scrollTo(dest,{duration:.82});else window.scrollTo(0,dest);
}
$("#earlier").onclick=()=>stepMoment(-1);
$("#later").onclick=()=>stepMoment(1);


const details = ["Thu", "11", "Feb", "2027", "7:30 am"];
function wick(i) {
  if (state.fire.has(i)) return;
  state.fire.add(i);
  const b = all("#wicks button")[i];
  b.className = "on";
  b.textContent = details[i];
  chime(392 * 2 ** (i / 6));
  $("#hint").hidden = state.fire.size === 5;
  $("#date").hidden = state.fire.size !== 5;
}
details.forEach((d, i) => {
  let b = button("#wicks", "♨", () => wick(i));
  b.setAttribute("aria-label", "Light wick " + (i + 1));
  b.onpointerenter = () => wick(i);
});
const start = new Date("2027-02-11T07:30:00+05:30"),
  end = new Date("2027-02-11T09:00:00+05:30"),
  stamp = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
function tick() {
  let s = Math.max(0, Math.floor((start - Date.now()) / 1000));
  $("#timer").textContent =
    Math.floor(s / 86400) +
    "d　" +
    Math.floor((s / 3600) % 24) +
    "h　" +
    Math.floor((s / 60) % 60) +
    "m　" +
    (s % 60) +
    "s";
}
tick();
setInterval(tick, 1000);
const place = "Sri Meenakshi Kalyana Mandapam";
$("#google").href =
  "https://calendar.google.com/calendar/render?" +
  new URLSearchParams({
    action: "TEMPLATE",
    text: "Laxman & Harika",
    dates: stamp(start) + "/" + stamp(end),
    location: place + " Madurai",
  });
$("#ics").href = URL.createObjectURL(
  new Blob(
    [
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Laxman Harika//EN",
        "BEGIN:VEVENT",
        "UID:laxmanharika2027@localhost",
        "DTSTAMP:" + stamp(new Date()),
        "DTSTART:" + stamp(start),
        "DTEND:" + stamp(end),
        "SUMMARY:Laxman & Harika",
        "LOCATION:" + place + " Madurai",
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n"),
    ],
    { type: "text/calendar" },
  ),
);
const events = [
  [
    "Nichayathartham",
    "The families exchange rings and promises.",
    "9 Feb · 6 pm",
    "Silk in rose and gold",
    "#85353f",
  ],
  [
    "Nalangu",
    "Turmeric, laughter and games bring us together.",
    "10 Feb · 10 am",
    "Yellow and saffron",
    "#df9329",
  ],
  [
    "Mappillai Azhaippu",
    "A procession welcomes the groom.",
    "10 Feb · 6 pm",
    "Crimson and ivory",
    "#8c1717",
  ],
  [
    "Muhurtham",
    "The sacred knot is tied before the fire.",
    "11 Feb · 7:30 am",
    "Traditional silk and gold",
    "#be9233",
  ],
  [
    "Reception",
    "An evening of dinner, music and dancing.",
    "11 Feb · 7 pm",
    "Midnight blue and silver",
    "#202547",
  ],
];
const accents=["#f3d4b6","#ffd970","#f8ecd8","#f8dda2","#d4d8e7"];
events.forEach(([name,desc,time,dress,color],i)=>{
  const card=button("#cards","",()=>{
    const flipped=card.classList.toggle("turned");
    card.setAttribute("aria-pressed",String(flipped));
    card.firstElementChild.setAttribute("aria-hidden",String(flipped));
    card.lastElementChild.setAttribute("aria-hidden",String(!flipped));
  });
  card.setAttribute("aria-pressed","false");
  const [day,hour]=time.split(" · ");
  const date=["Tuesday, 9 February","Wednesday, 10 February","Thursday, 11 February"][parseInt(day)-9];
  card.innerHTML='<span class="front"><i style="background-position:'+ [12.7,31.5,50.3,69.1,87.9][i]+'% 46.2%"></i><b>'+name+'</b><span>'+desc+'</span><strong>'+date+'<br>'+hour.toUpperCase()+'</strong><u>Venue &amp; dress code</u></span>'+
  '<span class="reverse" aria-hidden="true"><b>'+name+'</b><small>Venue</small><span>'+place+'</span><small>Dress code</small><span>'+dress+'</span><i style="--cloth:'+color+';--trim:'+accents[i]+'"></i><u>Back to schedule</u></span>';
  $("#choices").insertAdjacentHTML("beforeend",'<label><input type="checkbox" checked value="'+i+'">'+name+'</label> ');
});
$("#left").onclick=()=>state.angle-=.55;
$("#right").onclick=()=>state.angle+=.55;
const turntable=$("#drag");
let lastX;
turntable.onpointerdown=e=>{
  if(e.target.closest("button")||!e.isPrimary)return;
  lastX=e.clientX;turntable.setPointerCapture(e.pointerId);
};
turntable.onpointermove=e=>{
  if(!turntable.hasPointerCapture(e.pointerId))return;
  state.angle+=(e.clientX-lastX)*.014;
  lastX=e.clientX;
};
const dishes=[
  ["Salt","A pinch to begin.",710,410,26,22],
  ["Pickle","A little heat from the mango pickle.",793,368,38,30],
  ["Beans poriyal","Tender beans tossed with coconut.",878,348,81,61],
  ["Kootu","Lentils simmered with vegetables.",985,351,80,60],
  ["Steamed rice","Warm rice with a spoonful of ghee.",1090,477,198,165],
  ["Sambar","Lentils, vegetables and tamarind.",1249,481,132,103],
  ["Rasam","Pepper and tamarind broth.",1333,428,101,73],
  ["Appalam","Crisp, light and golden.",816,481,129,104],
  ["Vadai","A golden lentil fritter.",681,462,72,60],
  ["Payasam","Sweet vermicelli in milk.",1203,347,80,60]
];
let serving=0;
function serve(){
  if(serving===dishes.length){
    serving=0;
    $("#banana").replaceChildren();
    $("#dish").textContent="A banana leaf awaits";
    $("#course").textContent="";
    $("#serve").textContent="Serve a dish";
    $("#feastTitle").textContent="A feast is served on a banana leaf";
    return;
  }
  const [name,note,x,y,w,h]=dishes[serving++];
  const dish=document.createElement("span");
  dish.style.cssText="left:"+(x-w/2)/18.81+"%;top:"+(y-h/2-160)/5.02+"%;width:"+w/18.81+"%;height:"+h/5.02+"%;background-size:"+188100/w+"% "+86200/h+"%;background-position:"+(x-w/2)*100/(1881-w)+"% "+(y-h/2)*100/(862-h)+"%";
  $("#banana").append(dish);
  $("#dish").textContent=name;
  $("#course").textContent=serving+" / "+dishes.length+" · "+note;
  if(serving===dishes.length){
    $("#serve").textContent="Clear the leaf";
    $("#feastTitle").textContent="The leaf is full. Please, eat well.";
  }
}
$("#serve").onclick=serve;
$("#banana").onclick=serve;


const seal=$("#seal"),form=$("#reply");
let timerSeal;
function releaseSeal(){
  clearTimeout(timerSeal);
  seal.classList.remove("pressing");
}
seal.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  seal.setPointerCapture(e.pointerId);
  seal.classList.add("pressing");
  timerSeal=setTimeout(()=>{
    releaseSeal();
    form.requestSubmit();
  },850);
};
seal.onpointermove=e=>{
  if(!seal.hasPointerCapture(e.pointerId))return;
  const r=seal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)releaseSeal();
};
seal.onpointerup=seal.onpointercancel=seal.onlostpointercapture=releaseSeal;
seal.onclick=e=>{
  if(e.detail===0&&!seal.disabled)form.requestSubmit();
  else if(!seal.disabled)$("#reply output").textContent="Hold the seal for a moment to confirm.";
};
for(const meal of $("#meal").options){
  const label=document.createElement("label"),radio=document.createElement("input");
  radio.type="radio";radio.name="food";radio.value=meal.value;radio.checked=meal.selected;
  radio.onchange=()=>$("#meal").value=radio.value;
  label.append(radio,meal.text);$("#food").append(label);
}


let seats = 1;
function seat(n) {
  seats = n;
  all("#seats button").forEach((b, i) => {b.classList.toggle("on",i<n);b.setAttribute("aria-pressed",String(i===n-1));});
}
for (let i = 1; i <= 8; i++) button("#seats", i, () => seat(i));
seat(1);
$("#guest").value = (
  new URLSearchParams(location.search).get("invite") || ""
).slice(0, 80);
all("[name=yes]").forEach(
  (b) => (b.onchange = () => ($("fieldset").hidden = b.value === "0")),
);
async function api(path, data) {
  let res = await fetch(
    "/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  if (!res.ok) throw Error();
  return res.json();
}
$("#reply").onsubmit = async (e) => {
  e.preventDefault();
  if(seal.disabled)return;
  let out = $("#reply output"),
    attending = $("[name=yes]:checked").value === "1",
    selected = all("#choices :checked").map((b) => +b.value);
  if (attending && !selected.length) {
    out.textContent = "Choose at least one celebration.";
    return;
  }
  $("#seal").disabled = true;
  try {
    await api("reply", {
      name: $("#guest").value.trim(),
      attending,
      seats,
      events: selected,
      meal: $("#meal").value,
    });
    out.textContent = "Thank you. Your reply is sealed.";seal.textContent="Reply sealed";
  } catch {
    out.textContent = "Check your name and try again.";
    $("#seal").disabled = false;
  }
};
function report(data) {
  document.body.style.setProperty("--lamps", Math.min(1, data.count));
  $("#total").textContent = data.count + " blessings shared";
  $("#recent").textContent = data.recent[0]?.message || "";
}
api("lamps")
  .then(report)
  .catch(() => ($("#total").textContent = "Shower your blessings"));
$("#wish").onsubmit = async (e) => {
  e.preventDefault();
  let b = $("#wish button");
  b.disabled = true;
  try {
    report(await api("lamps", { message: $("#message").value }));
    const float = document.createElement("div");
    float.className = "floating";
    $("#tank").append(float);
    float.animate(
      [
        { transform: "translateY(10vh)" },
        { transform: "translateY(-16vh) scale(.5)", opacity: 0 },
      ],
      5000,
    ).onfinish = () => float.remove();
    $("#message").value = "";
    $("#wish output").textContent = "Your lamp is afloat.";
  } catch {
    $("#wish output").textContent = "Please try again.";
  } finally {
    b.disabled = false;
  }
};
const tank=$("#tank");
function shower(x,y,count){
  if(state.reduce)return;
  for(let i=0;i<count;i++){
    const petal=document.createElement("i");
    petal.className=i%3?"grain":"petal";
    petal.style.left=x+"px";petal.style.top=y+"px";
    document.body.append(petal);
    const dx=(Math.random()-.5)*Math.min(innerWidth*.6,540);
    petal.animate([
      {transform:"translate(0,0)",opacity:0},
      {transform:"translate("+dx*.55+"px,-70px) rotate(130deg)",opacity:1,offset:.23},
      {transform:"translate("+dx+"px,38vh) rotate(590deg)",opacity:0}
    ],{duration:1150+Math.random()*650,easing:"ease-out"}).onfinish=()=>petal.remove();
  }
}
let lastPetal=0;
tank.onpointermove=e=>{
  if(!e.buttons||e.target.closest("form")||performance.now()-lastPetal<55)return;
  lastPetal=performance.now();shower(e.clientX,e.clientY,6);
};
tank.onclick=e=>{
  if(e.target.closest("form"))return;
  shower(e.clientX,e.clientY,48);
  api("lamps",{message:""}).then(report).catch(()=>{});
};
function ignite(){
  if(state.start&&performance.now()-state.start<3800&&!state.reduce)return;
  state.start=performance.now();
  const end=$("#ending");
  end.classList.remove("lit");
  void end.offsetWidth;
  end.classList.add("lit");
  $("#light").textContent="Light them again";
  chime();
}
$("#light").onclick=ignite;


scroll();
import("./world.js")
  .then((m) => {
    const chapter=sections.find(section=>"#"+section.id===location.hash);
    const atAnchor=chapter && Math.abs(chapter.getBoundingClientRect().top)<3;
    render = m.start(state);
    // Projected temple travel changes the height before these links.
    if(atAnchor){
      measure();
      if(lenis){lenis.resize();lenis.scrollTo(chapter,{immediate:true,force:true});}
      else chapter.scrollIntoView();
    }
  })
  .catch((err) => {
    console.error(err);
    document.body.classList.add("fallback");
    measure();
  });

// One continuous camera move. Scene effects follow position, never hold the scroll.
const startButton=$("#startTour");
let journey=null;
// A request may resolve after a swipe, a tab switch, or a new tour.
let screenLock=null, lockGeneration=0;
function releaseScreen(){
  ++lockGeneration;
  const lock=screenLock;
  screenLock=null;
  if(lock && !lock.released)lock.release().catch(()=>{});
}
async function keepScreenOn(){
  if(!journey || document.hidden || screenLock || !navigator.wakeLock)return;
  const generation=++lockGeneration;
  try{
    const lock=await navigator.wakeLock.request("screen");
    if(generation!==lockGeneration || !journey || document.hidden){
      await lock.release();
      return;
    }
    screenLock=lock;
    lock.addEventListener("release",()=>{
      if(screenLock===lock)screenLock=null;
    },{once:true});
  }catch{
    // The browser or battery saver can decline. Keep the tour running.
  }
}
function finishJourney(){
  releaseScreen();
  journey=null;
  startButton.disabled=false;
}
startButton.disabled=false;
startButton.onclick=()=>{
  $("nav").hidden=true;
  startButton.disabled=true;
  journey={y:scrollY,last:performance.now(),families:false};
  keepScreenOn();
};
function glide(now){
  const j=journey;
  if(!j || document.hidden)return;
  const dt=Math.min(64,Math.max(0,now-j.last));
  j.last=now;
  const height=sections[0].offsetHeight;
  const end=Math.min(offsets[13],document.documentElement.scrollHeight-innerHeight);
  j.y=Math.min(end,j.y+height*dt/6300);
  if(lenis)lenis.scrollTo(j.y,{immediate:true,force:true});
  else window.scrollTo({top:j.y,behavior:"instant"});

  const distance=i=>(j.y-offsets[i])/height;
  if(strokes<8 && distance(3)>=-.28+strokes*.075)drawKolam();
  if(!j.families && distance(5)>=-.48){
    j.families=true;
    revealFamilies.forEach(reveal=>reveal());
  }
  if(state.fire.size<5){
    for(let i=0;i<5 && distance(7)>=-.42+i*.11;i++)wick(i);
  }
  if(serving<dishes.length && distance(10)>=-.48+serving*.072)serve();
  if(j.y>=end){finishJourney();ignite()}
}
// Leave the screen clear. A deliberate swipe, scroll or control takes over.
const manualTarget='button, a, input, select, textarea, summary, form, #drag, #banana';
document.addEventListener("pointerdown",e=>{
  if(journey && !$("#sound").contains(e.target) && e.target.closest(manualTarget))finishJourney();
},{capture:true,passive:true});
document.addEventListener("click",e=>{
  if(journey && !$("#sound").contains(e.target) && !startButton.contains(e.target) && e.target.closest(manualTarget))finishJourney();
},true);
for(const type of ["wheel","touchmove"]){
  document.addEventListener(type,()=>{if(journey)finishJourney()},{capture:true,passive:true});
}
document.addEventListener("keydown",e=>{
  if(journey && ["Escape","ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," ","Tab"].includes(e.key))finishJourney();
});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden)return releaseScreen();
  if(journey){
    journey.last=performance.now();
    keepScreenOn();
  }
});
window.addEventListener("pagehide",releaseScreen);
window.addEventListener("pageshow",()=>{
  if(journey && !document.hidden)keepScreenOn();
});
gsap.ticker.add(()=>{
  const now=performance.now();
  lenis?.raf(now);
  glide(now);
  scroll();
  render?.(now);
});
