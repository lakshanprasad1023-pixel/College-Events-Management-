/* ===== College Events Management - script.js ===== */
(function () {
  "use strict";

  /* ---------- Data (edit freely) ---------- */
  const FEST_DATE = new Date("2027-02-12T09:00:00"); // change to your fest start date

  const EVENTS = [
    { id: 1, name: "Battle of Bands", cat: "Music", emoji: "🎸", day: 1, time: "6:00 PM", venue: "Main Stage", color: "#ff3d81", desc: "Bands compete live for the grand trophy and a studio session." },
    { id: 2, name: "Hackathon 24", cat: "Tech", emoji: "💻", day: 1, time: "9:00 AM", venue: "Computer Lab", color: "#3a86ff", desc: "Build something amazing in 24 hours. Teams of up to 4." },
    { id: 3, name: "Street Dance Showdown", cat: "Dance", emoji: "💃", day: 2, time: "5:00 PM", venue: "Open Air Theatre", color: "#ff9f1c", desc: "Solo and crew battles across hip hop, freestyle and fusion." },
    { id: 4, name: "Robo Wars", cat: "Tech", emoji: "🤖", day: 2, time: "11:00 AM", venue: "Workshop Arena", color: "#7b2ff7", desc: "Bring your bot and fight for glory in the arena." },
    { id: 5, name: "Canvas Colours", cat: "Art", emoji: "🎨", day: 1, time: "11:00 AM", venue: "Art Gallery", color: "#2ec4b6", desc: "Live painting and sketching contest on the theme 'Colours of Life'." },
    { id: 6, name: "Cricket Premier League", cat: "Sports", emoji: "🏏", day: 2, time: "8:00 AM", venue: "College Ground", color: "#12a150", desc: "Inter-college T10 tournament. Register your team of 8." },
    { id: 7, name: "Open Mic Night", cat: "Music", emoji: "🎤", day: 3, time: "4:00 PM", venue: "Auditorium", color: "#e63946", desc: "Poetry, stand-up and singing. Take the mic and shine." },
    { id: 8, name: "Quiz Mania", cat: "Tech", emoji: "🧠", day: 3, time: "10:00 AM", venue: "Seminar Hall", color: "#ff6b9d", desc: "General knowledge, tech and pop culture rounds." },
    { id: 9, name: "Fashion Parade", cat: "Dance", emoji: "👗", day: 3, time: "7:00 PM", venue: "Main Stage", color: "#7b2ff7", desc: "Walk the ramp in the grand finale of the fest." }
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Safe storage ---------- */
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch { return false; } }
  };
  const REG_KEY = "cem_registrations";
  const MSG_KEY = "cem_messages";

  /* ---------- Router (6 pages) ---------- */
  const PAGES = ["home", "about", "events", "schedule", "register", "contact"];
  function showPage() {
    let id = location.hash.replace("#", "");
    if (!PAGES.includes(id)) id = "home";
    $$(".page").forEach((p) => p.classList.toggle("active", p.id === id));
    $$(".nav a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
    $("#nav").classList.remove("open");
    $("#navToggle").setAttribute("aria-expanded", "false");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (id === "home") animateCounters();
    const names = { home: "Home", about: "About", events: "Events", schedule: "Schedule", register: "Register", contact: "Contact" };
    document.title = names[id] + " | College Events Management";
  }
  window.addEventListener("hashchange", showPage);

  /* ---------- Mobile nav ---------- */
  $("#navToggle").addEventListener("click", () => {
    const open = $("#nav").classList.toggle("open");
    $("#navToggle").setAttribute("aria-expanded", String(open));
  });

  /* ---------- Countdown ---------- */
  function tick() {
    let diff = Math.max(0, FEST_DATE - new Date());
    const d = Math.floor(diff / 864e5); diff %= 864e5;
    const h = Math.floor(diff / 36e5); diff %= 36e5;
    const m = Math.floor(diff / 6e4);
    const s = Math.floor((diff % 6e4) / 1e3);
    const pad = (n) => String(n).padStart(2, "0");
    $("#cdDays").textContent = pad(d);
    $("#cdHours").textContent = pad(h);
    $("#cdMins").textContent = pad(m);
    $("#cdSecs").textContent = pad(s);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Animated counters ---------- */
  function animateCounters() {
    $$("[data-count]").forEach((el) => {
      const target = +el.dataset.count;
      const start = performance.now();
      const dur = 1200;
      (function step(now) {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.floor(target * p).toLocaleString() + (p === 1 ? "+" : "");
        if (p < 1) requestAnimationFrame(step);
      })(start);
    });
  }

  /* ---------- Event cards ---------- */
  function eventCard(e) {
    return `
      <article class="event-card">
        <div class="event-top" style="background:${e.color}">${e.emoji}</div>
        <div class="event-body">
          <span class="tag">${esc(e.cat)}</span>
          <h4>${esc(e.name)}</h4>
          <p>${esc(e.desc)}</p>
          <div class="meta">📅 Day ${e.day} · ${esc(e.time)}<br>📍 ${esc(e.venue)}</div>
          <a class="btn btn-primary" href="#register" data-event="${e.id}">Register</a>
        </div>
      </article>`;
  }

  $("#featuredGrid").innerHTML = EVENTS.slice(0, 3).map(eventCard).join("");

  const cats = ["All", ...new Set(EVENTS.map((e) => e.cat))];
  let activeCat = "All";
  $("#eventFilters").innerHTML = cats.map((c) => `<button class="chip${c === "All" ? " active" : ""}" data-cat="${c}">${c}</button>`).join("");

  function renderEvents() {
    const q = $("#eventSearch").value.trim().toLowerCase();
    const list = EVENTS.filter((e) =>
      (activeCat === "All" || e.cat === activeCat) &&
      (e.name + e.desc + e.cat + e.venue).toLowerCase().includes(q));
    $("#eventsGrid").innerHTML = list.map(eventCard).join("");
    $("#eventsEmpty").hidden = list.length > 0;
  }
  renderEvents();
  $("#eventSearch").addEventListener("input", renderEvents);
  $("#eventFilters").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-cat]");
    if (!b) return;
    activeCat = b.dataset.cat;
    $$("#eventFilters .chip").forEach((c) => c.classList.toggle("active", c === b));
    renderEvents();
  });

  // Clicking "Register" on a card preselects that event
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest("[data-event]");
    if (a) $("#eventSelect").value = EVENTS.find((e) => e.id === +a.dataset.event).name;
  });

  /* ---------- Schedule ---------- */
  let activeDay = 1;
  $("#scheduleTabs").innerHTML = [1, 2, 3].map((d) => `<button class="chip${d === 1 ? " active" : ""}" data-day="${d}">Day ${d}</button>`).join("");
  function toMinutes(t) {
    const [time, ap] = t.split(" ");
    let [h, m] = time.split(":").map(Number);
    if (ap === "PM" && h !== 12) h += 12;
    if (ap === "AM" && h === 12) h = 0;
    return h * 60 + m;
  }
  function renderSchedule() {
    const items = EVENTS.filter((e) => e.day === activeDay).sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
    $("#timeline").innerHTML = items.map((e) => `
      <div class="slot">
        <time>${esc(e.time)}</time>
        <h4>${e.emoji} ${esc(e.name)}</h4>
        <p>📍 ${esc(e.venue)} · ${esc(e.cat)}</p>
      </div>`).join("") || '<p class="empty">No events scheduled.</p>';
  }
  renderSchedule();
  $("#scheduleTabs").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-day]");
    if (!b) return;
    activeDay = +b.dataset.day;
    $$("#scheduleTabs .chip").forEach((c) => c.classList.toggle("active", c === b));
    renderSchedule();
  });

  /* ---------- Form helpers ---------- */
  function validate(form) {
    let ok = true;
    $$("label", form).forEach((label) => {
      const field = $("input, select, textarea", label);
      const err = $(".err", label);
      if (!field || !err) return;
      let msg = "";
      const v = field.value.trim();
      if (field.required && !v) msg = "This field is required.";
      else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = "Enter a valid email.";
      else if (field.name === "phone" && !/^[0-9]{10}$/.test(v)) msg = "Enter a 10-digit phone number.";
      else if (field.minLength > 0 && v && v.length < field.minLength) msg = "Minimum " + field.minLength + " characters.";
      err.textContent = msg;
      label.classList.toggle("invalid", !!msg);
      if (msg) ok = false;
    });
    return ok;
  }
  function flash(el, text, ok) {
    el.textContent = text;
    el.className = "form-msg " + (ok ? "ok" : "bad");
    setTimeout(() => { el.textContent = ""; el.className = "form-msg"; }, 4000);
  }

  /* ---------- Registration ---------- */
  $("#eventSelect").innerHTML = '<option value="">Select an event</option>' + EVENTS.map((e) => `<option>${esc(e.name)}</option>`).join("");

  function renderRegs() {
    const regs = store.get(REG_KEY);
    $("#regCount").textContent = regs.length;
    $("#regList").innerHTML = regs.length
      ? regs.slice().reverse().map((r) => `
        <div class="reg-item">
          <button class="del" data-del="${r.id}" aria-label="Delete registration" title="Delete">🗑️</button>
          <b>${esc(r.name)}</b>
          🎟️ ${esc(r.event)} (${esc(r.type)})<br>
          🏫 ${esc(r.college)} · ${esc(r.year)}<br>
          📧 ${esc(r.email)} · 📞 ${esc(r.phone)}<br>
          <small>🕒 ${esc(r.date)}</small>
        </div>`).join("")
      : '<p class="empty">No registrations yet. Submit the form to see it here.</p>';
  }

  $("#regForm").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const form = ev.target;
    if (!validate(form)) return flash($("#regMsg"), "Please fix the highlighted fields.", false);

    const data = Object.fromEntries(new FormData(form).entries());
    Object.keys(data).forEach((k) => (data[k] = String(data[k]).trim()));
    const regs = store.get(REG_KEY);

    if (regs.some((r) => r.email.toLowerCase() === data.email.toLowerCase() && r.event === data.event)) {
      return flash($("#regMsg"), "This email is already registered for that event.", false);
    }
    data.id = Date.now().toString(36);
    data.date = new Date().toLocaleString();
    regs.push(data);

    if (store.set(REG_KEY, regs)) {
      form.reset();
      renderRegs();
      flash($("#regMsg"), "🎉 Registered! Your submission has been saved.", true);
    } else {
      flash($("#regMsg"), "Could not save. Browser storage may be disabled.", false);
    }
  });

  $("#regList").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-del]");
    if (!b) return;
    store.set(REG_KEY, store.get(REG_KEY).filter((r) => r.id !== b.dataset.del));
    renderRegs();
  });

  $("#clearBtn").addEventListener("click", () => {
    if (store.get(REG_KEY).length && confirm("Delete all saved registrations?")) {
      store.set(REG_KEY, []);
      renderRegs();
    }
  });

  $("#exportBtn").addEventListener("click", () => {
    const regs = store.get(REG_KEY);
    if (!regs.length) return alert("No registrations to export yet.");
    const cols = ["name", "email", "phone", "college", "year", "event", "type", "notes", "date"];
    const cell = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const csv = [cols.join(","), ...regs.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "registrations.csv" });
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  });

  /* ---------- Contact ---------- */
  $("#contactForm").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const form = ev.target;
    if (!validate(form)) return flash($("#contactMsg"), "Please fix the highlighted fields.", false);
    const data = Object.fromEntries(new FormData(form).entries());
    data.date = new Date().toLocaleString();
    const msgs = store.get(MSG_KEY);
    msgs.push(data);
    store.set(MSG_KEY, msgs);
    form.reset();
    flash($("#contactMsg"), "✅ Thanks! Your message has been saved.", true);
  });

  /* ---------- Init ---------- */
  $("#year").textContent = new Date().getFullYear();
  renderRegs();
  showPage();
})();
