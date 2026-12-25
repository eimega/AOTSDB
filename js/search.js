// DM search — loads data/index.json and filters it as you type.
// Links work too: ?q=fireball  ?type=rules  ?q=etharis&type=campaign
(function () {
  "use strict";

  const input = document.getElementById("q");
  const chipsEl = document.getElementById("chips");
  const countEl = document.getElementById("count");
  const resultsEl = document.getElementById("results");

  let items = [];
  let activeType = "all";

  // lower case, no accents, so "Blütmond" matches "blutmond"
  const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const params = new URLSearchParams(location.search);
  input.value = params.get("q") || "";
  activeType = norm(params.get("type") || "all");

  fetch("data/index.json", { cache: "no-cache" })
    .then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then((data) => {
      if (!Array.isArray(data)) throw new Error("index.json should be a list [ ... ]");
      items = data.filter(valid).map(prepare);
      buildChips();
      render();
    })
    .catch((err) => {
      console.error(err);
      const fileHint = location.protocol === "file:"
        ? " Opening index.html straight from your computer blocks this, so put it on a web server (see README.txt)."
        : " Check data/index.json for a missing comma or quote.";
      showMessage("The search list couldn't load." + fileHint);
    });

  function valid(e, i) {
    const ok = e && typeof e.title === "string" && typeof e.url === "string" && /^https?:\/\//i.test(e.url);
    if (!ok) console.warn("Skipped entry " + (i + 1) + " in index.json: it needs a title and a url starting with https://", e);
    return ok;
  }

  function prepare(e) {
    const tags = Array.isArray(e.tags) ? e.tags.map(String) : [];
    const type = String(e.type || "other").trim() || "other";
    return {
      title: e.title.trim(),
      type,
      typeKey: norm(type),
      tags,
      description: String(e.description || ""),
      url: e.url.trim(),
      suggest: e.suggest === true,
      // optional "search": an address with {q} where the search words go
      search: typeof e.search === "string" && /^https:\/\//i.test(e.search) && e.search.includes("{q}") ? e.search : "",
      _title: norm(e.title),
      _type: norm(type),
      _tags: tags.map(norm).join(" | "),
      _desc: norm(e.description)
    };
  }

  function buildChips() {
    const counts = new Map();
    items.forEach((it) => {
      if (!counts.has(it.typeKey)) counts.set(it.typeKey, { label: it.type, n: 0 });
      counts.get(it.typeKey).n++;
    });
    if (activeType !== "all" && !counts.has(activeType)) activeType = "all";

    chipsEl.textContent = "";
    chipsEl.appendChild(chip("all", "All", items.length));
    counts.forEach((v, key) => chipsEl.appendChild(chip(key, v.label, v.n)));
  }

  function chip(key, label, n) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.dataset.type = key;
    b.setAttribute("aria-pressed", String(key === activeType));
    b.textContent = pretty(label);
    const c = document.createElement("span");
    c.className = "n";
    c.textContent = n;
    b.appendChild(c);
    b.addEventListener("click", () => {
      activeType = key;
      chipsEl.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.type === key)));
      render();
    });
    return b;
  }

  // every word must match somewhere; title matches rank highest
  function score(it, terms) {
    let total = 0;
    for (const t of terms) {
      let s = 0;
      if (it._title === t) s = 100;
      else if (it._title.startsWith(t)) s = 60;
      else if (it._title.includes(t)) s = 40;
      else if (it._tags.includes(t)) s = 25;
      else if (it._type.includes(t)) s = 15;
      else if (it._desc.includes(t)) s = 10;
      if (!s) return 0;
      total += s;
    }
    return total;
  }

  function render() {
    const q = norm(input.value).trim();
    const terms = q.split(/\s+/).filter(Boolean);
    let list = items.filter((it) => activeType === "all" || it.typeKey === activeType);

    if (terms.length) {
      list = list
        .map((it, i) => ({ it, i, s: score(it, terms) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || a.i - b.i)
        .map((x) => x.it);
    }

    updateUrl();
    resultsEl.textContent = "";

    const raw = input.value.trim();
    const fallback = items.filter((it) => it.suggest);

    if (!list.length) {
      countEl.textContent = "";
      if (!terms.length) { showMessage("Nothing here yet."); return; }
      if (!fallback.length) { showMessage("Nothing matches \u201c" + raw + "\u201d. Try fewer words, or pick All."); return; }
      showMessage("Nothing in your list for \u201c" + raw + "\u201d. Press Enter to search D&D Beyond, or pick one:");
      fallback.forEach((it) => resultsEl.appendChild(card(it, [], raw)));
      return;
    }

    countEl.textContent = list.length === 1 ? "1 result" : list.length + " results";
    const frag = document.createDocumentFragment();
    // after your own results, one row to look further on D&D Beyond
    const further = terms.length ? fallback.find((it) => it.search) : null;
    list.forEach((it) => frag.appendChild(card(it, terms, it === further ? raw : "")));
    if (further && !list.includes(further)) {
      const label = document.createElement("li");
      label.className = "further";
      label.textContent = "Not it?";
      frag.append(label, card(further, [], raw));
    }
    resultsEl.appendChild(frag);
  }

  // q given: a "search" entry opens already searching for those words
  function card(it, terms, q) {
    const searching = Boolean(q && it.search);
    const href = searching ? it.search.split("{q}").join(encodeURIComponent(q)) : it.url;
    const li = document.createElement("li");
    li.className = "result" + (searching ? " searching" : "");
    const a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";

    const top = document.createElement("div");
    top.className = "top";
    const h = document.createElement("h3");
    highlight(h, searching ? it.title + " for \u201c" + q + "\u201d" : it.title, terms);
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = pretty(it.type);
    badge.dataset.type = it.typeKey;
    top.append(h, badge);
    a.appendChild(top);

    if (it.description) {
      const p = document.createElement("p");
      p.textContent = it.description;
      a.appendChild(p);
    }
    const host = document.createElement("div");
    host.className = "host";
    try {
      const u = new URL(href);
      host.textContent = u.hostname.replace(/^www\./, "") + (u.pathname !== "/" ? u.pathname : "") + (searching ? decodeURIComponent(u.search) : "");
    } catch (e) {
      host.textContent = it.url;
    }
    a.appendChild(host);
    li.appendChild(a);
    return li;
  }

  // wraps matched words in the title with <mark>, built safely as text nodes
  function highlight(el, text, terms) {
    const n = norm(text);
    const marks = new Array(text.length).fill(false);
    // only safe to map positions when normalising didn't change the length
    if (terms.length && n.length === text.length) {
      terms.forEach((t) => {
        let i = n.indexOf(t);
        while (i !== -1) {
          for (let k = i; k < i + t.length; k++) marks[k] = true;
          i = n.indexOf(t, i + t.length);
        }
      });
    }
    let buf = "", on = false;
    const flush = () => {
      if (!buf) return;
      if (on) { const m = document.createElement("mark"); m.textContent = buf; el.appendChild(m); }
      else el.appendChild(document.createTextNode(buf));
      buf = "";
    };
    for (let i = 0; i < text.length; i++) {
      if (marks[i] !== on) { flush(); on = marks[i]; }
      buf += text[i];
    }
    flush();
  }

  // "dm notes" -> "DM notes"
  function pretty(label) {
    const s = label.charAt(0).toUpperCase() + label.slice(1);
    return s.replace(/\b(dm|npc|npcs|aots)\b/gi, (w) => w.toUpperCase().replace("NPCS", "NPCs"));
  }

  function showMessage(msg) {
    resultsEl.textContent = "";
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = msg;
    resultsEl.appendChild(li);
  }

  function updateUrl() {
    const p = new URLSearchParams();
    if (input.value.trim()) p.set("q", input.value.trim());
    if (activeType !== "all") p.set("type", activeType);
    const qs = p.toString();
    try { history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "")); } catch (e) { /* some hosts block this; search still works */ }
  }

  input.addEventListener("input", render);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const first = resultsEl.querySelector(".result a");
      if (first) first.click();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== input) {
      e.preventDefault();
      input.focus();
      input.select();
    }
  });
})();
