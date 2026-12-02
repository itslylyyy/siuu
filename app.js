(() => {
  const cfg = window.SITE_CONFIG || {};
  const $ = s => document.querySelector(s);
  const gallery = $("#gallery");
  const month = $("#month");
  const sort = $("#sort");
  const empty = $("#empty");
  const loadMore = $("#loadMore");
  const loadingDot = $(".loading-dot");

  const state = {
    items: [], filtered: [], shown: 0, chunk: 48,
    type: "all", month: "all", sort: "oldest", current: -1
  };

  const imageExt = new Set(["jpg","jpeg","png","webp","gif","avif"]);
  const videoExt = new Set(["mp4","webm","mov","m4v","ogv"]);

  const esc = x => String(x).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function typeOf(path) {
    const ext = path.split(".").pop().toLowerCase();
    return imageExt.has(ext) ? "photo" : videoExt.has(ext) ? "video" : null;
  }

  function dateOf(path) {
    const m = path.match(/(?:^|\/)(20\d{2})-(0[1-9]|1[0-2])(?:\/|$)/);
    if (m) return `${m[1]}-${m[2]}-01`;
    const n = path.match(/(20\d{2})[-_](0[1-9]|1[0-2])/);
    return n ? `${n[1]}-${n[2]}-01` : "9999-12-31";
  }

  function monthLabel(key) {
    if (key === "9999-12-31") return "Không rõ ngày";
    const [y,m] = key.split("-");
    return `Tháng ${Number(m)} ${y}`;
  }

  function setupText() {
    $("#name").textContent = cfg.name || "PARKSIWOO";
    $("#subtitle").textContent = cfg.subtitle || "FROMM PHOTO & VIDEO";
    $("#footerYear").textContent = new Date().getFullYear();
  }

  async function getManifest() {
    const r = await fetch("media.json?cache=" + Date.now(), {cache:"no-store"});
    if (!r.ok) throw new Error("Không đọc được media.json");
    return r.json();
  }

  function counters() {
    const p = state.items.filter(x => x.type === "photo").length;
    const v = state.items.filter(x => x.type === "video").length;
    $("#all").textContent = state.items.length;
    $("#photos").textContent = p;
    $("#videos").textContent = v;
    $("#heroTotal").textContent = `${p} PHOTOS / ${v} VIDEOS`;

    const years = state.items.map(x => x.date.slice(0,4))
      .filter(x => /^\d{4}$/.test(x));
    $("#year").textContent = years.length
      ? `${Math.max(...years.map(Number))} —`
      : `${new Date().getFullYear()} —`;
  }

  function makeMonths() {
    const keys = [...new Set(state.items.map(x => x.date.slice(0,7))
      .filter(x => x !== "9999-12"))].sort().reverse();

    month.innerHTML = `<option value="all">모든 달</option>` +
      keys.map(k => `<option value="${k}">${monthLabel(k+"-01")}</option>`).join("");
  }

  function apply() {
    let a = [...state.items];
    if (state.type !== "all") a = a.filter(x => x.type === state.type);
    if (state.month !== "all") a = a.filter(x => x.date.startsWith(state.month));

    if (state.sort === "newest")
      a.sort((x,y) => y.date.localeCompare(x.date) || x.path.localeCompare(y.path));
    else if (state.sort === "name")
      a.sort((x,y) => x.path.localeCompare(y.path, undefined, {numeric:true,sensitivity:"base"}));
    else
      a.sort((x,y) => x.date.localeCompare(y.date) || x.path.localeCompare(y.path));

    state.filtered = a;
    state.shown = 0;
    gallery.innerHTML = "";
    render();
    empty.classList.toggle("is-hidden", a.length > 0);
    result();
  }

  function result() {
    $("#resultText").textContent = state.filtered.length
      ? `Hiển thị ${state.shown} / ${state.filtered.length} mục`
      : "Không có mục phù hợp với bộ lọc.";
    loadMore.classList.toggle("is-hidden", state.shown >= state.filtered.length);
  }

  function render() {
    const end = Math.min(state.shown + state.chunk, state.filtered.length);
    const frag = document.createDocumentFragment();

    for (let i=state.shown; i<end; i++) {
      const x = state.filtered[i];
      const card = document.createElement("article");
      card.className = "card";
      card.dataset.index = i;

      if (x.type === "photo") {
        card.innerHTML =
          `<img src="${esc(x.url)}" alt="${esc(x.path)}" loading="lazy" decoding="async">
           <div class="card-info"><div class="card-name">${esc(x.path)}</div></div>`;
      } else {
        card.innerHTML =
          `<video src="${esc(x.url)}" muted playsinline preload="metadata"></video>
           <span class="badge">VIDEO</span>
           <div class="card-info"><div class="card-name">${esc(x.path)}</div></div>`;
      }
      frag.appendChild(card);
    }
    gallery.appendChild(frag);
    state.shown = end;
    result();
  }

  function open(index) {
    const x = state.filtered[index];
    if (!x) return;
    state.current = index;
    const viewer = $("#viewer");
    viewer.innerHTML = "";
    if (x.type === "photo") {
      const img = new Image();
      img.src = x.url; img.alt = x.path;
      viewer.appendChild(img);
    } else {
      const v = document.createElement("video");
      v.src = x.url; v.controls = true; v.autoplay = true; v.playsInline = true;
      viewer.appendChild(v);
    }
    $("#caption").textContent = `${x.path} · ${monthLabel(x.date)}`;
    $("#lightbox").classList.remove("is-hidden");
    document.body.style.overflow = "hidden";
  }

  function close() {
    $("#lightbox").classList.add("is-hidden");
    $("#viewer").innerHTML = "";
    document.body.style.overflow = "";
  }

  function move(d) {
    if (!state.filtered.length) return;
    let n = state.current + d;
    if (n < 0) n = state.filtered.length - 1;
    if (n >= state.filtered.length) n = 0;
    open(n);
  }

  document.querySelectorAll(".tab").forEach(b => b.onclick = () => {
    document.querySelectorAll(".tab").forEach(x => x.classList.remove("is-active"));
    b.classList.add("is-active");
    state.type = b.dataset.type; apply();
  });
  month.onchange = () => { state.month = month.value; apply(); };
  sort.onchange = () => { state.sort = sort.value; apply(); };
  gallery.onclick = e => {
    const c = e.target.closest(".card");
    if (c) open(Number(c.dataset.index));
  };
  $("#close").onclick = close;
  $("#prev").onclick = () => move(-1);
  $("#next").onclick = () => move(1);
  document.addEventListener("keydown", e => {
    if ($("#lightbox").classList.contains("is-hidden")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") move(-1);
    if (e.key === "ArrowRight") move(1);
  });
  $("#lightbox").onclick = e => { if (e.target.id === "lightbox") close(); };

  const io = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && state.shown < state.filtered.length) render();
  }, {rootMargin:"1000px"});
  io.observe(loadMore);

  async function init() {
    setupText();
    loadingDot.classList.add("on");
    try {
      state.items = await getManifest();
      counters(); makeMonths(); apply();
    } catch (e) {
      console.error(e);
      $("#resultText").textContent =
        "Chưa có media.json. Hãy chạy generate-manifest.py hoặc push lên GitHub để Action tạo file.";
    } finally {
      loadingDot.classList.remove("on");
    }
  }
  init();
})();