(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const go = (v) => { const p = v.play(); if (p) p.catch(() => {}); };

  // Looping clips play only while on screen.
  const loops = $$("video[data-loop]");
  if (calm) loops.forEach((v) => { v.controls = true; });
  else {
    const seen = new IntersectionObserver((list) => list.forEach((e) => {
      e.target.dataset.on = e.isIntersecting ? "1" : "";
      e.isIntersecting ? go(e.target) : e.target.pause();
    }), { threshold: .15 });
    loops.forEach((v) => seen.observe(v));
  }

  // The red button plays a real recorded collapse, then puts the tower back.
  const tower = $("#tower"), boom = $("#boom"), label = $("b", boom), status = $("#status"), drop = $(".drop");
  let state = "ready", shaken = false;
  const set = (s, text, message) => { state = s; label.textContent = text; status.textContent = message; boom.setAttribute("aria-disabled", String(s === "busy")); };
  boom.addEventListener("click", () => {
    if (state === "busy") return;
    if (state === "done") { tower.currentTime = 0; tower.pause(); set("ready", "PUSH", "Good as new. The insurance company has questions."); return; }
    shaken = false; set("busy", "PUSH", "Fire in the hole."); go(tower);
  });
  tower.addEventListener("timeupdate", () => {
    if (!shaken && tower.currentTime > 1 && state === "busy") {
      shaken = true; drop.classList.add("shake"); status.textContent = "Three bombs. One building. No regrets.";
      setTimeout(() => drop.classList.remove("shake"), 600);
    }
  });
  tower.addEventListener("ended", () => set("done", "AGAIN", "Clean drop. Want your building back?"));

  // Machine picker.
  const machines = {
    excavator: ["Excavator", "Opens walls one bite at a time. Perfect for having a look inside before you commit.", "The excavator works at the corner of a brick building as it bursts apart."],
    crane: ["Crane", "One very heavy ball on a very long cable. No small talk.", "The crane stands in front of a collapsed building."],
    bulldozer: ["Bulldozer", "Pushes through anything that is still arguing. Then parks on top of it.", "The bulldozer pushes through the ground floor of a brick building."]
  };
  const cab = $("#cab"), video = $("video", cab);
  $$("[data-machine]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.machine, m = machines[id];
    $$("[data-machine]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    $("h3", cab).textContent = m[0]; $("p", cab).textContent = m[1]; video.setAttribute("aria-label", m[2]);
    video.poster = `media/${id}-poster.webp`; video.src = `media/${id}.mp4`;
    if (!calm) go(video);
  }));

  // Trailer and photos.
  const film = $("#film"), trailer = $("video", film), photo = $("#photo"), big = $("img", photo);
  $$("[data-film]").forEach((b) => b.addEventListener("click", () => { film.showModal(); trailer.currentTime = 0; go(trailer); }));
  film.addEventListener("close", () => trailer.pause());
  $$(".shots button").forEach((b) => b.addEventListener("click", () => { const i = $("img", b); big.src = i.src; big.alt = i.alt; photo.showModal(); }));
  [film, photo].forEach((d) => d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("button")) d.close(); }));
})();
