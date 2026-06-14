/* =======================================================
   Dumpling Fortune — engine
   ======================================================= */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const regulars = DUMPLINGS; // all 9 are squeezable (amber included)
  const golden = DUMPLINGS.find((d) => d.color === "golden"); // amber = legendary climax
  const TOTAL = DUMPLINGS.length; // 9

  let squeezed = 0;
  let currentIdx = -1; // index into `regulars` currently revealed
  let typeTimer = null; // active typewriter interval
  let muted = false;    // sound is always on (kept so audio guards work)

  /* Image helpers based on each dumpling's `img` palette name (set in content.js).
     closed dumpling  -> images/d-<img>.png
     opened dumpling  -> images/open-<img>.png  (scroll in the middle) */
  const closedSrc = (d) => "images/d-" + (d.img || d.color) + ".png";
  const openedSrc = (d) => "images/open-" + (d.img || d.color) + ".png";

  /* Where each of the 9 dumplings sits inside the landing big-basket image.
     Values are % of the stage; dumplings are anchored bottom-center.
     w = dumpling width as % of stage width. */
  const LAYOUT_BIG = [
    { x: 29, y: 40, w: 17 }, { x: 45, y: 40, w: 17 }, { x: 60, y: 42, w: 16 },
    { x: 22, y: 55, w: 18 }, { x: 44, y: 57, w: 19 }, { x: 65, y: 55, w: 17 },
    { x: 28, y: 70, w: 18 }, { x: 45, y: 76, w: 19 }, { x: 62, y: 69, w: 18 },
  ];

  /* ---------- sound ---------- */
  let audioCtx = null;
  function ctx() {
    if (!audioCtx) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch (e) { audioCtx = null; }
    }
    return audioCtx;
  }
  // synthesized "squish / pop" — no audio file needed
  function playSquish() {
    if (muted) return;
    const ac = ctx(); if (!ac) return;
    const t = ac.currentTime;
    // pitch-down body
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(150, t + 0.18);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(g).connect(ac.destination);
    osc.start(t); osc.stop(t + 0.24);
    // little "pop" tail
    const o2 = ac.createOscillator();
    const g2 = ac.createGain();
    o2.type = "triangle";
    o2.frequency.setValueAtTime(900, t + 0.16);
    o2.frequency.exponentialRampToValueAtTime(420, t + 0.27);
    g2.gain.setValueAtTime(0.0001, t + 0.16);
    g2.gain.exponentialRampToValueAtTime(0.18, t + 0.18);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o2.connect(g2).connect(ac.destination);
    o2.start(t + 0.16); o2.stop(t + 0.32);
  }

  // deep "boom" (like a dumpling plopping into water) for the pop-up intro
  function playBoom() {
    if (muted) return;
    const ac = ctx(); if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(46, t + 0.28);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    osc.connect(g).connect(ac.destination);
    osc.start(t); osc.stop(t + 0.42);
    // tiny watery "plip" on top
    const o2 = ac.createOscillator();
    const g2 = ac.createGain();
    o2.type = "sine";
    o2.frequency.setValueAtTime(1100, t);
    o2.frequency.exponentialRampToValueAtTime(500, t + 0.09);
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o2.connect(g2).connect(ac.destination);
    o2.start(t); o2.stop(t + 0.14);
  }

  // play the "Happy Birthday" melody with soft bell tones; calls onEnd when done
  function playBirthday(onEnd) {
    const ac = ctx();
    if (muted || !ac) { if (onEnd) setTimeout(onEnd, 100); return; }
    const N = { G3:196, A3:220, Bb3:233.08, B3:246.94, C4:261.63, D4:293.66,
                Eb4:311.13, E4:329.63, F4:349.23, G4:392, A4:440 };
    // (note, beats) — classic Happy Birthday in C
    const beat = 0.42;
    const tune = [
      ["C4",.75],["C4",.25],["D4",1],["C4",1],["F4",1],["E4",2],
      ["C4",.75],["C4",.25],["D4",1],["C4",1],["G4",1],["F4",2],
      ["C4",.75],["C4",.25],["C5",1],["A4",1],["F4",1],["E4",1],["D4",2],
      ["Bb4",.75],["Bb4",.25],["A4",1],["F4",1],["G4",1],["F4",3],
    ];
    N.C5 = 523.25; N.Bb4 = 466.16;
    let t = ac.currentTime + 0.1;
    tune.forEach(([note, beats]) => {
      const dur = beats * beat;
      const f = N[note]; if (f) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.22, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
        o.connect(g).connect(ac.destination);
        o.start(t); o.stop(t + dur);
      }
      t += dur;
    });
    const totalMs = (t - ac.currentTime) * 1000;
    if (onEnd) setTimeout(onEnd, totalMs + 200);
  }

  // gentle sparkling melody for the golden moment — synthesized, loops softly.
  // (no audio file needed; coded like the birthday tune)
  let goldenLoop = null;
  function playGoldenMusic() {
    const ac = ctx();
    if (muted || !ac || goldenLoop) return;
    const N = { E4:329.63, Gs4:415.30, A4:440, B4:493.88, Cs5:554.37,
                D5:587.33, E5:659.25, Fs5:739.99, A5:880 };
    // a soft, dreamy arpeggio phrase (note, beats)
    const beat = 0.34;
    const phrase = [
      ["A4",1],["Cs5",1],["E5",1],["A5",1],["Fs5",1],["E5",1],
      ["Cs5",1],["E5",1],["D5",1],["B4",1],["Gs4",1],["B4",1],
    ];
    function bar() {
      const ac2 = ctx(); if (!ac2 || muted) return;
      let t = ac2.currentTime + 0.05;
      phrase.forEach(([note, beats]) => {
        const dur = beats * beat;
        const f = N[note];
        if (f) {
          const o = ac2.createOscillator(), g = ac2.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.14, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.9);
          o.connect(g).connect(ac2.destination);
          o.start(t); o.stop(t + dur);
        }
        t += dur;
      });
    }
    bar();
    const barMs = phrase.reduce((s, [, b]) => s + b, 0) * beat * 1000;
    goldenLoop = setInterval(bar, barMs);
  }
  function stopGoldenMusic() {
    if (goldenLoop) { clearInterval(goldenLoop); goldenLoop = null; }
  }

  /* ---------- helpers ---------- */
  function dumplingImg(d, cls) {
    // returns an <img> of the closed dumpling (d-<img>.png)
    const img = document.createElement("img");
    img.src = closedSrc(d);
    img.alt = d.name;
    if (cls) img.className = cls;
    return img;
  }

  function buildStars() {
    const host = $("stars");
    let html = "";
    for (let i = 0; i < 70; i++) {
      const s = (Math.random() * 2.5 + 1).toFixed(1);
      html += `<span style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;width:${s}px;height:${s}px;animation-delay:${(Math.random() * 3).toFixed(1)}s"></span>`;
    }
    host.innerHTML = html;
  }

  function floatHearts(n) {
    const layer = $("fxLayer");
    const set = ["💜", "💗", "🩷", "✨", "💛"];
    for (let i = 0; i < n; i++) {
      const el = document.createElement("span");
      el.className = "fx";
      el.textContent = set[Math.floor(Math.random() * set.length)];
      el.style.left = (Math.random() * 100) + "%";
      el.style.bottom = "-30px";
      el.style.fontSize = (Math.random() * 0.8 + 0.9) + "rem";
      const dur = (Math.random() * 2 + 3).toFixed(1);
      el.style.animationDuration = dur + "s";
      layer.appendChild(el);
      setTimeout(() => el.remove(), dur * 1000);
    }
  }

  function confettiBurst() {
    const layer = $("fxLayer");
    const colors = ["#ff8fc7", "#ffe066", "#9bd67e", "#9fe3ff", "#c79bff", "#ff9d7a"];
    for (let i = 0; i < 60; i++) {
      const p = document.createElement("span");
      p.className = "confetti-piece";
      p.style.left = (Math.random() * 100) + "%";
      p.style.top = "-20px";
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      const dur = (Math.random() * 1.5 + 1.8).toFixed(1);
      p.style.animationDuration = dur + "s";
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(p);
      setTimeout(() => p.remove(), dur * 1000);
    }
  }

  function showScene(id) {
    document.querySelectorAll(".scene").forEach((s) => s.classList.remove("active"));
    $(id).classList.add("active");
    window.scrollTo(0, 0);
  }

  function updateProgress() {
    const pct = Math.round((squeezed / TOTAL) * 100);
    $("progressFill").style.width = pct + "%";
    $("progressLabel").textContent = pct + "%";
  }

  /* place one dumpling button on a basket stage */
  function placeDumpling(host, d, pos, opts) {
    const btn = document.createElement("button");
    btn.className = "dumpling" + (opts && opts.idle ? " idle" : "");
    btn.style.left = pos.x + "%";
    btn.style.top = pos.y + "%";
    btn.style.width = pos.w + "%";
    btn.setAttribute("aria-label", (opts && opts.squeeze ? "Squeeze " : "") + d.name);
    const img = document.createElement("img");
    img.src = closedSrc(d);
    img.alt = d.name;
    btn.appendChild(img);
    host.appendChild(btn);
    return btn;
  }

  /* ---------- landing basket: all 9 dumplings, gently shaking; squish on click ---------- */
  function buildLanding() {
    const host = $("landingDumplings");
    if (!host) return;
    host.innerHTML = "";
    DUMPLINGS.forEach((d, i) => {
      const btn = placeDumpling(host, d, LAYOUT_BIG[i], { idle: true });
      btn.addEventListener("click", () => {
        // show this dumpling's story dialog above the basket
        const bubble = $("basketDialog");
        if (bubble) {
          bubble.textContent = d.dialog || d.name;
          bubble.classList.remove("pop");
          void bubble.offsetWidth;
          bubble.classList.add("pop");
        }
        if (btn.classList.contains("squeezing")) return;
        playSquish();
        floatHearts(5);
        btn.classList.remove("idle");
        btn.classList.add("squeezing");
        setTimeout(() => {
          btn.classList.remove("squeezing");
          btn.classList.add("idle");
        }, 500);
      });
    });
  }

  /* ---------- steamer: 3x3 grid, one dumpling per little tray ----------
     Each cell = small-basket.png tray + the dumpling sitting on it.
     All 9 (including amber) are squeezable; the legendary letter plays after the last. */
  function buildSteamer() {
    const host = $("steamerGrid");
    host.innerHTML = "";
    DUMPLINGS.forEach((d, i) => {
      const tray = document.createElement("button");
      tray.className = "tray pre-pop"; // dumpling hidden until the pop-up intro
      tray.setAttribute("aria-label", "Squeeze " + d.name);

      const base = document.createElement("img");
      base.className = "tray-base";
      base.src = "images/tray.png";
      base.alt = "";
      tray.appendChild(base);

      const dWrap = document.createElement("span");
      dWrap.className = "dumpling";
      const img = document.createElement("img");
      img.src = closedSrc(d);
      img.alt = d.name;
      dWrap.appendChild(img);
      tray.appendChild(dWrap);

      tray.addEventListener("click", () => squeeze(d, i, tray));
      host.appendChild(tray);
    });
  }

  function squeeze(d, i, tray) {
    if (tray.classList.contains("done")) { openReveal(d, i); return; }
    playSquish();
    floatHearts(6);
    tray.classList.add("squeezing");
    setTimeout(() => {
      tray.classList.remove("squeezing");
      tray.classList.add("done");
      if (!tray.dataset.counted) {
        tray.dataset.counted = "1";
        squeezed++;
        updateProgress();
      }
      openReveal(d, i);
    }, 500);
  }

  /* ---------- reveal ---------- */
  // type text into an element one character at a time, then call done()
  function typeWriter(el, text, speed, done) {
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
    el.innerHTML = "";
    el.classList.add("typing");
    let n = 0;
    typeTimer = setInterval(() => {
      // render progressively, turning \n into <br> so multi-line fortunes wrap
      const slice = text.slice(0, ++n);
      el.innerHTML = slice.replace(/\n/g, "<br>");
      if (n >= text.length) {
        clearInterval(typeTimer); typeTimer = null;
        el.classList.remove("typing");
        if (done) done();
      }
    }, speed);
  }

  function openReveal(d, i) {
    currentIdx = i;
    const wrap = $("openedWrap");
    const useFallback = !(d.img || d.color); // all 9 have open-<img>.png now

    // reset
    wrap.className = "opened-wrap" + (useFallback ? " use-fallback" : "");

    // header + "Fortune" label above the picture (appear with the dumpling)
    const headerEl = $("scrollTheme");
    const labelEl = $("fortuneLabel");
    headerEl.textContent = "";
    headerEl.classList.remove("show");
    labelEl.classList.remove("show");

    // the fortune content is typed onto the scroll
    const fortuneEl = useFallback ? $("scrollFortuneFb") : $("scrollFortune");
    fortuneEl.textContent = "";

    if (!useFallback) {
      // restart the crack-open animation
      const img = $("openedImg");
      img.style.animation = "none";
      img.src = openedSrc(d);
      img.alt = d.name + " opened";
      void img.offsetWidth; // reflow to replay animation
      img.style.animation = "";
    }

    showScene("scene-reveal");

    // sequence: dumpling cracks open, header+label fade in, fortune writes like a spell,
    // then after a 1s pause it auto-advances to the memory page.
    const openDelay = useFallback ? 350 : 850;
    setTimeout(() => {
      headerEl.textContent = d.theme;
      headerEl.classList.add("show");
      labelEl.classList.add("show");
      typeWriter(fortuneEl, d.fortune, 38, () => {
        if (d.special === "confetti") confettiBurst();
        if (d.special === "predictions") floatHearts(10);
        // all of the message is shown -> wait 1s, then go to the memory
        setTimeout(showMemory, 2000);
      });
    }, openDelay);
  }

  /* "View Memory" → show the photo frame with a bouncing dumpling */
  function showMemory() {
    const d = DUMPLINGS[currentIdx];
    // memory photo is named by the dumpling's color, e.g. memory-jade.png
    $("memoryPhoto").src = "images/memory-" + (d.img || d.color) + ".png";
    $("memoryPhoto").alt = "A memory: " + d.name;
    $("memoryDumplingImg").src = closedSrc(d);
    $("memoryDumplingImg").alt = d.name;
    $("memoryCaption").textContent = d.caption || "";
    $("memoryBackBtn").textContent = "Back to steamer";
    showScene("scene-memory");
  }

  function leaveMemory() { afterReveal(); }

  /* leaving a memory: once all 9 squeezed, play the legendary climax; else back to steamer */
  function afterReveal() {
    if (squeezed >= regulars.length) {
      goGolden();
    } else {
      showScene("scene-steamer");
    }
  }

  /* ---------- golden ---------- */
  function goGolden() {
    showScene("scene-golden");
    $("letterWrap").classList.remove("show");
    floatHearts(8);
  }

  function openGolden() {
    playGoldenMusic();
    floatHearts(14);
    const body = $("letterBody");
    body.innerHTML = "";
    $("toFinaleBtn").classList.add("hidden"); // hide squish dumpling until letter is done
    $("letterWrap").classList.add("show");
    if (squeezed < TOTAL) { squeezed = TOTAL; updateProgress(); }

    // type the letter paragraph by paragraph (spell style), then reveal the squish dumpling
    const paras = golden.letter || [];
    let pi = 0;
    function typeNext() {
      if (pi >= paras.length) {
        $("toFinaleBtn").classList.remove("hidden");
        return;
      }
      const p = document.createElement("p");
      body.appendChild(p);
      typeWriter(p, paras[pi], 32, () => { pi++; setTimeout(typeNext, 350); });
    }
    typeNext();
  }

  /* ---------- final scene: golden memory photo + clickable golden dumpling ---------- */
  function goFinale() {
    $("letterWrap").classList.remove("show");
    $("goldfinalMsg").classList.remove("show");
    $("goldfinalMsg").textContent = "";
    showScene("scene-finale");
    floatHearts(12);
  }

  // clicking the golden dumpling: it squishes + jumps, photo stays still, message appears.
  // SECRET: 29 squishes (her birthday!) unlocks the birthday cake.
  let squishCount = 0;
  let cakeUnlocked = false;
  function lastSquish() {
    playSquish();
    confettiBurst();
    floatHearts(24);
    const dump = $("lastSquishBtn");
    dump.classList.remove("squishing");
    void dump.offsetWidth;          // reflow so the squish+jump replays
    dump.classList.add("squishing");
    const hint = $("goldfinalHint");
    if (hint) hint.classList.add("gone");  // hide the helper once she squishes
    const msg = $("goldfinalMsg");
    msg.textContent = (typeof UI !== "undefined" && UI.finalMessage) || "Happy 6 month, my baby 💜";
    msg.classList.add("show");

    squishCount++;
    if (squishCount >= 29 && !cakeUnlocked) {
      cakeUnlocked = true;
      setTimeout(unlockCake, 600);
    }
  }

  /* the birthday surprise: cake appears, song plays twice, candle blows out,
     then the birthday card flies in */
  function unlockCake() {
    stopGoldenMusic();                  // stop the golden loop so songs don't overlap
    const overlay = $("cakeOverlay");
    const flame = $("cakeFlame");
    const card = $("bdcard");
    const replay = $("cakeReplayBtn");
    flame.classList.remove("out");      // make sure it's lit
    card.classList.remove("fly");       // card hidden until the song ends
    replay.classList.remove("show");    // replay hidden until the card pops in
    overlay.classList.add("show");
    floatHearts(30);
    // cake pops in, then sing the song twice; after the 2nd, blow out + reveal card
    setTimeout(() => {
      playBirthday(() => {              // first time through
        playBirthday(() => {           // second time through
          flame.classList.add("out");  // flame extinguishes + smoke rises
          floatHearts(20);
          setTimeout(() => {
            card.classList.add("fly");        // card flies in
            setTimeout(() => replay.classList.add("show"), 600); // then the replay button
          }, 500);
        });
      });
    }, 1100);
  }

  function replayAll() {
    location.reload();
  }

  /* ---------- steamer intro: tag flies in/out, then dumplings pop up ---------- */
  function runSteamerIntro() {
    showScene("scene-steamer");
    const trays = [...document.querySelectorAll("#steamerGrid .tray")];

    // play the flying tag
    const intro = $("tagIntro");
    intro.classList.remove("hidden");
    void intro.offsetWidth;        // reflow so the animation can replay
    intro.classList.add("play");

    // after the tag flies out, pop each dumpling one by one with a boom
    const POP_AT = 2400;           // tag has flown out around here
    const STEP = 110;              // gap between pops (50% faster)
    setTimeout(() => {
      intro.classList.remove("play");
      intro.classList.add("hidden");
      trays.forEach((tray, idx) => {
        setTimeout(() => {
          tray.classList.remove("pre-pop");
          tray.classList.add("pop");
          playBoom();
          // hand back to normal idle wobble once the pop finishes
          setTimeout(() => tray.classList.remove("pop"), 300);
        }, idx * STEP);
      });
    }, POP_AT);
  }

  /* ---------- wire up ---------- */
  // fill every fixed on-screen string from the UI object in content.js
  function populateText() {
    const u = (typeof UI !== "undefined") ? UI : {};
    const set = (id, text) => { const el = $(id); if (el && text != null) el.textContent = text; };
    const html = (id, text) => { const el = $(id); if (el && text != null) el.innerHTML = text; };

    if (u.pageTitle) document.title = u.pageTitle;

    // landing
    html("logoText", u.logoLine1 && u.logoLine2
      ? '<span class="brand-bun">🥟</span>' + u.logoLine1 + '<br /><span>' + u.logoLine2 + '</span> <em>✨</em>'
      : null);
    if (u.tagline) html("tagline", u.tagline.replace(/\n/g, "<br />"));
    set("startBtn", u.startButton);
    set("basketDialog", u.basketDialog);

    // steamer
    set("steamerTitle", u.steamerTitle);
    set("steamerInstruction", u.steamerInstruction);

    // fortune
    set("fortuneLabel", u.fortuneLabel);

    // memory
    set("memoryBackBtn", u.memoryBackButton);

    // golden / legendary
    set("goldenTitle", u.goldenTitle);
    set("goldenSub", u.goldenSub);
    set("openGoldenBtn", u.goldenOpenButton);
    set("letterHeading", u.letterHeading);
    set("goldenSquishLabel", u.goldenSquishLabel);

    // final card
    set("cardHeading", u.cardHeading);
    if (Array.isArray(u.cardMessage)) html("cardText", u.cardMessage.join("<br/>"));
  }

  function init() {
    populateText();
    buildStars();
    buildLanding();
    buildSteamer();
    updateProgress();

    $("startBtn").addEventListener("click", () => {
      ctx(); // unlock audio on first gesture
      runSteamerIntro();
    });
    $("memoryBackBtn").addEventListener("click", leaveMemory);
    $("openGoldenBtn").addEventListener("click", openGolden);
    $("toFinaleBtn").addEventListener("click", goFinale);
    $("lastSquishBtn").addEventListener("click", lastSquish);
    $("replayBtn").addEventListener("click", replayAll);
    $("cakeReplayBtn").addEventListener("click", replayAll);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
