const opening = document.getElementById('opening');
const invitation = document.getElementById('invitation');
const video = document.getElementById('introVideo');
const enterPanel = document.getElementById('enterPanel');
const startButton = document.getElementById('startButton');
const replayButton = document.getElementById('replayButton');
const countdown = document.getElementById('countdown');
const status = document.getElementById('status');
const releaseAt = Date.parse('2026-12-31T00:00:00+09:00');
const mobileVideo = window.matchMedia('(max-width: 700px) and (pointer: coarse)');
let transitioned = false;

function selectVideo() {
  const wide = !mobileVideo.matches;
  const src = wide ? './mailbox-intro-wide.mp4' : './mailbox-intro.mp4';
  if (video.getAttribute('src') === src) return;
  video.src = src;
  video.poster = wide ? './letter-arrived-wide.png' : './letter-arrived.png';
  video.load();
}

function renderCountdown() {
  const remaining = Math.max(0, releaseAt - Date.now());
  if (remaining === 0) {
    countdown.textContent = '편지가 열릴 시간입니다';
    status.textContent = '당신에게 전할 이야기를 준비하고 있어요.';
    window.location.replace('./release/');
    return;
  }
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor(remaining / 3600000) % 24;
  const minutes = Math.floor(remaining / 60000) % 60;
  const seconds = Math.floor(remaining / 1000) % 60;
  countdown.textContent = `${days}일 ${String(hours).padStart(2, '0')}시간 ${String(minutes).padStart(2, '0')}분 ${String(seconds).padStart(2, '0')}초`;
}

function showInvitation() {
  if (transitioned) return;
  transitioned = true;
  video.pause();
  opening.hidden = true;
  invitation.hidden = false;
  enterPanel.hidden = true;
}

function playOpening() {
  selectVideo();
  transitioned = false;
  invitation.hidden = true;
  opening.hidden = false;
  enterPanel.hidden = true;
  video.currentTime = 0;
  video.muted = false; // always with sound; if the browser blocks that, one tap on "입장하기" starts it
  video.play().catch(() => { enterPanel.hidden = false; });
}

startButton.addEventListener('click', () => {
  enterPanel.hidden = true;
  video.muted = false;
  video.play().catch(() => { enterPanel.hidden = false; });
});
replayButton.addEventListener('click', playOpening);
video.addEventListener('ended', showInvitation);
video.addEventListener('error', showInvitation);
mobileVideo.addEventListener('change', () => {
  selectVideo();
  if (!opening.hidden) playOpening();
});
renderCountdown();
setInterval(renderCountdown, 1000);
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) showInvitation();
else playOpening();


