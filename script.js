/* SALEMHECKLER — interactions & animations */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;

  /* ---------- split hero letters ---------- */
  let base = 0;
  $$("[data-split]").forEach((el) => {
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.innerHTML = [...text].map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${c === " " ? "&nbsp;" : c}</span>`).join("");
    el.style.setProperty("--base", base + "ms");
    base += text.length * 45 + 120;
  });
  requestAnimationFrame(() => setTimeout(() => document.body.classList.add("is-loaded"), 80));

  /* ---------- mission timer & telemetry jitter ---------- */
  const timer = $("#missionTimer");
  const start = Date.now() - 21 * 60 * 1000;
  const pad = (n) => String(n).padStart(2, "0");
  const speed = $("#speed"), alt = $("#alt"), coords = $("#coords");
  setInterval(() => {
    const s = Math.floor((Date.now() - start) / 1000);
    timer.textContent = `T+${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
    speed.textContent = (7.66 + Math.random() * 0.2).toFixed(2);
    alt.textContent = 406 + Math.floor(Math.random() * 5);
    const lat = (44.85 + (Math.random() - 0.5) * 0.02).toFixed(2);
    const lon = (65.51 + (Math.random() - 0.5) * 0.02).toFixed(2);
    coords.textContent = `${lat}°N ${lon}°E`;
  }, 1000);

  // mobile T-minus countdown that loops 3..0
  const tminus = $("#tminus");
  let tm = 3;
  setInterval(() => { tm = tm <= 0 ? 3 : tm - 1; tminus.textContent = tm === 0 ? "LIFTOFF" : `T-00:00:0${tm}`; }, 1000);

  /* ---------- header on scroll ---------- */
  const header = $("#header");
  const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- burger menu ---------- */
  const burger = $("#burger"), nav = $("#nav");
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  $$("a", nav).forEach((a) => a.addEventListener("click", () => {
    nav.classList.remove("is-open"); burger.classList.remove("is-open"); document.body.style.overflow = "";
  }));

  /* ---------- count-up ---------- */
  const countUp = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = 1;
    const target = parseFloat(el.dataset.count);
    const dec = +(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || "";
    const dur = 1800;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * e).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    if (reduced) el.textContent = target.toFixed(dec) + suffix;
    else requestAnimationFrame(step);
  };

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add("is-in");
      $$("[data-count]", el).forEach(countUp);
      if (el.matches("[data-count]")) countUp(el);
      io.unobserve(el);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal, .reveal-up, .tele, .module, .tl-item, .platform, [data-count]").forEach((el) => io.observe(el));

  /* ---------- timeline progress ---------- */
  const tl = $("#timeline"), fill = $("#timelineFill");
  const updateTimeline = () => {
    const r = tl.getBoundingClientRect();
    const vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
    fill.style.height = p * 100 + "%";
  };
  addEventListener("scroll", updateTimeline, { passive: true });
  addEventListener("resize", updateTimeline);
  updateTimeline();

  /* ---------- launch section: 3-2-1 → title ---------- */
  const launch = $("#launch");
  const digits = $$("#countdown span");
  const launchIO = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    launchIO.disconnect();
    if (reduced) { launch.classList.add("is-go"); digits.forEach((d) => d.classList.add("go")); return; }
    digits.forEach((d, i) => setTimeout(() => {
      digits.forEach((x) => x.classList.remove("on"));
      d.classList.add(i === digits.length - 1 ? "go" : "on");
    }, i * 450));
    setTimeout(() => launch.classList.add("is-go"), digits.length * 450 - 150);
  }, { threshold: 0.3 });
  launchIO.observe(launch);

  /* ---------- pointer effects (desktop) ---------- */
  if (finePointer && !reduced) {
    // custom cursor
    const cur = $(".cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`; });
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("mouseover", (e) => cur.classList.toggle("is-hover", !!e.target.closest("a, button, .tilt, .ticket")));

    // magnetic buttons
    $$(".magnetic").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      b.addEventListener("mouseleave", () => (b.style.transform = ""));
    });

    // tilt cards
    $$(".tilt").forEach((c) => {
      c.addEventListener("mousemove", (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
      });
      c.addEventListener("mouseleave", () => (c.style.transform = ""));
    });

    // telemetry spotlight
    $$(".tele").forEach((t) => t.addEventListener("mousemove", (e) => {
      const r = t.getBoundingClientRect();
      t.style.setProperty("--mx", e.clientX - r.left + "px");
      t.style.setProperty("--my", e.clientY - r.top + "px");
    }));

    // ticket 3D + shine
    const ticket = $("#ticket");
    ticket.addEventListener("mousemove", (e) => {
      const r = ticket.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      ticket.style.transform = `rotateY(${(x - 0.5) * 16}deg) rotateX(${(0.5 - y) * 12}deg) scale(1.02)`;
      ticket.style.setProperty("--sx", x * 100 + "%");
      ticket.style.setProperty("--sy", y * 100 + "%");
    });
    ticket.addEventListener("mouseleave", () => (ticket.style.transform = ""));

    // hero parallax
    const hero = $(".hero"), device = $("#device"), orbits = $(".hero__orbits"), sphere = $(".hero__sphere");
    hero.addEventListener("mousemove", (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      device.style.translate = `${x * -24}px ${y * -18}px`;
      orbits.style.transform = `translate(${x * 30}px, ${y * 20}px)`;
      sphere.style.translate = `${x * 40}px ${y * 30}px`;
    });
  }

  /* ---------- starfield canvas ---------- */
  const cv = $("#stars"), ctx = cv.getContext("2d");
  let W, H, stars = [], shooters = [];
  const DPR = Math.min(2, devicePixelRatio || 1);
  const resize = () => {
    W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    const n = Math.round((innerWidth * innerHeight) / 9000);
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.1 + 0.3) * DPR,
      a: Math.random(), s: Math.random() * 0.02 + 0.004, z: Math.random() * 0.6 + 0.2,
      c: Math.random() < 0.08 ? "217,255,58" : Math.random() < 0.05 ? "255,90,54" : "233,239,255",
    }));
  };
  resize();
  addEventListener("resize", resize);
  let lastY = scrollY;
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const dy = (scrollY - lastY) * DPR; lastY = scrollY;
    for (const st of stars) {
      st.a += st.s;
      st.y -= dy * st.z * 0.25;
      if (st.y < 0) st.y += H; if (st.y > H) st.y -= H;
      const o = 0.25 + Math.abs(Math.sin(st.a)) * 0.6;
      ctx.fillStyle = `rgba(${st.c},${o})`;
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
    }
    if (Math.random() < 0.006 && shooters.length < 2) {
      shooters.push({ x: Math.random() * W * 0.8 + W * 0.2, y: Math.random() * H * 0.4, l: 0, v: (8 + Math.random() * 6) * DPR });
    }
    shooters = shooters.filter((s) => {
      s.x -= s.v; s.y += s.v * 0.45; s.l += 1;
      const g = ctx.createLinearGradient(s.x, s.y, s.x + 90 * DPR, s.y - 40 * DPR);
      g.addColorStop(0, "rgba(217,255,58,.9)"); g.addColorStop(1, "rgba(217,255,58,0)");
      ctx.strokeStyle = g; ctx.lineWidth = 1.5 * DPR;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + 90 * DPR, s.y - 40 * DPR); ctx.stroke();
      return s.l < 70;
    });
    if (!reduced) requestAnimationFrame(draw);
  };
  draw();
})();
