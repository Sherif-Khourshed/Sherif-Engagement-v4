const reel = document.getElementById("reel");
const envelope = document.getElementById("envelope");
const invitation = document.getElementById("invitation");
const panels = [...document.querySelectorAll(".panel")];
const dots = [...document.querySelectorAll(".dot")];
const bgm = document.getElementById("bgm");
const musicBtn = document.getElementById("musicBtn");
const infoBtn = document.getElementById("infoBtn");
const creditPop = document.getElementById("creditPop");

const MUSIC_VOLUME = 0.55;
let fadeTimer = 0;
let resumeAfterHidden = false;

function setCreditOpen(open) {
  creditPop.hidden = !open;
  infoBtn.setAttribute("aria-expanded", String(open));
}

function hideMusicUi() {
  musicBtn.hidden = true;
  infoBtn.hidden = true;
  setCreditOpen(false);
}

infoBtn.addEventListener("click", () => setCreditOpen(creditPop.hidden));

document.addEventListener("click", event => {
  if (creditPop.hidden) return;
  if (creditPop.contains(event.target) || infoBtn.contains(event.target)) return;
  setCreditOpen(false);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !creditPop.hidden) {
    setCreditOpen(false);
    infoBtn.focus();
  }
});

function setMusicUi(playing) {
  musicBtn.classList.toggle("off", !playing);
  musicBtn.setAttribute("aria-pressed", String(!playing));
  musicBtn.setAttribute("aria-label", playing ? "Mute music" : "Play music");
}

function fadeVolume(target, ms, done) {
  clearInterval(fadeTimer);
  const from = bgm.volume;
  const steps = Math.max(1, Math.round(ms / 50));
  let i = 0;
  fadeTimer = setInterval(() => {
    i += 1;
    bgm.volume = Math.min(1, Math.max(0, from + (target - from) * (i / steps)));
    if (i >= steps) {
      clearInterval(fadeTimer);
      if (done) done();
    }
  }, 50);
}

let blobFallbackTried = false;

// Some browsers can't stream the file directly (for example when the page is opened from a
// local folder). Download it fully once and play it from memory instead.
async function useBlobFallback() {
  if (blobFallbackTried) return false;
  blobFallbackTried = true;
  try {
    const res = await fetch(bgm.getAttribute("src"));
    if (!res.ok) return false;
    bgm.src = URL.createObjectURL(await res.blob());
    return true;
  } catch {
    return false;
  }
}

async function startMusic() {
  try {
    bgm.volume = 0;
    await bgm.play();
    setMusicUi(true);
    fadeVolume(MUSIC_VOLUME, 2500);
  } catch (err) {
    // Blocked by the browser: leave the button so the guest can start it.
    // Missing or unplayable file: try the in-memory fallback once, then remove the buttons.
    if (err && err.name === "NotSupportedError") {
      if (await useBlobFallback()) return startMusic();
      hideMusicUi();
    } else {
      setMusicUi(false);
    }
  }
}

function stopMusic() {
  fadeVolume(0, 400, () => bgm.pause());
  setMusicUi(false);
}

musicBtn.addEventListener("click", () => {
  if (bgm.paused) startMusic();
  else stopMusic();
});

bgm.addEventListener("error", () => {
  // Before the fallback has been tried, startMusic() decides what to do.
  if (blobFallbackTried) hideMusicUi();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    resumeAfterHidden = !bgm.paused;
    if (resumeAfterHidden) bgm.pause();
  } else if (resumeAfterHidden) {
    resumeAfterHidden = false;
    bgm.play().catch(() => setMusicUi(false));
  }
});

function activatePanel(index) {
  panels[index].classList.add("in");
  dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
}

envelope.addEventListener("click", () => {
  if (reel.classList.contains("opening")) return;
  reel.classList.add("opening");
  startMusic();

  setTimeout(() => {
    reel.classList.add("opened");
    invitation.removeAttribute("aria-hidden");
    invitation.focus({ preventScroll: true });
    activatePanel(0);
  }, 2000);
});

const observer = new IntersectionObserver(entries => {
  if (!reel.classList.contains("opened")) return;
  entries.forEach(entry => {
    if (entry.isIntersecting) activatePanel(panels.indexOf(entry.target));
  });
}, { root: invitation, threshold: 0.6 });

panels.forEach(panel => observer.observe(panel));

dots.forEach((dot, i) => {
  dot.addEventListener("click", () => panels[i].scrollIntoView({ behavior: "smooth" }));
});

const targetDate = new Date("2027-01-08T19:00:00").getTime();

function updateCountdown() {
  const remaining = Math.max(0, targetDate - Date.now());
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);
