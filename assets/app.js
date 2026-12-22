(function () {
  const { projects, durations, profile } = window.PORTFOLIO;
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

  function renderProfile() {
    const el = document.getElementById("profile");
    if (!el || !profile) return;
    el.innerHTML = `
      <h1 class="profile-name">
        ${profile.name}
        <span class="profile-role">${profile.title}</span>
      </h1>
      <ul class="profile-meta">
        <li>${profile.gender}</li>
        <li>${profile.education}</li>
        <li>${profile.location}</li>
        <li>${profile.availability}</li>
        <li><a href="tel:${profile.phone}">手机 ${profile.phone}</a></li>
      </ul>`;
  }

  statCount.textContent = String(projects.length);
  statCats.textContent = String(categories.length - 1);
  renderProfile();
  renderFilters();
  renderGrid();
})();