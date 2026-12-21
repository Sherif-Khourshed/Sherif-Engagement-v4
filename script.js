const reel = document.getElementById("reel");
const envelope = document.getElementById("envelope");
const invitation = document.getElementById("invitation");
const panels = [...document.querySelectorAll(".panel")];
const dots = [...document.querySelectorAll(".dot")];

function activatePanel(index) {
  panels[index].classList.add("in");
  dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
}

envelope.addEventListener("click", () => {
  if (reel.classList.contains("opening")) return;
  reel.classList.add("opening");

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
