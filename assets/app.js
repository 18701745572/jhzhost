(function () {
  const { projects, durations, profile, illustrations = {} } = window.PORTFOLIO;
  const grid = document.getElementById("project-grid");
  const filtersEl = document.getElementById("filters");
  const modal = document.getElementById("video-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalVideo = document.getElementById("modal-video");
  const modalList = document.getElementById("modal-points");
  const modalVisit = document.getElementById("modal-visit");
  const statCount = document.getElementById("stat-count");
  const statCats = document.getElementById("stat-cats");

  const categories = ["全部", ...new Set(projects.map((p) => p.category))];
  let activeFilter = "全部";

  function enc(id) {
    return encodeURIComponent(id);
  }

  /** 相对 portfolio-site 根目录（需 mp4、portfolio-frames 目录联接/同级） */
  function posterUrl(id) {
    return `portfolio-frames/${enc(id)}.jpg`;
  }

  function videoUrl(id) {
    return `mp4/web/${enc(id)}.mp4`;
  }

  function fmtDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    if (m < 1) return `${s}秒`;
    return `${m}分${s.toString().padStart(2, "0")}秒`;
  }

  function renderFilters() {
    filtersEl.innerHTML = categories
      .map(
        (c) =>
          `<button type="button" class="filter-btn${c === activeFilter ? " active" : ""}" data-cat="${c}">${c}</button>`
      )
      .join("");
    filtersEl.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.cat;
        renderFilters();
        renderGrid();
      });
    });
  }

  function renderGrid() {
    const list =
      activeFilter === "全部" ? projects : projects.filter((p) => p.category === activeFilter);
    grid.innerHTML = list
      .map((p) => {
        const dur = durations[p.id] ? fmtDuration(durations[p.id]) : "";
        return `
        <article class="card glass" data-id="${p.id}" tabindex="0">
          <div class="card-thumb">
            <img src="${posterUrl(p.id)}" alt="${p.name} 界面截图" loading="lazy" />
            <div class="play-badge" aria-hidden="true">
              <svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="30" fill="rgba(99,102,241,0.85)"/><path d="M26 20v24l20-12L26 20z" fill="white"/></svg>
            </div>
            ${dur ? `<span class="duration">${dur}</span>` : ""}
          </div>
          <div class="card-body">
            <span class="tag">${p.category}</span>
            <h3>${p.name}</h3>
            <p>${p.tagline}</p>
            ${p.url ? `<a class="visit-btn" href="${p.url}" target="_blank" rel="noopener noreferrer">访问网站 ↗</a>` : ""}
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll(".card").forEach((card) => {
      const open = () => openModal(card.dataset.id);
      card.addEventListener("click", (e) => {
        if (e.target.closest(".visit-btn")) return;
        open();
      });
      card.addEventListener("keydown", (e) => {
        if (e.target.closest(".visit-btn")) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function openModal(id) {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    modalTitle.textContent = p.name;
    modalList.innerHTML = p.points.map((t) => `<li>${t}</li>`).join("");
    if (p.url) {
      modalVisit.href = p.url;
      modalVisit.hidden = false;
    } else {
      modalVisit.removeAttribute("href");
      modalVisit.hidden = true;
    }
    const src = videoUrl(p.id);
    modalVideo.src = src;
    modalVideo.poster = posterUrl(p.id);
    modalVideo.onerror = () => {
      modalList.insertAdjacentHTML(
        "beforeend",
        `<li style="color:#f87171">无法加载视频，请确认已用 <code>npx serve</code> 在 portfolio-site 目录启动，且存在 mp4/web/${p.id}.mp4</li>`
      );
    };
    modal.classList.add("open");
    modalVideo.play().catch(() => {});
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.remove("open");
    modalVideo.pause();
    modalVideo.removeAttribute("src");
    modalVideo.load();
    document.body.style.overflow = "";
  }

  document.getElementById("modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  function safeColor(value, fallback) {
    return typeof value === "string" && /^#[0-9a-fA-F]{3,8}$/.test(value) ? value : fallback;
  }

  function illustrationSvg(config, key) {
    if (!config || config.enabled === false) return "";
    const accent = safeColor(config.accent, "#22d3ee");
    const secondary = safeColor(config.secondary, "#818cf8");
    const tertiary = safeColor(config.tertiary, "#c084fc");
    const uid = `art-${key}`;
    const defs = `
      <defs>
        <linearGradient id="${uid}-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${accent}" />
          <stop offset="55%" stop-color="${secondary}" />
          <stop offset="100%" stop-color="${tertiary}" />
        </linearGradient>
        <linearGradient id="${uid}-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${secondary}" stop-opacity="0.34" />
          <stop offset="100%" stop-color="${accent}" stop-opacity="0.06" />
        </linearGradient>
        <linearGradient id="${uid}-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.03" />
        </linearGradient>
        <radialGradient id="${uid}-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${secondary}" stop-opacity="0.38" />
          <stop offset="100%" stop-color="${secondary}" stop-opacity="0" />
        </radialGradient>
        <filter id="${uid}-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>`;

    if (config.variant === "showcase-windows") {
      return `
        <svg class="svg-illustration" viewBox="0 0 280 240" xmlns="http://www.w3.org/2000/svg" focusable="false">
          ${defs}
          <ellipse cx="140" cy="128" rx="120" ry="92" fill="url(#${uid}-glow)" />
          <g transform="rotate(-8 140 120)">
            <rect x="48" y="42" width="168" height="112" rx="16" fill="url(#${uid}-fill)" stroke="url(#${uid}-stroke)" stroke-opacity="0.45" />
          </g>
          <g transform="rotate(5 150 132)">
            <rect x="62" y="64" width="176" height="122" rx="18" fill="#0b1224" fill-opacity="0.72" stroke="url(#${uid}-stroke)" stroke-width="1.4" />
            <rect x="62" y="64" width="176" height="122" rx="18" fill="url(#${uid}-glass)" />
            <circle cx="80" cy="82" r="3.2" fill="${tertiary}" />
            <circle cx="92" cy="82" r="3.2" fill="${secondary}" />
            <circle cx="104" cy="82" r="3.2" fill="${accent}" />
            <rect x="78" y="100" width="62" height="44" rx="8" fill="${secondary}" fill-opacity="0.28" />
            <path d="M102 112v20l17-10z" fill="#e0f2fe" fill-opacity="0.9" />
            <rect x="152" y="104" width="66" height="7" rx="3.5" fill="#cbd5e1" fill-opacity="0.55" />
            <rect x="152" y="120" width="48" height="6" rx="3" fill="#94a3b8" fill-opacity="0.4" />
            <rect x="152" y="148" width="58" height="18" rx="9" fill="url(#${uid}-stroke)" fill-opacity="0.7" />
          </g>
          <circle cx="42" cy="176" r="7" fill="${accent}" fill-opacity="0.75" />
          <circle cx="244" cy="54" r="5" fill="${tertiary}" fill-opacity="0.8" />
          <path d="M28 92h18M37 83v18M238 188h16M246 180v16" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round" />
        </svg>`;
    }

    if (config.variant === "showcase-orbit") {
      return `
        <svg class="svg-illustration" viewBox="0 0 280 240" xmlns="http://www.w3.org/2000/svg" focusable="false">
          ${defs}
          <ellipse cx="140" cy="122" rx="118" ry="96" fill="url(#${uid}-glow)" />
          <ellipse cx="140" cy="122" rx="104" ry="62" fill="none" stroke="url(#${uid}-stroke)" stroke-opacity="0.4" stroke-dasharray="3 7" transform="rotate(-18 140 122)" />
          <ellipse cx="140" cy="122" rx="78" ry="92" fill="none" stroke="${tertiary}" stroke-opacity="0.22" stroke-dasharray="2 8" transform="rotate(24 140 122)" />
          <circle cx="140" cy="122" r="42" fill="#0b1224" fill-opacity="0.7" stroke="url(#${uid}-stroke)" stroke-width="1.5" />
          <circle cx="140" cy="122" r="42" fill="url(#${uid}-glass)" />
          <path d="M130 104v36l28-18z" fill="url(#${uid}-stroke)" />
          <g>
            <rect x="34" y="48" width="58" height="40" rx="10" fill="#0f172a" fill-opacity="0.78" stroke="${secondary}" stroke-opacity="0.65" />
            <rect x="44" y="60" width="30" height="5" rx="2.5" fill="${accent}" fill-opacity="0.8" />
            <rect x="44" y="71" width="20" height="4" rx="2" fill="#94a3b8" fill-opacity="0.55" />
          </g>
          <g>
            <rect x="190" y="150" width="62" height="42" rx="10" fill="#0f172a" fill-opacity="0.78" stroke="${accent}" stroke-opacity="0.65" />
            <rect x="201" y="163" width="34" height="5" rx="2.5" fill="${tertiary}" fill-opacity="0.85" />
            <rect x="201" y="174" width="22" height="4" rx="2" fill="#94a3b8" fill-opacity="0.55" />
          </g>
          <circle cx="222" cy="62" r="8" fill="${tertiary}" fill-opacity="0.75" />
          <circle cx="58" cy="176" r="6" fill="${accent}" fill-opacity="0.8" />
          <circle cx="196" cy="40" r="3" fill="#e0f2fe" />
        </svg>`;
    }

    return `
      <svg class="svg-illustration" viewBox="0 0 420 250" xmlns="http://www.w3.org/2000/svg" focusable="false">
        ${defs}
        <ellipse cx="230" cy="128" rx="180" ry="110" fill="url(#${uid}-glow)" />
        <g transform="rotate(-7 190 130)">
          <rect x="58" y="38" width="230" height="150" rx="18" fill="url(#${uid}-fill)" stroke="${secondary}" stroke-opacity="0.35" />
        </g>
        <g>
          <rect x="112" y="48" width="250" height="164" rx="20" fill="#08101f" fill-opacity="0.78" stroke="url(#${uid}-stroke)" stroke-width="1.5" />
          <rect x="112" y="48" width="250" height="164" rx="20" fill="url(#${uid}-glass)" />
          <path d="M112 78h250" stroke="#cbd5e1" stroke-opacity="0.14" />
          <circle cx="132" cy="63" r="3.5" fill="${tertiary}" />
          <circle cx="145" cy="63" r="3.5" fill="${secondary}" />
          <circle cx="158" cy="63" r="3.5" fill="${accent}" />
          <rect x="130" y="96" width="78" height="92" rx="12" fill="${secondary}" fill-opacity="0.16" stroke="${secondary}" stroke-opacity="0.35" />
          <rect x="143" y="112" width="34" height="34" rx="10" fill="url(#${uid}-stroke)" fill-opacity="0.75" />
          <rect x="143" y="158" width="50" height="6" rx="3" fill="#e2e8f0" fill-opacity="0.55" />
          <rect x="143" y="171" width="34" height="5" rx="2.5" fill="#94a3b8" fill-opacity="0.4" />
          <rect x="224" y="98" width="116" height="16" rx="6" fill="#e2e8f0" fill-opacity="0.18" />
          <rect x="224" y="126" width="54" height="26" rx="8" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-opacity="0.4" />
          <rect x="286" y="126" width="54" height="26" rx="8" fill="${tertiary}" fill-opacity="0.2" stroke="${tertiary}" stroke-opacity="0.4" />
          <path d="M226 184l22-22 18 12 24-30 28 22 20-10" fill="none" stroke="url(#${uid}-stroke)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
        </g>
        <g class="svg-float">
          <rect x="300" y="22" width="92" height="48" rx="14" fill="#0f172a" fill-opacity="0.82" stroke="${accent}" stroke-opacity="0.7" />
          <rect x="314" y="38" width="28" height="16" rx="5" fill="${accent}" fill-opacity="0.55" />
          <rect x="350" y="39" width="28" height="5" rx="2.5" fill="#e2e8f0" fill-opacity="0.65" />
          <rect x="350" y="49" width="18" height="4" rx="2" fill="#94a3b8" fill-opacity="0.5" />
        </g>
        <circle cx="72" cy="196" r="8" fill="${tertiary}" fill-opacity="0.7" />
        <path d="M48 70h16M56 62v16" stroke="${accent}" stroke-opacity="0.6" stroke-width="1.5" stroke-linecap="round" />
      </svg>`;
  }

  function renderProfile() {
    const el = document.getElementById("profile");
    if (!el || !profile) return;
    const meta = [
      profile.gender,
      profile.education,
      profile.location,
      profile.availability,
    ]
      .filter((item) => typeof item === "string" && item.trim())
      .map((item) => `<li>${item.replace("（全日制）", '<span class="nowrap">（全日制）</span>')}</li>`)
      .join("");
    const art = illustrationSvg(illustrations.profile, "profile");
    el.classList.toggle("has-art", Boolean(art));
    el.innerHTML = `
      <div class="profile-copy">
        <h1 class="profile-name">
          ${profile.name}
          <span class="profile-role">${profile.title}</span>
        </h1>
      </div>
      ${art ? `<div class="profile-art" aria-hidden="true">${art}</div>` : ""}
      <ul class="profile-meta">
        ${meta}
        ${profile.phone ? `<li><a href="tel:${profile.phone}">手机 ${profile.phone}</a></li>` : ""}
      </ul>`;
  }

  function renderIllustrations() {
    const slots = [
      ["hero-art-left", illustrations.heroLeft, "hero-left"],
      ["hero-art-right", illustrations.heroRight, "hero-right"],
    ];
    slots.forEach(([id, config, key]) => {
      const slot = document.getElementById(id);
      if (!slot) return;
      const svg = illustrationSvg(config, key);
      slot.innerHTML = svg;
      slot.hidden = !svg;
    });
    const hero = document.querySelector(".hero");
    if (hero) {
      hero.classList.toggle("has-left-art", !document.getElementById("hero-art-left")?.hidden);
      hero.classList.toggle("has-right-art", !document.getElementById("hero-art-right")?.hidden);
    }
  }

  statCount.textContent = String(projects.length);
  statCats.textContent = String(categories.length - 1);
  renderProfile();
  renderIllustrations();
  renderFilters();
  renderGrid();
})();