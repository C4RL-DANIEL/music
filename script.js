// ----------------- Songs & Lyrics -----------------
const songs = [
  {
    title: "Neon Nights",
    artist: "Future Beats",
    file: "lyrics.mp3",
    album: "assets/album1.jpg",
    lyrics: "lyrics.lrc"
  },
  {
    title: "Cyber Dreams",
    artist: "Synthwave",
    file: "assets/song2.mp3",
    album: "assets/album2.jpg",
    lyrics: "assets/song2.lrc"
  }
];

let currentSong = 0;
const audioPlayer = document.getElementById("audioPlayer");
const songTitle = document.getElementById("songTitle");
const songArtist = document.getElementById("songArtist");
const albumImage = document.getElementById("albumImage");
const lyricsText = document.getElementById("lyricsText");
const progress = document.getElementById("progress");
const playPauseBtn = document.getElementById("playPauseBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const player = document.querySelector(".player-container");

// ----------------- SPA Navigation -----------------
document.querySelectorAll(".top-nav a").forEach(nav => {
  nav.addEventListener("click", e => {
    e.preventDefault();
    document.querySelectorAll(".top-nav a").forEach(a=>a.classList.remove("active"));
    nav.classList.add("active");
    const page = nav.dataset.page;
    document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
    document.getElementById(page).classList.add("active");
  });
});

// ----------------- Load Song -----------------
async function loadSong(index){
  const song = songs[index];
  audioPlayer.src = song.file;
  songTitle.textContent = song.title;
  songArtist.textContent = song.artist;
  albumImage.src = song.album;
  albumImage.classList.add("playing");

  // Load Lyrics
  const res = await fetch(song.lyrics);
  const lrc = await res.text();
  const lines = lrc.split("\n").map(line=>{
    const match = line.match(/\[(\d+):(\d+).(\d+)\](.*)/);
    if(match){
      return {time: parseInt(match[1])*60 + parseInt(match[2]) + parseInt(match[3])/100, text: match[4]};
    } return null;
  }).filter(Boolean);

  lyricsText.innerHTML = lines.map(l=>`<span>${l.text}</span>`).join("");
  audioPlayer.dataset.lyrics = JSON.stringify(lines);
}
loadSong(currentSong);

// ----------------- Play / Pause -----------------
playPauseBtn.addEventListener("click", ()=>{
  if(audioPlayer.paused) audioPlayer.play();
  else audioPlayer.pause();
});

audioPlayer.addEventListener("play", ()=> playPauseBtn.textContent = "⏸");
audioPlayer.addEventListener("pause", ()=> playPauseBtn.textContent = "▶");

// ----------------- Prev / Next -----------------
prevBtn.addEventListener("click", ()=> { currentSong = (currentSong-1 + songs.length)%songs.length; loadSong(currentSong); audioPlayer.play(); });
nextBtn.addEventListener("click", ()=> { currentSong = (currentSong+1)%songs.length; loadSong(currentSong); audioPlayer.play(); });

// ----------------- Progress -----------------
audioPlayer.addEventListener("timeupdate", ()=>{
  progress.value = (audioPlayer.currentTime/audioPlayer.duration)*100 || 0;
  highlightLyrics(audioPlayer.currentTime);
});
progress.addEventListener("input", ()=>{ audioPlayer.currentTime = progress.value/100 * audioPlayer.duration; });

// ----------------- Lyrics Highlight -----------------
function highlightLyrics(time){
  const lines = JSON.parse(audioPlayer.dataset.lyrics || "[]");
  let activeIndex = lines.findIndex((line,i)=> time >= line.time && (i===lines.length-1 || time<lines[i+1].time));
  const spans = lyricsText.querySelectorAll("span");
  spans.forEach((s,i)=> s.classList.toggle("active", i===activeIndex));
  if(spans[activeIndex]) spans[activeIndex].scrollIntoView({behavior:"smooth", block:"center"});
}

// ----------------- Card Song Selection -----------------
document.querySelectorAll(".card").forEach((card,i)=>{
  card.addEventListener("click", ()=>{
    currentSong = parseInt(card.dataset.song || i);
    loadSong(currentSong);
    audioPlayer.play();
    card.style.animation = "selectSong 0.6s";
    setTimeout(()=> card.style.animation = "",600);
  });
});

// ----------------- Draggable Player -----------------
let isDragging=false, offsetX=0, offsetY=0;
player.addEventListener("mousedown", e=>{
  isDragging = true;
  offsetX = e.clientX - player.offsetLeft;
  offsetY = e.clientY - player.offsetTop;
  player.style.cursor = "grabbing";
});
window.addEventListener("mouseup", ()=>{ isDragging=false; player.style.cursor="grab"; });
window.addEventListener("mousemove", e=>{
  if(isDragging){
    player.style.left = (e.clientX - offsetX) + "px";
    player.style.top = (e.clientY - offsetY) + "px";
  }
});

// ----------------- Web Audio API -----------------
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const audioSrc = audioCtx.createMediaElementSource(audioPlayer);
const analyser = audioCtx.createAnalyser();
audioSrc.connect(analyser);
analyser.connect(audioCtx.destination);
analyser.fftSize = 256;
const bufferLength = analyser.frequencyBinCount;
const dataArray = new Uint8Array(bufferLength);

// ----------------- Music Reactive Gradient -----------------
function reactiveGradient(){
  analyser.getByteFrequencyData(dataArray);
  let low=0, mid=0, high=0;
  for(let i=0;i<bufferLength;i++){
    const value=dataArray[i];
    if(i<bufferLength/3) low+=value;
    else if(i<2*bufferLength/3) mid+=value;
    else high+=value;
  }
  low/=bufferLength/3; mid/=bufferLength/3; high/=bufferLength/3;
  const r=Math.min(255,Math.floor(low*2));
  const g=Math.min(255,Math.floor(mid*2));
  const b=Math.min(255,Math.floor(high*2));
  document.body.style.background = `linear-gradient(135deg, rgba(${r},${g},${b},0.9), rgba(${b},${r},${g},0.9))`;
  requestAnimationFrame(reactiveGradient);
}

// ----------------- Beat Reactive Mini Player & Lyrics -----------------
function beatReactiveEffects(){
  analyser.getByteFrequencyData(dataArray);
  let low=0;
  for(let i=0;i<bufferLength/3;i++) low+=dataArray[i];
  low/=bufferLength/3;
  const scale = 1 + (low/300);
  if(player.classList.contains("mini")) player.style.transform = `translateX(-50%) scale(${scale})`;
  const activeLine = lyricsText.querySelector("span.active");
  if(activeLine){
    activeLine.style.transform = `scale(${1 + low/400})`;
    activeLine.style.color = `rgba(255,255,255,${0.7 + low/400})`;
  }
  requestAnimationFrame(beatReactiveEffects);
}

// ----------------- Particle Animation -----------------
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
window.addEventListener('resize', ()=>{ canvas.width=window.innerWidth; canvas.height=window.innerHeight; });

class Particle{
  constructor(){
    this.x = Math.random()*canvas.width;
    this.y = Math.random()*canvas.height;
    this.size = Math.random()*2 + 1;
    this.speedX = (Math.random()-0.5)*0.5;
    this.speedY = (Math.random()-0.5)*0.5;
    this.color = `rgba(255,255,255,${Math.random()*0.5})`;
  }
  update(bass){
    this.x += this.speedX*(1+bass/100);
    this.y += this.speedY*(1+bass/100);
    if(this.x>canvas.width) this.x=0;
    if(this.x<0) this.x=canvas.width;
    if(this.y>canvas.height) this.y=0;
    if(this.y<0) this.y=canvas.height;
  }
  draw(){ ctx.fillStyle=this.color; ctx.beginPath(); ctx.arc(this.x,this.y,this.size,0,Math.PI*2); ctx.fill(); }
}

const particles = [];
for(let i=0;i<120;i++) particles.push(new Particle());

function animateParticles(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  analyser.getByteFrequencyData(dataArray);
  let low=0;
  for(let i=0;i<bufferLength/3;i++) low+=dataArray[i];
  low/=bufferLength/3;
  particles.forEach(p=>{ p.update(low); p.draw(); });
  requestAnimationFrame(animateParticles);
}

// ----------------- Start Animations When Audio Plays -----------------
audioPlayer.onplay = ()=>{
  if(audioCtx.state === 'suspended') audioCtx.resume();
  reactiveGradient();
  beatReactiveEffects();
  animateParticles();
};
