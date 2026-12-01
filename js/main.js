/* ==========================================================================
   CI NEA · Conexiones Inteligentes — comportamiento nativo (sin frameworks)
   ========================================================================== */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Diálogos: abrir y cerrar con animación ---------- */

  function openDialog(dlg) {
    if (!dlg || dlg.open) return;
    dlg.classList.remove("closing");
    dlg.showModal();
    document.documentElement.style.overflow = "hidden";
  }

  function closeDialog(dlg) {
    if (!dlg || !dlg.open || dlg.classList.contains("closing")) return;
    const done = () => {
      dlg.classList.remove("closing");
      dlg.close();
    };
    if (reduceMotion) return done();
    dlg.classList.add("closing");
    dlg.addEventListener("animationend", done, { once: true });
    setTimeout(() => dlg.open && done(), 400); // respaldo
  }

  $$("dialog").forEach((dlg) => {
    // Esc: cerrar con animación
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); closeDialog(dlg); });
    // Clic fuera del contenido (sobre el backdrop)
    dlg.addEventListener("click", (e) => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeDialog(dlg);
    });
    dlg.addEventListener("close", () => {
      document.documentElement.style.overflow = "";
      if (dlg.id === "modal") $("[data-modal-content]", dlg).replaceChildren(); // detiene videos
    });
  });

  document.addEventListener("click", (e) => {
    const closer = e.target.closest("[data-close]");
    if (closer) closeDialog(closer.closest("dialog"));
  });

  /* ---------- Menú móvil ---------- */

  const menu = $("#menu-movil");
  $("[data-open-menu]")?.addEventListener("click", () => openDialog(menu));
  $$("#menu-movil nav a").forEach((a) => a.addEventListener("click", () => closeDialog(menu)));

  /* ---------- Diálogo genérico a partir de <template> ---------- */

  const modal = $("#modal");
  const modalContent = $("[data-modal-content]", modal);

  function showTemplate(id) {
    const tpl = document.getElementById(id);
    if (!tpl) return;
    modal.classList.remove("wide");
    modalContent.replaceChildren(tpl.content.cloneNode(true));
    openDialog(modal);
  }

  function showVideo({ id, kicker, title, desc, vertical }) {
    modal.classList.add("wide");
    const frag = document.createElement("div");
    frag.innerHTML = `
      <span class="kicker" data-kicker></span>
      <h3 class="modal-title" id="modal-title"></h3>
      <p class="modal-desc"></p>
      <div class="modal-body">
        <div class="video-frame ${vertical ? "vertical" : ""}">
          <iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen loading="lazy"></iframe>
        </div>
        <p class="small" style="text-align:center">
          ¿No se reproduce? <a class="grad-text" style="font-weight:600" target="_blank" rel="noopener"
          href="https://www.youtube.com/watch?v=${encodeURIComponent(id)}">Abrir en YouTube</a>
        </p>
      </div>`;
    const k = $("[data-kicker]", frag);
    if (kicker) k.textContent = kicker; else k.remove();
    $(".modal-title", frag).textContent = title;
    $(".modal-desc", frag).textContent = desc || "";
    $("iframe", frag).title = title;
    modalContent.replaceChildren(...frag.childNodes);
    if (!modal.open) openDialog(modal);
  }

  function videoFromCard(card) {
    return {
      id: card.dataset.video,
      kicker: $(".cap-name", card) ? $("h3", card).textContent.trim() : "",
      title: ($(".cap-name", card) || $("h3", card)).textContent.trim(),
      desc: card.dataset.desc,
      vertical: card.hasAttribute("data-vertical"),
    };
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-modal]");
    if (trigger) return showTemplate(trigger.dataset.modal);

    const card = e.target.closest("[data-video]");
    if (card) return showVideo(videoFromCard(card));

    // Botón "Ver cápsula vinculada" dentro de una clave
    const link = e.target.closest("[data-video-link]");
    if (link) {
      const src = $(`[data-video="${CSS.escape(link.dataset.videoLink)}"]`);
      if (src) showVideo(videoFromCard(src));
    }
  });

  /* ---------- Avisos de materiales pendientes ---------- */

  const toast = $("[data-toast]");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }
  $$("[data-pending]").forEach((el) =>
    el.addEventListener("click", (e) => { e.preventDefault(); showToast(el.dataset.pending); })
  );

  /* ---------- Barra: sombra al hacer scroll y sección activa ---------- */

  const header = $(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const navLinks = $$(".nav-links a");
  const navTargets = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  // Secciones intermedias cuentan para el enlace anterior más cercano
  const sections = $$("main > section");
  const ownerOf = new Map();
  let current = null;
  sections.forEach((s) => {
    if (navTargets.includes(s)) current = s;
    ownerOf.set(s, current);
  });
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const owner = ownerOf.get(en.target);
      navLinks.forEach((a) => a.classList.toggle("active", owner && a.getAttribute("href") === "#" + owner.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => navIO.observe(s));

  /* ---------- Aparición al hacer scroll ---------- */

  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("is-visible");
        revealIO.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal, .reveal-group").forEach((el) => revealIO.observe(el));

  /* ---------- 04 · Nodos que iluminan sus ejes ---------- */

  const nodos = $("[data-nodos]");
  if (nodos) {
    const mini = $$("[data-ejes-mini] span");
    const hint = $("[data-nodos-hint]");
    const defaultHint = hint.textContent;

    const activate = (btn) => {
      nodos.classList.toggle("has-active", !!btn);
      $$(".nodo", nodos).forEach((n) => n.classList.toggle("active", n === btn));
      const ejes = btn ? btn.dataset.ejes.split(",") : [];
      mini.forEach((s) => s.classList.toggle("on", ejes.includes(s.dataset.eje)));
      hint.textContent = btn ? btn.dataset.text : defaultHint;
    };
    $$(".nodo", nodos).forEach((n) => {
      n.addEventListener("mouseenter", () => activate(n));
      n.addEventListener("focus", () => activate(n));
      n.addEventListener("click", () => activate(n));
    });
    nodos.addEventListener("mouseleave", () => { if (!nodos.contains(document.activeElement)) activate(null); });
    nodos.addEventListener("focusout", (e) => { if (!nodos.contains(e.relatedTarget)) activate(null); });
  }

  /* ---------- 01 · Órbita de verbos (portada) ---------- */

  const orbita = $("[data-orbita]");
  if (orbita) {
    const items = $$("[data-orb]", orbita);
    const rayos = $$("[data-rayo]", orbita);
    const marcar = (key) => {
      orbita.classList.toggle("has-active", !!key);
      items.forEach((i) => i.classList.toggle("on", i.dataset.orb === key));
      rayos.forEach((r) => r.classList.toggle("on", r.dataset.rayo === key));
    };
    items.forEach((i) => {
      i.addEventListener("mouseenter", () => marcar(i.dataset.orb));
      i.addEventListener("mouseleave", () => marcar(null));
    });
  }

  /* ---------- 09 · Filtro de cápsulas por eje ---------- */

  const filtros = $$("[data-filtros] .filtro");
  const capsulas = $$("[data-capsulas] .capsula");
  const vacio = $("[data-sin-capsulas]");
  const bajada = $("[data-bajada-txt]");

  function filtrar(eje) {
    let visibles = 0;
    filtros.forEach((f) => f.setAttribute("aria-pressed", String(f.dataset.filtro === eje)));
    capsulas.forEach((c) => {
      const ejes = c.dataset.ejes.split(",");
      const show = eje === "todas" || ejes.includes(eje) || ejes.includes("todas") && eje === "todas";
      c.hidden = !show;
      if (show) {
        visibles++;
        c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop");
      }
    });
    vacio.hidden = visibles > 0;
    // Bajada del eje elegido debajo de las pastillas
    const activo = filtros.find((f) => f.dataset.filtro === eje);
    const txt = activo && activo.dataset.bajada;
    bajada.hidden = !txt;
    if (txt) {
      bajada.textContent = txt;
      bajada.classList.remove("swap"); void bajada.offsetWidth; bajada.classList.add("swap");
    }
  }
  filtros.forEach((f) => f.addEventListener("click", () => filtrar(f.dataset.filtro)));

  /* ---------- Año del pie ---------- */
  const y = $("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
