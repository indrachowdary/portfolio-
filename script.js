document.addEventListener("DOMContentLoaded", () => {
  // Lucide icons
  if (window.lucide) lucide.createIcons();

  // Footer year
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarse = window.matchMedia("(pointer: coarse)").matches;

  // ===== Theme persist =====
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  syncThemeIcon();

  themeBtn?.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") || "dark";
    const next = current === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    syncThemeIcon();
  });

  function syncThemeIcon() {
    const mode = root.getAttribute("data-theme") || "dark";
    if (!themeBtn) return;
    themeBtn.innerHTML = mode === "light"
      ? '<i data-lucide="moon"></i>'
      : '<i data-lucide="sun"></i>';
    if (window.lucide) lucide.createIcons();
  }

  // ===== Scroll progress (RAF throttled) =====
  const progress = document.querySelector(".scroll-progress");
  if (progress) {
    let ticking = false;
    const update = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const height = doc.scrollHeight - doc.clientHeight;
      const p = height > 0 ? (scrollTop / height) * 100 : 0;
      progress.style.width = p.toFixed(2) + "%";
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  // ===== Reveal on scroll =====
  if (!prefersReduced) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) entry.target.classList.add("active");
        }
      },
      { threshold: 0.18 }
    );
    document.querySelectorAll(".reveal-scroll").forEach(el => observer.observe(el));
  } else {
    document.querySelectorAll(".reveal-scroll").forEach(el => el.classList.add("active"));
  }

  // ===== Cursor glow (smooth + cheap) =====
  const glow = document.querySelector(".cursor-glow");
  if (glow && !prefersReduced && !isCoarse) {
    let tx = innerWidth / 2, ty = innerHeight / 2;
    let cx = tx, cy = ty;

    window.addEventListener("mousemove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
    }, { passive: true });

    const speed = 0.14;
    const tick = () => {
      cx += (tx - cx) * speed;
      cy += (ty - cy) * speed;
      glow.style.left = cx + "px";
      glow.style.top = cy + "px";
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ===== Magnetic elements (RAF) =====
  document.querySelectorAll(".magnetic").forEach((el) => {
    let raf = null;

    el.addEventListener("mousemove", (e) => {
      if (prefersReduced) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);

      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `translate(${x * 0.10}px, ${y * 0.10}px)`;
      });
    });

    el.addEventListener("mouseleave", () => {
      el.style.transform = "translate(0,0)";
    });
  });

  // ===== Hover flash follows cursor (bento + timeline) =====
  const flashCards = document.querySelectorAll(".bento-item, .timeline-card");
  flashCards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * 100;
      const my = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty("--mx", `${mx}%`);
      card.style.setProperty("--my", `${my}%`);
    });
  });

  // ===== 3D Tilt Cards (smooth, reduced motion safe) =====
  if (!prefersReduced && !isCoarse) {
    const tiltCards = document.querySelectorAll(".tilt-card");
    tiltCards.forEach((card) => {
      let raf = null;

      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;   // 0..1
        const py = (e.clientY - r.top) / r.height;  // 0..1
        const rx = (py - 0.5) * -10; // rotateX
        const ry = (px - 0.5) * 12;  // rotateY

        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform = `translateY(-8px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        });
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }
});
