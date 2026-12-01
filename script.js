// Live age clock
const dob = new Date("2006-12-07T00:00:00");
const pad = (n) => String(n).padStart(2, "0");

function updateAge() {
  const now = new Date();
  let years = now.getFullYear() - dob.getFullYear();
  let months = now.getMonth() - dob.getMonth();
  let days = now.getDate() - dob.getDate();
  let hours = now.getHours() - dob.getHours();
  let minutes = now.getMinutes() - dob.getMinutes();
  let seconds = now.getSeconds() - dob.getSeconds();

  if (seconds < 0) { seconds += 60; minutes--; }
  if (minutes < 0) { minutes += 60; hours--; }
  if (hours < 0) { hours += 24; days--; }
  if (days < 0) {
    months--;
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  }
  if (months < 0) { months += 12; years--; }

  const parts = [["Yrs", years], ["Mos", months], ["Days", days], ["Hrs", hours], ["Min", minutes], ["Sec", seconds]];
  const el = document.getElementById("age-clock");
  if (el) {
    el.innerHTML = parts
      .map(([label, v]) => `<div class="unit"><span class="num">${pad(v)}</span><span class="label">${label}</span></div>`)
      .join('<span class="colon">:</span>');
  }
}
updateAge();
setInterval(updateAge, 1000);

// Page view counter (counts visits from this browser)
let views = 0;
try {
  views = Number(localStorage.getItem("portfolioViews") || 0) + 1;
  localStorage.setItem("portfolioViews", views);
} catch (e) {}

// Easter egg: click the photo 7 times OR the age bar 5 times
const popup = document.getElementById("easter-egg-popup");

function showSecret() {
  document.getElementById("view-count").textContent = views;
  popup.classList.add("show");
  setTimeout(() => popup.classList.remove("show"), 4000);
}

function secretAfter(el, needed) {
  let clicks = 0, timer;
  el?.addEventListener("click", () => {
    clicks++;
    clearTimeout(timer);
    timer = setTimeout(() => (clicks = 0), 3000);
    if (clicks === needed) {
      clicks = 0;
      showSecret();
    }
  });
}

secretAfter(document.getElementById("profile-pic"), 7);
secretAfter(document.querySelector(".age"), 5);


// Modern interactions: cursor tracking, parallax photo, 3D objects, tilting cards
(() => {
  const hero = document.querySelector(".hero");
  const glow = document.querySelector(".cursor-glow");
  const ring = document.querySelector(".cursor-ring");
  const dot = document.querySelector(".cursor-dot");
  if (!hero) return;

  let useMouse = false;                          // becomes true on the first real mouse move
  let tx = 0, ty = 0, cx = 0, cy = 0;            // parallax target / smoothed (-1 to 1)
  let px = innerWidth / 2, py = innerHeight / 2; // real pointer
  let rx = px, ry = py, gx = px, gy = py;        // ring / glow (smoothed)

  function onMove(e) {
    if (e.pointerType === "touch") return;       // touch keeps the gentle auto-sway
    useMouse = true;
    px = e.clientX; py = e.clientY;
    tx = (px / innerWidth - 0.5) * 2;
    ty = (py / innerHeight - 0.5) * 2;
    document.documentElement.classList.add("has-cursor");
  }
  addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("mouseleave", () => document.documentElement.classList.remove("has-cursor"));

  // Ring grows over anything clickable
  document.querySelectorAll("a, .age, #profile-pic").forEach((el) => {
    el.addEventListener("pointerenter", () => ring && ring.classList.add("hover"));
    el.addEventListener("pointerleave", () => ring && ring.classList.remove("hover"));
  });

  function frame(t) {
    // Gentle auto-sway until a mouse is used (and always on touch screens)
    if (!useMouse) {
      tx = Math.sin(t / 1800) * 0.4;
      ty = Math.cos(t / 2300) * 0.25;
    }
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    hero.style.setProperty("--mx", cx.toFixed(3));
    hero.style.setProperty("--my", cy.toFixed(3));

    if (useMouse && dot && ring && glow) {
      rx += (px - rx) * 0.18; ry += (py - ry) * 0.18;
      gx += (px - gx) * 0.07; gy += (py - gy) * 0.07;
      dot.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 3D tilt + spotlight on the social cards (mouse only)
  document.querySelectorAll(".social").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--px", x * 100 + "%");
      card.style.setProperty("--py", y * 100 + "%");
      card.style.transform = `perspective(700px) rotateX(${(y - 0.5) * -14}deg) rotateY(${(x - 0.5) * 14}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
})();
