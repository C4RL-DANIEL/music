// filepath: /music-player/music-player/src/script.js
// ----------------- Variables -----------------
const audioPlayer = document.getElementById('audioPlayer'),
      playPauseBtn = document.getElementById('playPauseBtn'),
      prevBtn = document.getElementById('prevBtn'),
      nextBtn = document.getElementById('nextBtn'),
      progress = document.getElementById('progress'),
      lyricsText = document.getElementById('lyricsText');

const player = document.querySelector('.player-container');
const albumArt = document.querySelector('.album-art img');

let currentSongIndex = 0;
let lyrics = [];
let lyricIndex = 0;
let isPlaying = false;
let isMini = false;

// ----------------- Song List -----------------
const songs = [
  {
    title: "Neon Nights",
    artist: "Future Beats",
    mp3: "assets/song1.mp3",
    lrc: "assets/song1.lrc",
    image: "assets/album1.jpg"
  },
  {
    title: "Cyber Dreams",
    artist: "Electro Vibes",
    mp3: "assets/lyrics.mp3",
    lrc: "assets/lyrics.lrc",
    image: "assets/album2.jpg"
  }
];

// ----------------- Load Song -----------------
function loadSong(index){
  const s = songs[index];
  audioPlayer.src = s.mp3;
  document.getElementById('albumImage').src = s.image;
  document.getElementById('songTitle').textContent = s.title;
  document.getElementById('songArtist').textContent = s.artist;
  fetchLyrics(s.lrc);
  lyricIndex = 0;
}

// ----------------- Fetch Lyrics -----------------
function fetchLyrics(file){
  fetch(file).then(r => r.text()).then(data => {
    lyrics = data.split('\n').map(line => {
      const match = line.match(/\[(\d+):(\d+)\.(\d+)\](.*)/);
      if(match){
        return { time: parseInt(match[1])*60 + parseInt(match[2]) + parseInt(match[3])/100, text: match[4] };
      }
      return null;
    }).filter(x => x !== null);
    lyricIndex = 0;
  });
}

// ----------------- Display Lyrics & Scroll -----------------
function displayLyrics(){
  if(!lyrics.length) return;

  lyricsText.innerHTML = lyrics.map((l,i) => 
    `<span class="${i===lyricIndex?'active':''}">${l.text}</span>`).join('');

  const activeLine = lyricsText.querySelector('span.active');
  if(activeLine){
    const container = lyricsText.parentElement;
    const offset = activeLine.offsetTop - container.offsetTop - container.clientHeight/2 + activeLine.clientHeight/2;
    container.scrollTo({ top: offset, behavior:'smooth' });
  }

  if(lyricIndex < lyrics.length - 1 && audioPlayer.currentTime >= lyrics[lyricIndex+1].time){
    lyricIndex++;
  }
}

// ----------------- Update Progress -----------------
function update(){
  progress.value = (audioPlayer.currentTime/audioPlayer.duration)*100 || 0;
  displayLyrics();
  requestAnimationFrame(update);
}
requestAnimationFrame(update);

// ----------------- Controls -----------------
playPauseBtn.onclick = () => {
  if(isPlaying){
    audioPlayer.pause();
    playPauseBtn.textContent = '▶';
  } else {
    audioPlayer.play();
    playPauseBtn.textContent = '❚❚';
  }
  isPlaying = !isPlaying;
};

prevBtn.onclick = () => {
  currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
  loadSong(currentSongIndex);
  audioPlayer.play();
  playPauseBtn.textContent = '❚❚';
  isPlaying = true;
};

nextBtn.onclick = () => {
  currentSongIndex = (currentSongIndex + 1) % songs.length;
  loadSong(currentSongIndex);
  audioPlayer.play();
  playPauseBtn.textContent = '❚❚';
  isPlaying = true;
};

progress.oninput = () => {
  audioPlayer.currentTime = (progress.value/100)*audioPlayer.duration;
};

audioPlayer.onended = () => { nextBtn.onclick(); };

// ----------------- Smooth Page Transitions -----------------
document.addEventListener('DOMContentLoaded', ()=> {
  const content = document.querySelector('.page-content');
  if(content) content.classList.add('active');
});

document.querySelectorAll('.top-nav a').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const url = link.href;
    const content = document.querySelector('.page-content');
    content.classList.remove('active');
    setTimeout(() => { window.location.href = url; }, 300);
  });
});

// ----------------- Mini Player Mode -----------------
document.querySelector('.page-content').addEventListener('scroll', () => {
  if(window.scrollY > 150 && !isMini){
    player.classList.add('mini');
    isMini = true;
  } else if(window.scrollY <= 150 && isMini){
    player.classList.remove('mini');
    isMini = false;
  }
});

// Click mini-player to expand
player.addEventListener('click', () => {
  if(isMini){
    player.classList.remove('mini');
    isMini = false;
    document.querySelector('.page-content').scrollTo({top: 0, behavior: 'smooth'});
  }
});

// ----------------- Full Screen Album View -----------------
const fullscreen = document.createElement('div');
fullscreen.className = 'fullscreen-album';
fullscreen.innerHTML = `<span class="close-btn">&#10005;</span><img src="${albumArt.src}">`;
document.body.appendChild(fullscreen);

albumArt.addEventListener('click', () => {
  fullscreen.querySelector('img').src = albumArt.src;
  fullscreen.classList.add('active');
});

fullscreen.querySelector('.close-btn').addEventListener('click', () => {
  fullscreen.classList.remove('active');
});

// ----------------- Resize Observer for Responsive Fonts -----------------
const resizeObserver = new ResizeObserver(entries => {
  entries.forEach(entry => {
    const width = entry.contentRect.width;
    const h2 = document.querySelector('.song-info h2');
    const h3 = document.querySelector('.song-info h3');
    if(width < 350){
      h2.style.fontSize = '14px';
      h3.style.fontSize = '12px';
    } else if(width > 450){
      h2.style.fontSize = '18px';
      h3.style.fontSize = '16px';
    } else {
      h2.style.fontSize = '16px';
      h3.style.fontSize = '14px';
    }
  });
});
resizeObserver.observe(player);

// ----------------- Initialize -----------------
loadSong(currentSongIndex);