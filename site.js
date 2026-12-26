(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.querySelector(".blast-canvas");
  const ctx = canvas.getContext("2d");
  const particles = [];
  const maxParticles = 150;
  let raf = 0;
  let lastFrame = 0;
  let visible = !document.hidden;
  let noticeTimer = 0;
  let scrollFrame = 0;
  let scrollVelocity = 0;
  let previousScroll = window.scrollY;

  function fitCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    canvas.style.width = `${innerWidth}px`;
    canvas.style.height = `${innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fitCanvas();
  addEventListener("resize", fitCanvas, { passive: true });

  function particle(x, y, color, size, vx, vy, life, type) {
    return { x, y, color, size, vx, vy, life, maxLife: life, spin: Math.random() * 6, turn: (Math.random() - .5) * .18, type };
  }
  function burst(x, y, amount = 36) {
    if (reduced.matches) {
      canvas.classList.remove("fade-pop");
      void canvas.offsetWidth;
      canvas.classList.add("fade-pop");
      setTimeout(() => canvas.classList.remove("fade-pop"), 400);
      return;
    }
    if (innerWidth <= 600) amount = Math.ceil(amount / 2);
    const colors = ["#fff3b0", "#ffc21a", "#ff6a1f", "#c9b8a6"];
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * (amount > 60 ? 9 : 6);
      particles.push(particle(x, y, colors[i % colors.length], 4 + Math.random() * 13,
        Math.cos(angle) * speed, Math.sin(angle) * speed - 2, 42 + Math.random() * 36, i % 4 === 3 ? "dust" : "burst"));
    }
    while (particles.length > maxParticles) particles.shift();
    if (visible && !raf) raf = requestAnimationFrame(draw);
  }
  function draw(time) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min((time - (lastFrame || time)) / 16.67, 2.5);
    lastFrame = time;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.type === "dust" ? .08 : .17) * dt;
      p.vx *= .99;
      p.life -= dt;
      p.spin += p.turn * dt;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      if (p.type === "dust") {
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size * 1.4, p.size, p.spin, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }
      if (p.life <= 0) particles.splice(i, 1);
    }
    ctx.globalAlpha = 1;
    if (particles.length) raf = requestAnimationFrame(draw);
    else lastFrame = 0;
  }
  function burstAt(element, amount = 30) {
    const box = element.getBoundingClientRect();
    burst(box.left + box.width / 2, box.top + box.height / 2, amount);
  }

  function showNotice(message) {
    const node = document.querySelector(".notice");
    node.textContent = message;
    node.classList.add("is-visible");
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => node.classList.remove("is-visible"), 3200);
  }

  document.querySelectorAll("[data-notice]").forEach((button) => {
    button.addEventListener("click", () => {
      showNotice(button.dataset.notice);
      burstAt(button, 14);
    });
  });

  const reports = {
    clean: { pay: "Contract + clean-drop bonus", reputation: "Temporarily intact", line: "The building is down. The company, for now, is not.", stamp: "WITHIN<br>TOLERANCE" },
    standing: { pay: "No payment", reputation: "Contract failed", line: "One point for the building. Zero for the invoice.", stamp: "STILL<br>STANDING" },
    street: { pay: "Contract, less the repair bill", reputation: "Under review", line: "The building has left the premises. Part of it has arrived on the street.", stamp: "NEEDS<br>A REVIEW" }
  };
  const reportButtons = document.querySelectorAll("[data-report]");
  reportButtons.forEach((button) => button.addEventListener("click", () => {
    const report = reports[button.dataset.report];
    reportButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    document.getElementById("report-pay").textContent = report.pay;
    document.getElementById("report-rep").textContent = report.reputation;
    document.getElementById("report-line").textContent = report.line;
    const stamp = document.getElementById("report-stamp");
    stamp.innerHTML = report.stamp;
    stamp.classList.remove("stamp-slam");
    void stamp.offsetWidth;
    stamp.classList.add("stamp-slam");
    burstAt(stamp, 24);
    document.querySelector("main").classList.remove("shake");
    void document.querySelector("main").offsetWidth;
    document.querySelector("main").classList.add("shake");
  }));

  const bigButton = document.querySelector(".big-red-button");
  const buttonStatus = document.querySelector(".button-status");
  const finalDum = document.querySelector(".final-dum");
  let buttonBusy = false;
  bigButton.addEventListener("click", () => {
    if (buttonBusy) return;
    buttonBusy = true;
    bigButton.classList.add("is-open");
    finalDum.classList.add("go");
    buttonStatus.textContent = "Armed. Three. Two. One.";
    setTimeout(() => {
      burst(innerWidth / 2, innerHeight * .7, 90);
      document.querySelector("main").classList.remove("shake");
      void document.querySelector("main").offsetWidth;
      document.querySelector("main").classList.add("shake");
      buttonStatus.textContent = "Incident filed. The page has returned to its previous condition.";
      setTimeout(() => {
        bigButton.classList.remove("is-open");
        finalDum.classList.remove("go");
        buttonStatus.textContent = "The button is covered. Your call.";
        buttonBusy = false;
      }, 1500);
    }, 650);
  });

  const stickers = document.querySelectorAll(".sticker");
  const stickerHint = document.querySelector(".sticker-hint");
  stickers.forEach((sticker) => {
    let origin;
    let timer;
    sticker.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      sticker.setPointerCapture(event.pointerId);
      const rect = sticker.getBoundingClientRect();
      origin = { x: event.clientX, y: event.clientY, rect };
      sticker.style.zIndex = "4";
      sticker.style.position = "relative";
    });
    sticker.addEventListener("pointermove", (event) => {
      if (!origin || !sticker.hasPointerCapture(event.pointerId)) return;
      sticker.style.translate = `${event.clientX - origin.x}px ${event.clientY - origin.y}px`;
      sticker.style.rotate = `${(event.clientX - origin.x) * .08}deg`;
    });
    sticker.addEventListener("pointerup", (event) => {
      if (!origin) return;
      origin = null;
      sticker.releasePointerCapture?.(event.pointerId);
      stickerHint.textContent = "The site inventory has been returned to its assigned positions.";
      clearTimeout(timer);
      timer = setTimeout(() => {
        sticker.style.transition = "translate .5s, rotate .5s";
        sticker.style.translate = "0 0";
        sticker.style.rotate = "0deg";
        setTimeout(() => { sticker.style.transition = ""; sticker.style.zIndex = ""; }, 550);
      }, 1100);
    });
    sticker.addEventListener("click", () => {
      stickerHint.textContent = "That item remains in the van inventory.";
      if (!reduced.matches) sticker.animate([{ transform: "rotate(-5deg) scale(1)" }, { transform: "rotate(5deg) scale(1.08)" }, { transform: "rotate(0) scale(1)" }], { duration: 320 });
    });
  });

  const lightbox = document.querySelector(".lightbox");
  const lightboxImage = lightbox.querySelector("img");
  document.querySelectorAll("[data-lightbox]").forEach((shot) => shot.addEventListener("click", (event) => {
    lightboxImage.src = event.currentTarget.dataset.lightbox;
    if (lightbox.showModal) lightbox.showModal();
  }));
  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());

  const animatedSections = document.querySelectorAll(".tape-crossing,.job-scene,.crew,.arsenal,.report-card,.flying-dum");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
      entry.target.classList.toggle("motion-paused", !entry.isIntersecting);
    }), { rootMargin: "100px" });
    animatedSections.forEach((section) => sectionObserver.observe(section));
  }
  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden;
    document.body.classList.toggle("is-hidden", !visible);
    if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; lastFrame = 0; }
    if (visible && particles.length && !raf) raf = requestAnimationFrame(draw);
  });

  addEventListener("scroll", () => {
    scrollVelocity = Math.abs(window.scrollY - previousScroll);
    previousScroll = window.scrollY;
    if (scrollFrame || reduced.matches) return;
    scrollFrame = requestAnimationFrame(() => {
      const hero = document.querySelector(".hero-art");
      if (hero && hero.getBoundingClientRect().bottom > 0) {
        const y = Math.min(scrollY * .16, 100);
        hero.style.transform = `translate3d(0, ${y}px, 0) scale(1.04)`;
      }
      const marqueeDuration = Math.max(7, 26 - Math.min(scrollVelocity * .025, 19));
      document.querySelectorAll(".tape-row").forEach((tape) => {
        tape.style.animationDuration = `${marqueeDuration}s`;
      });
      scrollVelocity *= .65;
      scrollFrame = 0;
    });
  }, { passive: true });

  if (!reduced.matches) {
    setTimeout(() => {
      if (!document.hidden) burst(innerWidth * .77, innerHeight * .27, 24);
    }, 500);
  }
})();
