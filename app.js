/* app.js — O motor do site inteiro. Para adicionar lembranças, edite só o data.js. */
(function () {
  const D = window.DATA,
    $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const el = (t, c, h) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (h != null) e.innerHTML = h;
    return e;
  };
  const esc = (s) =>
    String(s).replace(
      /[&<>]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c],
    );
  const fmt = (s) => {
    s = Math.floor(s || 0);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };
  const nm = (k) => D.names[k] || k;
  const show = (id) => {
    $$(".screen").forEach((s) => s.classList.toggle("on", s.id === id));
  };
  function toast(t) {
    const x = $("#toast");
    x.textContent = t;
    x.classList.add("on");
    setTimeout(() => x.classList.remove("on"), 2200);
  }

  /* ---------- efeitos: bolhas e brilhos ---------- */
  const fx = $("#fx");
  setInterval(() => {
    if (fx.children.length > 14) return;
    const b = el("i", "bub"),
      s = 14 + Math.random() * 50;
    b.style.cssText = `width:${s}px;height:${s}px;left:${Math.random() * 100}%;animation-duration:${9 + Math.random() * 10}s`;
    b.onanimationend = () => b.remove();
    fx.appendChild(b);
  }, 1100);
  function spark(
    x,
    y,
    n = 18,
    cols = ["#ff7eb6", "#2fbf8a", "#f3d27a", "#fff"],
  ) {
    for (let i = 0; i < n; i++) {
      const s = el("b", "sp"),
        a = Math.random() * 6.28,
        d = 40 + Math.random() * 110;
      s.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
      s.onanimationend = () => s.remove();
      document.body.appendChild(s);
    }
  }

  /* ---------- música de fundo ---------- */
  const mus = new Audio();
  mus.loop = true;
  let musOn = true,
    curKey = null,
    voice = false,
    vt;
  function setVol() {
    mus.volume = mus._v || 0.12;
  }
  /* a música PAUSA quando um áudio abre e VOLTA quando ele termina/pausa */
  function syncMus(now) {
    clearTimeout(vt);
    const f = () => {
      if (musOn && !voice && curKey) mus.play().catch(() => {});
      else mus.pause();
    };
    now ? f() : (vt = setTimeout(f, 250));
  }
  function voiceOn() {
    voice = true;
    clearTimeout(vt);
    mus.pause();
  }
  function voiceOff() {
    voice = false;
    syncMus();
  }
  function music(key) {
    const t = D.music[key];
    if (!t) {
      curKey = null;
      mus.pause();
      return;
    }
    if (curKey !== key) {
      curKey = key;
      mus.src = t.src;
      mus._v = t.volume ?? 0.12;
    }
    setVol();
    syncMus(true);
  }
  $("#musicBtn").onclick = (e) => {
    musOn = !musOn;
    e.currentTarget.classList.toggle("off", !musOn);
    syncMus(true);
  };

  /* ---------- abertura ---------- */
  $("#tTitle").textContent = D.title;
  $("#tSub").textContent = D.subtitle;
  $("#openBtn").textContent = D.openButton;
  $("#hubTitle").textContent = D.hubTitle;
  $("#bigBubble").onclick = (e) => {
    const b = e.currentTarget,
      r = b.getBoundingClientRect();
    const cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    spark(cx, cy, 44);
    b.classList.add("pop");
    [0, 300].forEach((dl, k) =>
      setTimeout(
        () => {
          const g = el("i", "pring");
          g.style.cssText =
            `left:${cx}px;top:${cy}px;width:${r.width}px;height:${r.width}px` +
            (k ? ";border-color:rgba(160,235,210,.95)" : "");
          document.body.appendChild(g);
          setTimeout(() => g.remove(), 2400);
        },
        650 + dl * 3,
      ),
    );
    for (let k = 0; k < 26; k++)
      setTimeout(() => {
        const a = Math.random() * 6.283,
          d = r.width * (0.45 + Math.random() * 0.55),
          z = 8 + Math.random() * 16,
          g = el("i", "pdrop");
        g.style.cssText = `left:${cx + Math.cos(a) * r.width * 0.45}px;top:${cy + Math.sin(a) * r.width * 0.45}px;width:${z}px;height:${z}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
        document.body.appendChild(g);
        setTimeout(() => g.remove(), 2600);
      }, 650);
    chime(523, 0.3, 0.07);
    setTimeout(() => chime(784, 0.4, 0.06), 120);
    setTimeout(() => {
      b.remove();
      $("#title").classList.remove("hide");
    }, 2200);
    $("#musicBtn").classList.remove("hide");
    music(D.musicByScreen.hub);
  };
  $("#openBtn").onclick = () => {
    buildHub();
    show("hub");
  };

  /* ---------- menu (hub) ---------- */
  // Progresso do WhatsApp: permanece apenas enquanto o site estiver aberto.
  const done = new Set();
  const chapterProgress = new Map();
  let ci = 0;

  function saveChapterProgress() {
    if (!E.ch) return;

    const id = E.ch.id;
    const reached = Math.max(chapterProgress.get(id) || 0, E.i);

    chapterProgress.set(id, reached);

    if (reached >= E.seq.length) {
      done.add(id);
    }
  }
  setInterval(() => {
    const c = D.carinhos;
    if (!c.length) return;
    const p = $("#carinho");
    p.style.opacity = 0;
    setTimeout(() => {
      p.textContent = c[ci++ % c.length];
      p.style.opacity = 1;
    }, 800);
  }, 6500);
  const ALBUM_SEEN_KEY = "muel16_album_items_seen";
  const NOTES_SEEN_KEY = "muel16_notes_seen";

  function loadSeen(key) {
    try {
      return new Set(JSON.parse(localStorage.getItem(key) || "[]"));
    } catch (e) {
      return new Set();
    }
  }

  const albumSeen = loadSeen(ALBUM_SEEN_KEY);
  const notesSeen = loadSeen(NOTES_SEEN_KEY);

  // Áudios do WhatsApp ouvidos até o fim: ficam salvos no navegador.
  const HEARD_AUDIOS_KEY = "muel16_heard_audios";
  const heardAudios = loadSeen(HEARD_AUDIOS_KEY);

  // Vídeos do chat e do álbum assistidos até o fim: também ficam salvos.
  const WATCHED_VIDEOS_KEY = "muel16_watched_videos";
  const watchedVideos = loadSeen(WATCHED_VIDEOS_KEY);
  const ALBUM_VIDEOS_KEY = "muel16_album_videos_watched";
  const albumVideosWatched = loadSeen(ALBUM_VIDEOS_KEY);

  const isAlbumVideo = (a) =>
    a.type === "video" || /\.(mp4|webm|mov)$/i.test(a.src || "");

  // Só conta se o vídeo foi assistido em sequência até o fim (pular não vale).
  function trackFullWatch(v, onFull) {
    let playedUntil = 0;

    v.addEventListener("timeupdate", () => {
      if (
        !v.paused &&
        v.currentTime >= playedUntil - 0.1 &&
        v.currentTime <= playedUntil + 1.5
      ) {
        playedUntil = Math.max(playedUntil, v.currentTime);
      }
    });

    v.addEventListener("ended", () => {
      if (
        Number.isFinite(v.duration) &&
        v.duration > 0 &&
        playedUntil >= v.duration - 1.5
      ) {
        onFull();
      }
    });
  }

  function saveSeen(key, set) {
    try {
      localStorage.setItem(key, JSON.stringify([...set]));
    } catch (e) {}
  }

  function markAlbumSeen(index) {
    albumSeen.add(String(index));
    saveSeen(ALBUM_SEEN_KEY, albumSeen);
  }

  function markNoteSeen(index) {
    notesSeen.add(String(index));
    saveSeen(NOTES_SEEN_KEY, notesSeen);
  }

  function missingRequirements() {
    const chaptersComplete =
      D.chapters.length > 0 &&
      D.chapters.every((c) => {
        const completed = done.has(c.id);

        const mediaComplete = c.items.every((item, index) => {
          const id = `${c.id}_${index}`;

          if (item.type === "audio") return heardAudios.has(id);
          if (item.type === "video") return watchedVideos.has(id);

          return true;
        });

        return completed && mediaComplete;
      });

    const album = D.album || [];
    const albumComplete =
      album.length === 0 ||
      album.every((a, i) =>
        isAlbumVideo(a)
          ? albumVideosWatched.has(String(i))
          : albumSeen.has(String(i)),
      );
    const notes = D.cartinhas || [];
    const notesComplete =
      notes.length > 0 && notes.every((_, i) => notesSeen.has(String(i)));

    const missing = [];

    if (!chaptersComplete) missing.push("WhatsApp");
    if (!albumComplete) missing.push("Álbum");
    if (!notesComplete) missing.push("Cartinhas");

    return missing;
  }

  function canOpenFinal() {
    return missingRequirements().length === 0;
  }
  function notify(a) {
    document.querySelectorAll(".notif").forEach((n) => n.remove());
    const n = el(
      "div",
      "notif",
      `<span>💌</span><div><b>${esc(a[0])}</b><small>${esc(a[1])}</small></div>`,
    );
    document.body.appendChild(n);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => n.classList.add("on")),
    );
    setTimeout(() => {
      n.classList.remove("on");
      setTimeout(() => n.remove(), 600);
    }, 3800);
  }
  function buildHub() {
    const L = $("#chapters");
    L.innerHTML = "";

    D.chapters.forEach((c) => {
      const b = el(
        "button",
        "card" + (done.has(c.id) ? " ok" : ""),
        `<small>${esc(c.kicker || "")}</small><b>${esc(c.title)}</b><em>${esc(c.subtitle || "")}</em>`,
      );

      b.onclick = () => openChapter(c);
      L.appendChild(b);
    });

    const f = $("#finalBtn");
    const missing = missingRequirements();
    const open = missing.length === 0;

    f.classList.toggle("lock", !open);

    f.onclick = () => {
      if (canOpenFinal()) {
        openFinal();
      } else {
        notify([
          "Ainda não, Muel 💚",
          "Falta concluir: " +
            missingRequirements().join(", ") +
            ". O Fim espera por você ✦",
        ]);
      }
    };

    $("#carinho").textContent = D.carinhos[0] || "";
    music(D.musicByScreen.hub);
  }
  /* ---------- cartinhas ---------- */

  function renderNotes() {
    const grid = $("#notesGrid");
    grid.innerHTML = "";

    D.cartinhas.forEach((n, i) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "folded-letter";

      card.innerHTML = `
      <span class="letter-heart">♡</span>
      <span class="letter-title"></span>
      <span class="letter-hint">toque para abrir</span>
      <span class="letter-fold"></span>
    `;

      card.querySelector(".letter-title").textContent =
        n.title || "Uma cartinha";
      card.addEventListener("click", () => openNote(i));
      grid.appendChild(card);
    });
  }

  function openNote(index) {
    const n = D.cartinhas[index];
    markNoteSeen(index);

    $("#nFrom").textContent = "";
    $("#nTitle").textContent = n.title || "";
    $("#nText").textContent = n.text || "";

    $("#notesGrid").hidden = true;
    $("#noteReader").hidden = false;

    const paper = $("#noteReader .note");
    paper.classList.remove("note-opening");
    void paper.offsetWidth;
    paper.classList.add("note-opening");
  }

  function closeNoteReader() {
    $("#noteReader").hidden = true;
    $("#notesGrid").hidden = false;
  }

  $("#notesBtn").onclick = () => {
    if (!D.cartinhas.length) return toast("Nenhuma cartinha ainda");

    renderNotes();
    closeNoteReader();
    $("#notes").classList.add("on");
  };

  $("#nBack").onclick = closeNoteReader;
  $("#nClose").onclick = () => {
    $("#notes").classList.remove("on");
    buildHub();
  };

  /* ---------- player de áudio (usado no chat e no final) ---------- */
  const E = {
    seq: [],
    i: 0,
    paused: false,
    speed: 1,
    t: null,
    rem: 0,
    t0: 0,
    fn: null,
    nodes: [],
    wait: false,
    cur: null,
    ind: null,
    resumeAud: false,
  };
  function player(src, done) {
    const a = new Audio(src);
    a.preload = "metadata";

    const w = el("div", "pl"),
      bt = el("button", "pp2", "▶"),
      wv = el("div", "wv"),
      tm = el("span", "tm", "0:00");

    for (let k = 0; k < 30; k++) {
      const s = el("i");
      s.style.height = 25 + Math.abs(Math.sin(k * 1.7)) * 60 + "%";
      wv.appendChild(s);
    }

    w.append(bt, wv, tm);

    const bars = [...wv.children];

    let playedUntil = 0;

    const paint = () => {
      if (
        !a.paused &&
        a.currentTime >= playedUntil - 0.1 &&
        a.currentTime <= playedUntil + 1.5
      ) {
        playedUntil = Math.max(playedUntil, a.currentTime);
      }

      const p = a.duration ? a.currentTime / a.duration : 0;

      bars.forEach((b, k) => b.classList.toggle("on", k / bars.length < p));

      tm.textContent =
        fmt(a.currentTime) + " / " + (a.duration ? fmt(a.duration) : "--:--");
    };

    a.ontimeupdate = paint;
    a.onloadedmetadata = paint;

    a.onplay = () => {
      E.cur = a;
      a.playbackRate = E.speed;
      voiceOn();
      w.classList.add("playing");
      bt.textContent = "❚❚";
    };

    a.onpause = () => {
      voiceOff();
      w.classList.remove("playing");
      bt.textContent = "▶";
    };

    a.onended = () => {
      const fullyHeard =
        Number.isFinite(a.duration) &&
        a.duration > 0 &&
        playedUntil >= a.duration - 1.5;

      voiceOff();
      a.currentTime = 0;
      paint();

      if (fullyHeard && done) {
        done();
      }
    };

    a.onerror = () => {
      tm.textContent = "áudio não encontrado";
      w.classList.add("miss");
    };

    bt.onclick = () => {
      if (a.paused) {
        if (E.cur && E.cur !== a) E.cur.pause();
        a.play().catch(() => {});
      } else {
        a.pause();
      }
    };

    wv.onclick = (e) => {
      const r = wv.getBoundingClientRect();

      if (a.duration) {
        a.currentTime = (a.duration * (e.clientX - r.left)) / r.width;
      }
    };

    return { el: w, audio: a };
  }

  /* ---------- visualizador em tela cheia (fotos do chat e do álbum) ---------- */
  function lightbox(src, vid, onFull) {
    const o = el("div", "lbx"),
      x = el(vid ? "video" : "img"),
      c = el("button", "lbx-x", "✕");
    x.src = src;
    x.draggable = false;
    if (vid) {
      x.controls = true;
      x.playsInline = true;
      x.autoplay = true;
      if (onFull) trackFullWatch(x, onFull);
    } else
      x.onclick = (e) => {
        e.stopPropagation();
        o.classList.toggle("zoom");
      };
    const close = () => {
        if (vid) x.pause();
        o.remove();
        document.removeEventListener("keydown", esc2);
      },
      esc2 = (e) => {
        if (e.key === "Escape") close();
      };
    c.onclick = (e) => {
      e.stopPropagation();
      close();
    };
    o.onclick = (e) => {
      if (e.target === o) close();
    };
    document.addEventListener("keydown", esc2);
    o.append(x, c);
    document.body.appendChild(o);
  }
  /* ---------- motor do chat (pausável) ---------- */
  const msgs = $("#msgs");
  function stopAudio() {
    if (E.cur) {
      E.cur.pause();
      E.cur = null;
    }
  }

  /* ---------- linha do tempo e senha ---------- */

  const datePanel = $("#datePanel");
  const dateList = $("#dateList");
  const passwordModal = $("#passwordModal");
  const passwordForm = $("#passwordForm");
  const passwordInput = $("#datePassword");
  const passwordError = $("#passwordError");

  const SECRET_PASSWORD = "101224";
  const VISITED_KEY = "muel16_visited_dates";

  let visitedDates = new Set();
  let futureUnlocked = false;
  let passwordAttempts = 0;
  let passwordBlockedUntil = 0;
  let pendingDate = null;

  const FAVORITE_KEY = "muel16_chat_favorite";
  let favorite = null;
  let pendingFavorite = false;
  let lastTap = 0;
  let lastTapMessage = null;

  try {
    favorite = JSON.parse(localStorage.getItem(FAVORITE_KEY) || "null");
  } catch (e) {
    favorite = null;
  }

  function applyFavorite(node, idx) {
    const m = node.querySelector(".m");
    if (
      !m ||
      !favorite ||
      favorite.chapterId !== E.ch.id ||
      favorite.index !== idx
    )
      return;

    m.classList.add("saved");

    if (!m.querySelector(".saved-heart")) {
      m.appendChild(el("span", "saved-heart", "♥"));
    }
  }

  function setFavorite(node, idx) {
    const isSame =
      favorite && favorite.chapterId === E.ch.id && favorite.index === idx;

    if (isSame) {
      favorite = null;

      try {
        localStorage.removeItem(FAVORITE_KEY);
      } catch (e) {}

      document.querySelectorAll(".saved-heart").forEach((x) => x.remove());
      document
        .querySelectorAll(".m.saved")
        .forEach((x) => x.classList.remove("saved"));

      refreshDates();
      toast("Favorito removido 💗");
      return;
    }

    favorite = {
      chapterId: E.ch.id,
      index: idx,
    };

    try {
      localStorage.setItem(FAVORITE_KEY, JSON.stringify(favorite));
    } catch (e) {}

    document.querySelectorAll(".saved-heart").forEach((x) => x.remove());
    document
      .querySelectorAll(".m.saved")
      .forEach((x) => x.classList.remove("saved"));

    applyFavorite(node, idx);

    refreshDates();
    toast("Mensagem favoritada 💗");
  }

  function bindFavorite(node, idx) {
    const m = node.querySelector(".m");
    if (!m) return;

    let lastTap = 0;

    // Dois cliques no computador
    m.addEventListener("dblclick", (e) => {
      e.preventDefault();
      setFavorite(node, idx);
    });

    // Dois toques no celular
    m.addEventListener(
      "touchend",
      (e) => {
        const now = Date.now();

        if (now - lastTap < 400) {
          e.preventDefault();
          lastTap = 0;
          setFavorite(node, idx);
        } else {
          lastTap = now;
        }
      },
      { passive: false },
    );

    applyFavorite(node, idx);
  }

  function dateKey(d) {
    return `${d.dd}/${d.mes}/${d.yy}`;
  }

  function loadVisitedDates() {
    // O histórico permanece apenas na memória desta página.
  }

  function saveVisitedDates() {
    // Não salvar o histórico no navegador.
  }

  function getDates() {
    return E.seq
      .map((item, index) =>
        item.type === "dday"
          ? { ...item, idx: index, key: dateKey(item) }
          : null,
      )
      .filter(Boolean);
  }

  function markDateVisited(index) {
    const d = E.seq[index];
    if (!d || d.type !== "dday") return;

    visitedDates.add(`${E.ch.id}_${dateKey(d)}`);
    saveVisitedDates();
    refreshDates();
  }

  function isVisited(d) {
    return visitedDates.has(`${E.ch.id}_${d.key}`);
  }

  function refreshDates() {
    if (!dateList || !E.seq || !E.ch) return;

    const dates = getDates();
    const currentDate = [...E.nodes]
      .reverse()
      .map((n) => E.seq[n.idx])
      .find((item) => item && item.type === "dday");

    dateList.innerHTML = "";

    const favoriteBtn = $("#favoriteReturn");

    if (favoriteBtn) {
      favoriteBtn.hidden = !favorite || favorite.chapterId !== E.ch.id;
    }

    dates.forEach((d) => {
      const visited = isVisited(d);
      const locked = !visited && !futureUnlocked;
      const current =
        currentDate &&
        currentDate.dd === d.dd &&
        currentDate.mes === d.mes &&
        currentDate.yy === d.yy;

      const b = el(
        "button",
        "date-option" + (current ? " current" : "") + (locked ? " locked" : ""),
      );

      b.innerHTML = `
      <span class="date-option-name">${d.dd} de ${d.mes} de ${d.yy}</span>
      <span class="date-option-mark">${locked ? "🔒" : current ? "♥" : "♡"}</span>
    `;

      b.onclick = () => {
        if (locked) {
          pendingDate = d;
          pendingFavorite = false;
          openPassword();
        } else {
          jumpToDate(d);
        }
      };

      dateList.appendChild(b);
    });
  }

  function openPassword() {
    passwordInput.value = "";
    passwordError.textContent = "";
    passwordModal.hidden = false;
    setTimeout(() => passwordInput.focus(), 100);
  }

  function closePassword() {
    passwordModal.hidden = true;
    pendingDate = null;
    pendingFavorite = false;
  }

  $("#passwordClose").onclick = closePassword;

  passwordForm.onsubmit = (e) => {
    e.preventDefault();

    if (Date.now() < passwordBlockedUntil) {
      const seconds = Math.ceil((passwordBlockedUntil - Date.now()) / 1000);
      passwordError.textContent = `Espere ${seconds} segundos para tentar novamente.`;
      return;
    }

    if (passwordInput.value === SECRET_PASSWORD) {
      const target = pendingDate;
      const restoreFavorite = pendingFavorite;

      futureUnlocked = true;
      passwordAttempts = 0;
      passwordModal.hidden = true;
      pendingDate = null;
      pendingFavorite = false;

      refreshDates();

      if (restoreFavorite) {
        restoreFavoriteNow();
      } else if (target) {
        jumpToDate(target);
      }

      return;
    }

    passwordAttempts++;
    passwordInput.value = "";

    if (passwordAttempts >= 3) {
      passwordBlockedUntil = Date.now() + 2 * 60 * 1000;
      passwordAttempts = 0;
      passwordError.textContent =
        "Ops! Muitas tentativas. Tente novamente em 2 minutos. 💗";
    } else {
      passwordError.textContent = `Senha incorreta. Restam ${3 - passwordAttempts} tentativas.`;
    }
  };

  function returnToFavorite() {
    if (!favorite || !E.ch || favorite.chapterId !== E.ch.id) return;

    const idx = favorite.index;
    if (!Number.isInteger(idx) || idx < 0 || idx >= E.seq.length) return;

    restoreFavoriteNow();
  }

  // O favorito só é restaurado quando este botão é apertado.
  const favoriteReturn = $("#favoriteReturn");

  if (favoriteReturn) {
    favoriteReturn.onclick = returnToFavorite;
  }

  function restoreFavoriteNow() {
    if (!favorite || !E.ch) return;

    const idx = favorite.index;

    stopAudio();

    E.wait = false;
    E.busy = false;
    E.done = false;
    E.restoring = true;

    // Reconstrói o histórico até a mensagem salva.
    E.seq = E.ch.items.map((x) => ({ ...x }));

    // A escolha inicial já foi feita para que o histórico possa ser reconstruído.
    const choice = E.seq.find((x) => x.type === "choice");

    if (choice && !choice.chosen) {
      const option =
        choice.options.find((x) => x.action === "start") || choice.options[0];
      if (option) choice.chosen = option.label;
    }

    msgs.innerHTML = "";
    E.nodes = [];

    msgs.appendChild(
      el(
        "div",
        "hint",
        "Toque em “Próxima” para ir lendo.<br>Segure o botão para avançar mais rápido ✦",
      ),
    );

    for (let i = 0; i <= idx; i++) {
      render(E.seq[i], i);
    }

    E.i = idx + 1;
    E.wait = false;
    E.busy = false;
    E.restoring = false;

    // Voltar por uma mensagem favoritada conta as mensagens até ela como lidas.
    saveChapterProgress();

    const savedNode = E.nodes.find((n) => n.idx === idx);

    if (savedNode) {
      savedNode.node.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }

    refreshDates();
    datePanel.hidden = true;
  }

  function jumpToDate(d) {
    stopAudio();
    E.wait = false;
    E.busy = false;
    E.done = false;

    const existing = E.nodes.find((n) => n.idx === d.idx);

    if (existing) {
      // A data já apareceu: apenas volta visualmente até ela.
      existing.node.scrollIntoView({ behavior: "smooth", block: "start" });
      datePanel.hidden = true;
      return;
    }

    // Data desbloqueada, mas ainda não exibida nesta reprodução.
    E.i = d.idx;
    datePanel.hidden = true;
    $("#hSt").textContent = "online";
  }

  console.log("BOTÃO DA LINHA DO TEMPO:", $("#dateBtn"));
  $("#dateBtn").onclick = () => {
    refreshDates();
    datePanel.hidden = !datePanel.hidden;
  };

  $("#dateClose").onclick = () => {
    datePanel.hidden = true;
  };
  const row = (k, inner, cls = "") => {
    const r = el(
      "div",
      "row " +
        (k === "glinda" ? "r " : "") +
        (k === "meta" ? "metar " : "") +
        cls,
    );
    const av =
      k === "meta"
        ? '<span class="av emo"><img src="assets/icons/k_sparkle1.png" alt=""></span>'
        : `<img class="av" src="${D.avatars[k]}" alt="">`;
    r.innerHTML = av + `<div class="m">${inner}</div>`;
    return r;
  };
  function add(node, idx) {
    node
      .querySelectorAll(".clamp")
      .forEach((p) => (p.onclick = () => p.classList.toggle("open")));

    msgs.appendChild(node);
    E.nodes.push({ node, idx });
    bindFavorite(node, idx);

    if (node.classList.contains("dday")) {
      markDateVisited(idx);
    }

    msgs.scrollTop = msgs.scrollHeight;

    if (
      node.classList.contains("row") &&
      !node.classList.contains("r") &&
      !node.classList.contains("metar")
    ) {
      chime(988);
      setTimeout(() => chime(1318, 0.2, 0.04), 90);
    }
  }
  function openChapter(c) {
    stopAudio();
    loadVisitedDates();

    // Cada entrada começa do início e exige novamente a senha para datas futuras.
    visitedDates = new Set();
    futureUnlocked = false;
    pendingDate = null;
    pendingFavorite = false;

    Object.assign(E, {
      seq: c.items.map((x) => ({ ...x })),
      i: 0,
      nodes: [],
      wait: false,
      busy: false,
      ch: c,
      done: false,
    });

    msgs.innerHTML = "";
    $("#hAv").src = D.avatars.elphie;
    $("#hName").textContent = nm("elphie");
    $("#chTitle").textContent = "";
    $("#hSt").textContent = "online";

    datePanel.hidden = true;
    show("chat");
    music(c.music || D.musicByScreen.chat);

    msgs.appendChild(
      el(
        "div",
        "hint",
        "Toque em “Próxima” para ir lendo.<br>Segure o botão para avançar mais rápido ✦",
      ),
    );

    refreshDates();
  }
  function render(it, i) {
    if (it.type === "sticker") {
      const r = row(
          it.sender,
          `<img class="stk" src="${it.src}" alt="">`,
          "in",
        ),
        m = r.querySelector(".m");
      m.classList.add("bare");
      add(r, i);
      if (it.gone)
        setTimeout(() => {
          m.classList.remove("bare");
          m.innerHTML =
            '<p class="del">🚫 Essa mensagem foi apagada para todos</p>';
        }, 4000);
      return false;
    }
    if (it.type === "fwd") {
      add(
        row(
          it.sender,
          `<small class="fw">↪ Encaminhada</small><div class="fwb">${esc(it.text)}</div><span class="t">${it.time || ""}</span>`,
          "in",
        ),
        i,
      );
      return false;
    }
    if (it.type === "text") {
      const r = row(
        it.sender,
        `<p class="${it.text.length > 260 ? "clamp" : ""}">${esc(it.text)}</p><span class="t">${it.time || ""}</span>`,
        "in",
      );
      add(r, i);
      if (it.gone) setTimeout(() => { r.querySelector('.m').innerHTML = '<p class="del">🚫 Essa mensagem foi apagada para todos</p>'; }, 4000);
      if (it.edited) setTimeout(() => { r.querySelector('p').innerHTML = esc(it.edited) + ' <small class="ed">editada</small>'; }, 4000);
      return false;
    }
    if (it.type === "audio") {
      const audioId = `${E.ch.id}_${i}`;

      const p = player(it.audio, () => {
        heardAudios.add(audioId);
        saveSeen(HEARD_AUDIOS_KEY, heardAudios);
      });

      const r = row(
        it.sender,
        it.emoji ? '<small class="fw">↪ Encaminhada</small>' : "",
        "in aud",
      );
      if (it.emoji)
        r.querySelector(".av").outerHTML =
          '<span class="av emo">' + it.emoji + "</span>";
      r.querySelector(".m").append(p.el, el("span", "t", it.time || ""));
      add(r, i);
      return false;
    }
    if (it.type === "narration") {
      add(el("div", "narr", esc(it.text)), i);
      return false;
    }
    if (it.type === "dday") {
      add(
        el(
          "div",
          "dday",
          `<span class="ds">✦ 💚 ✦</span><small>Dia…</small><b>${it.dd} de ${it.mes}</b><em>de ${it.yy}</em><span class="dh">💖 👠 🧹 💖</span>`,
        ),
        i,
      );
      return false;
    }
    if (it.type === "date") {
      add(el("div", "date", esc(it.text)), i);
      return false;
    }
    if (it.type === 'video') { const r = row(it.sender || 'elphie', `<figure class="pol"><video class="vid" src="${esc(it.src)}" controls playsinline preload="metadata"></video><figcaption>${esc(it.text || '')}</figcaption></figure>`, 'in'); const videoId = `${E.ch.id}_${i}`; trackFullWatch(r.querySelector("video"), () => { watchedVideos.add(videoId); saveSeen(WATCHED_VIDEOS_KEY, watchedVideos); }); add(r, i); return false; }
    if (it.type === "image") {
      const r = row(
          it.sender || "elphie",
          `<figure class="pol"><img class="pic" src="${esc(it.src)}" alt=""><figcaption>${esc(it.text || "")}</figcaption></figure>`,
          "in",
        ),
        im = r.querySelector("img.pic");
      im.onerror = () =>
        im.replaceWith(
          el(
            "div",
            "ph",
            "✦<br>foto ainda não adicionada<br><small>" +
              esc(it.src) +
              "</small>",
          ),
        );
      im.onclick = () => lightbox(im.currentSrc || im.src);
      add(r, i);
      return false;
    }
    if (it.type === "choice") {
      const wrap = el("div", "cw");
      wrap.append(row(it.sender || "elphie", `<p>${esc(it.text)}</p>`, "in"));
      if (it.chosen) {
        wrap.append(row("glinda", `<p>${esc(it.chosen)}</p>`, "in"));
        add(wrap, i);
        return false;
      }
      const box = el("div", "choice " + (it.cls || ""));
      it.options.forEach((o) => {
        const b = el("button", "opt", esc(o.label));
        b.onclick = () => {
          if (o.action === "home") {
            goHome();
            return;
          }
          it.chosen = o.label;
          box.remove();
          wrap.append(row("glinda", `<p>${esc(o.label)}</p>`, "in"));
          E.wait = false;
          saveChapterProgress();
          msgs.scrollTop = msgs.scrollHeight;
        };
        box.appendChild(b);
      });
      wrap.append(box);
      add(wrap, i);
      return true;
    }
    return false;
  }

  function next() {
    if (E.busy || E.wait) return;

    const it = E.seq[E.i];
    if (!it) return finish();

    const i = E.i;

    if (it.type === "audio") {
      E.busy = true;

      const r = row(
        it.sender,
        '<div class="rec"><b>REC</b><div class="eq"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>',
        "aud",
      );

      msgs.appendChild(r);
      msgs.scrollTop = msgs.scrollHeight;
      $("#hSt").textContent = nm(it.sender) + " gravando áudio…";

      if (it.photo) {
        setTimeout(() => {
          render({ type: "image", sender: "elphie", src: it.photo }, i);
          msgs.insertBefore(E.nodes[E.nodes.length - 1].node, r);
        }, 350);
      }

      setTimeout(() => {
        r.remove();
        $("#hSt").textContent = "online";
        render(it, i);
        E.i++;
        saveChapterProgress();
        E.busy = false;
      }, 1200);

      return;
    }

    E.wait = render(it, i);
    E.i++;

    if (it.type !== "choice") {
      saveChapterProgress();
    }
  }

  function back() {
    if (E.busy || !E.nodes.length) return;

    stopAudio();
    E.wait = false;

    const idx = E.nodes[E.nodes.length - 1].idx;

    while (E.nodes.length && E.nodes[E.nodes.length - 1].idx === idx) {
      E.nodes.pop().node.remove();
    }

    E.i = idx;
  }

  function finish() {
    if (E.done) return;

    E.done = true;

    if (E.ch) {
      done.add(E.ch.id);
      saveChapterProgress();
    }

    const w = el(
      "div",
      "dday dend",
      '<span class="ds">✦ 💚 ✦</span><b>Fim…</b><em>por enquanto ✨</em><span class="dh">💖 👠 🧹 💖</span>',
    );

    // Avisa quais áudios ainda não foram ouvidos, agrupados por dia.
    const pendingAudio = new Map();
    const pendingVideo = new Map();
    let day = "início do capítulo";

    if (E.ch) {
      E.ch.items.forEach((item, index) => {
        const id = `${E.ch.id}_${index}`;

        if (item.type === "dday") {
          day = `${item.dd} de ${item.mes} de ${item.yy}`;
        }

        if (item.type === "audio" && !heardAudios.has(id)) {
          pendingAudio.set(day, (pendingAudio.get(day) || 0) + 1);
        }

        if (item.type === "video" && !watchedVideos.has(id)) {
          pendingVideo.set(day, (pendingVideo.get(day) || 0) + 1);
        }
      });
    }

    // Uma linha por dia, bem compacta: "12 de dezembro de 2024 · 🎧 2 · 🎬 1"
    const days = new Map();

    pendingAudio.forEach((n, d) => {
      days.set(d, { a: n, v: 0 });
    });

    pendingVideo.forEach((n, d) => {
      const cur = days.get(d) || { a: 0, v: 0 };
      cur.v = n;
      days.set(d, cur);
    });

    let warnEl = null;

    if (days.size) {
      let totalA = 0;
      let totalV = 0;

      days.forEach((x) => {
        totalA += x.a;
        totalV += x.v;
      });

      const parts = [];
      if (totalA) parts.push(`${totalA} ${totalA === 1 ? "áudio" : "áudios"}`);
      if (totalV) parts.push(`${totalV} ${totalV === 1 ? "vídeo" : "vídeos"}`);

      const rows = [...days].map(([d, x]) => {
        const icons = [];
        if (x.a) icons.push(`🎧 ${x.a}`);
        if (x.v) icons.push(`🎬 ${x.v}`);
        return `<div style="padding:3px 0">${esc(d)} · ${icons.join(" · ")}</div>`;
      });

      const warn = el(
        "div",
        "",
        `<div style="font-weight:600;margin-bottom:4px">Falta ${parts.join(" e ")} 💗</div>` +
          `<div style="max-height:22vh;overflow-y:auto;-webkit-overflow-scrolling:touch">${rows.join("")}</div>`,
      );
      warn.style.cssText =
        "position:relative;z-index:1;margin:10px auto 14px;width:88%;max-width:320px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.85);box-shadow:0 2px 10px rgba(255,80,160,.18);font-size:.8em;line-height:1.35;text-align:center;color:#b0306f";
      warnEl = warn;
    }

    const b = el("button", "pill", "Voltar ao menu");
    b.style.marginTop = "16px";
    b.onclick = goHome;

    w.appendChild(b);
    msgs.appendChild(w);
    if (warnEl) msgs.appendChild(warnEl);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function goHome() {
    stopAudio();
    buildHub();
    show("hub");
  }
  $("#homeBtn").onclick = goHome;
  $("#backBtn").onclick = back;
  const nb = $("#nextBtn");
  let hold, rep;
  nb.onpointerdown = () => {
    next();
    hold = setTimeout(() => {
      rep = setInterval(next, 500);
    }, 600);
  };
  ["onpointerup", "onpointerleave", "onpointercancel"].forEach(
    (ev) =>
      (nb[ev] = () => {
        clearTimeout(hold);
        clearInterval(rep);
      }),
  );

  /* ---------- player bonito da mensagem final (voltar 10s, pausar, avançar) ---------- */
  function finalPlayer(src, done) {
    const a = new Audio(src);
    a.preload = "metadata";
    const w = el("div", "fpl");
    w.innerHTML = `<div class="fph"><img class="av" src="${D.avatars.elphie}" alt=""><div><b>${esc(nm("elphie"))}</b><small>mensagem final 💚</small></div></div><div class="wv"></div><div class="ftm"><span>0:00</span><span>--:--</span></div><div class="fct"><button class="fb" aria-label="Voltar 10 segundos">⏪<i>10</i></button><button class="fp" aria-label="Tocar ou pausar">▶</button><button class="ff" aria-label="Avançar 10 segundos"><i>10</i>⏩</button></div>`;
    const wv = w.querySelector(".wv"),
      tm = w.querySelectorAll(".ftm span"),
      pp = w.querySelector(".fp");
    for (let k = 0; k < 40; k++) {
      const s = el("i");
      s.style.height = 22 + Math.abs(Math.sin(k * 1.3)) * 70 + "%";
      wv.appendChild(s);
    }
    const bars = [...wv.children];
    const paint = () => {
      const p = a.duration ? a.currentTime / a.duration : 0;
      bars.forEach((b, k) => b.classList.toggle("on", k / bars.length < p));
      tm[0].textContent = fmt(a.currentTime);
      tm[1].textContent = a.duration ? fmt(a.duration) : "--:--";
    };
    a.ontimeupdate = paint;
    a.onloadedmetadata = paint;
    a.onplay = () => {
      E.cur = a;
      voiceOn();
      w.classList.add("playing");
      pp.textContent = "❚❚";
    };
    a.onpause = () => {
      voiceOff();
      w.classList.remove("playing");
      pp.textContent = "▶";
    };
    a.onended = () => {
      voiceOff();
      a.currentTime = 0;
      paint();
      done && done();
    };
    a.onerror = () => {
      tm[1].textContent = "áudio não encontrado";
      done && setTimeout(done, 1800);
    };
    pp.onclick = () => (a.paused ? a.play().catch(() => {}) : a.pause());
    w.querySelector(".fb").onclick = () => {
      a.currentTime = Math.max(0, a.currentTime - 10);
      paint();
    };
    w.querySelector(".ff").onclick = () => {
      if (a.duration)
        a.currentTime = Math.min(a.duration - 0.1, a.currentTime + 10);
      paint();
    };
    wv.onclick = (e) => {
      const r = wv.getBoundingClientRect();
      if (a.duration)
        a.currentTime = (a.duration * (e.clientX - r.left)) / r.width;
      paint();
    };
    return { el: w, audio: a };
  }
  /* ---------- final ---------- */
  function openFinal() {
    if (!canOpenFinal()) {
      buildHub();
      show("hub");
      notify([
        "Ainda não, Muel 💚",
        "Falta concluir: " + missingRequirements().join(", ") + ".",
      ]);
      return;
    }
    stopAudio();
    show("final");
    music(D.musicByScreen.final);
    const F = D.final,
      box = $("#finalBox");
    box.innerHTML = $(".crown").outerHTML;
    F.lines.forEach((t, i) => {
      const p = el("p", "fl", esc(t));
      p.style.animationDelay = i * 2.4 + "s";
      box.appendChild(p);
    });
    const bk = el("button", "round fback", "‹");
    bk.setAttribute("aria-label", "Voltar ao menu");
    bk.onclick = () => {
      stopAudio();
      buildHub();
      show("hub");
    };
    box.appendChild(bk);
    let shown = false;
    const reveal = () => {
      if (shown) return;
      shown = true;
      ph.classList.add("show");
      let n = 0;
      const iv = setInterval(() => {
        spark(
          innerWidth / 2 + (Math.random() - 0.5) * 220,
          innerHeight * 0.4 + (Math.random() - 0.5) * 120,
          10,
          ["#ff7eb6", "#2fbf8a", "#fff"],
        );
        if (++n > 18) clearInterval(iv);
      }, 450);
      for (let k = 0; k < 8; k++)
        setTimeout(
          () =>
            fx.appendChild(
              Object.assign(el("i", "bub"), {
                style: `width:${30 + k * 6}px;height:${30 + k * 6}px;left:${10 + k * 11}%;animation-duration:7s`,
              }),
            ),
          k * 300,
        );
      const b = el("button", "pill ghost", esc(F.backText || "Voltar"));
      b.onclick = () => {
        stopAudio();
        buildHub();
        show("hub");
      };
      box.appendChild(b);
    };
    const pl = finalPlayer(F.audio, () => setTimeout(reveal, 900));
    const w = el("div", "fin-pl fp2");
    w.append(pl.el);
    w.style.animationDelay = F.lines.length * 2.4 + "s";
    box.appendChild(w);
    const ph = el("h2", "phrase");
    F.phrase.split(" ").forEach((wd, k) => {
      const s = el("span", "", esc(wd) + "&nbsp;");
      s.style.transitionDelay = k * 0.5 + "s";
      ph.appendChild(s);
    });
    box.appendChild(ph);
  }

  /* ---------- sons suaves (sintetizados, sem arquivos) ---------- */
  let ac;
  function chime(f, d = 0.18, v = 0.045) {
    if (!musOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(v, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
      o.connect(g);
      g.connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + d);
    } catch (e) {}
  }
  /* estrelinhas */
  setInterval(() => {
    if (fx.children.length > 22) return;
    const s = el("i", "star");
    s.innerHTML =
      '<img src="assets/icons/k_sparkle' +
      (1 + Math.floor(Math.random() * 3)) +
      '.png" alt="">';
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${14 + Math.random() * 16}px`;
    s.onanimationend = () => s.remove();
    fx.appendChild(s);
  }, 1600);
  /* ---------- verificador de arquivos: abra index.html#teste ---------- */
  function checkFiles() {
    const L = [];
    Object.values(D.avatars).forEach((x) => L.push(["i", x]));
    Object.values(D.music).forEach((m) => L.push(["a", m.src]));
    const scan = (a) =>
      a.forEach((x) => {
        x.audio && L.push(["a", x.audio]);
        x.src && L.push(["i", x.src]);
      });
    D.chapters.forEach((c) => scan(c.items));
    D.flashbacks.forEach((f) => scan(f.messages));
    L.push(["a", D.final.audio]);
    const o = el(
      "div",
      "overlay on",
      '<div class="note tst"><h3>Verificação de arquivos</h3><div id="tl"></div><button class="pill ghost" id="tc">Fechar</button></div>',
    );
    document.body.appendChild(o);
    o.querySelector("#tc").onclick = () => o.remove();
    L.forEach(([k, p]) => {
      const li = el("p", "", "… " + esc(p));
      o.querySelector("#tl").appendChild(li);
      const ok = () => (li.innerHTML = "✓ " + esc(p)),
        bad = () =>
          (li.innerHTML =
            '<b style="color:#b33">✗ ' + esc(p) + " (não encontrado)</b>");
      if (k === "i") {
        const i = new Image();
        i.onload = ok;
        i.onerror = bad;
        i.src = p;
      } else {
        const a = new Audio();
        a.preload = "metadata";
        a.onloadedmetadata = ok;
        a.onerror = bad;
        a.src = p;
      }
    });
  }
  $("#chkBtn").onclick = checkFiles;
  if (location.hash === "#teste") $("#chkBtn").classList.remove("hide");
  /* brilhinhos ao tocar em qualquer lugar */
  document.addEventListener("pointerdown", (e) =>
    spark(e.clientX, e.clientY, 7, ["#ff7eb6", "#ff3d95", "#f6dfa8", "#fff"]),
  );
  /* ---------- álbum (fotos e vídeos soltos; lista em DATA.album) ---------- */

  $("#albumBtn").onclick = () => {
    buildAlbum();
    show("album");
  };
  $("#albumBack").onclick = () => {
    buildHub();
    show("hub");
  };
  function buildAlbum() {
    const g = $("#albumGrid"),
      A = D.album || [];
    g.innerHTML = "";
    if (!A.length) {
      g.innerHTML =
        '<p class="empty">O álbum ainda está vazio ✦<br><small>Coloque as fotos e vídeos em assets/album/ e liste em DATA.album no data.js.</small></p>';
      return;
    }
    A.forEach((a, i) => {
      const v = a.type === "video" || /\.(mp4|webm|mov)$/i.test(a.src),
        f = el("figure", "alb"),
        m = el(v ? "video" : "img");
      m.src = a.src;
      if (v) {
        m.preload = "metadata";
        m.muted = true;
        m.playsInline = true;
      }
      m.onerror = () => f.classList.add("miss");
      f.appendChild(m);
      if (a.caption) f.appendChild(el("figcaption", "", esc(a.caption)));
      f.onclick = () => {
        if (v) {
          lightbox(a.src, v, () => {
            albumVideosWatched.add(String(i));
            saveSeen(ALBUM_VIDEOS_KEY, albumVideosWatched);
          });
        } else {
          markAlbumSeen(i);
          lightbox(a.src, v);
        }
      };
      g.appendChild(f);
    });
  }
})();
