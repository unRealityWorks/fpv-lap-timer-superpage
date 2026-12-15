// Feature matrix renderer (FPV Lap Timer Superpage and pages like it). GPL-3.0-or-later.
// Reads data.json next to the page:
//   { title, subject, updated, note, statuses: {y,p,d,n}, projects: [...], groups: [{group, features: [{id, label, hint, cells}]}], updates: [...] }
// A project: { id, name, by, home, repo, image, emulator, emulator_label, emulators: [{label,url}], license, hardware, summary, pinned }
// A cell: "y" | "p" | "d" | "n" | "?" or [status, note]. A missing cell is "n" (not found in its docs).
// Pinned projects stay first in the order given; the rest are sorted by score (has it 1, partly 0.5).
(function () {
  "use strict";
  const $ = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      if (k === "class") e.className = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  };
  const cellOf = (f, id) => {
    const v = f.cells[id];
    if (v == null) return ["n", ""];
    return Array.isArray(v) ? [v[0], v[1] || ""] : [v, ""];
  };
  const WEIGHT = { y: 1, p: 0.5 };
  const safeGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* not kept */ } };

  function render(d) {
    const root = document.getElementById("app");
    const features = d.groups.flatMap((g) => g.features);
    const total = features.length;
    const score = {};
    for (const p of d.projects) score[p.id] = features.reduce((s, f) => s + (WEIGHT[cellOf(f, p.id)[0]] || 0), 0);
    const pinned = d.projects.filter((p) => p.pinned);
    const rest = d.projects.filter((p) => !p.pinned).sort((a, b) => score[b.id] - score[a.id]);
    const order = [...pinned, ...rest];
    const labels = d.statuses || { y: "Has it", p: "Partly", d: "Planned or discussed", n: "Not found" };
    const name = (id) => (d.projects.find((p) => p.id === id) || { name: id }).name;

    // ---- header
    const notesBox = $("input", { type: "checkbox", id: "show-notes" });
    const diffBox = $("input", { type: "checkbox", id: "only-diff" });
    const legend = $("div", { class: "legend", "aria-label": "Legend" },
      ...["y", "p", "d", "n"].map((s) => $("span", {}, $("i", { class: "mark " + s }), labels[s])));
    root.append($("header", { class: "top" },
      $("div", {}, $("h1", {}, ...(() => { const m = d.title.match(/^(.*?)(Scanner|\s\S+)$/) || [, d.title, ""]; return [m[1], $("span", {}, m[2])]; })()),
        $("p", { class: "sub" }, `${d.subject}: ${order.length} projects, ${total} features. ${d.note || ""}`)),
      $("div", { class: "controls" }, legend,
        $("label", { for: "show-notes" }, notesBox, "Show notes"),
        $("label", { for: "only-diff" }, diffBox, "Only where ours differs"))));

    // ---- table
    const head = $("tr", {}, $("th", { class: "corner", scope: "col" },
      $("div", { class: "small" }, "Updated ", $("b", {}, d.updated)),
      $("div", { class: "small" }, "Hover a mark for its note.")));
    for (const p of order) {
      const emus = [];
      if (p.emulator) emus.push({ label: p.emulator_label || "Emulator", url: p.emulator });
      for (const e of p.emulators || []) emus.push(e);
      const pct = Math.round((score[p.id] / total) * 100);
      head.append($("th", { scope: "col", class: p.id === d.owner_project ? "ours" : "" },
        $("div", { class: "proj" },
          p.image ? $("img", { class: "shot", src: p.image, alt: `${p.name} screenshot`, loading: "lazy" })
                  : $("div", { class: "ph", "aria-hidden": "true" }, p.name.slice(0, 2).toUpperCase()),
          p.id === d.owner_project ? $("span", { class: "tag" }, "Ours") : null,
          p.home ? $("a", { class: "name", href: p.home, target: "_blank", rel: "noopener" }, p.name)
                 : $("span", { class: "name" }, p.name),
          $("span", { class: "by" }, p.by + (p.license ? " \u00b7 " + p.license : "")),
          $("div", { class: "emu" }, emus.length ? emus.map((e) => $("a", { href: e.url, target: "_blank", rel: "noopener" }, e.label + " \u2197")) : $("span", {}, "No emulator")),
          $("div", { class: "score", title: "Has it = 1, partly = 0.5" },
            `${score[p.id]} / ${total}`, $("div", { class: "bar" }, $("i", { style: `width:${pct}%` }))),
          p.summary ? $("div", { class: "meta" }, p.summary) : null)));
    }
    const body = $("tbody");
    const rows = [];
    for (const g of d.groups) {
      const gr = $("tr", { class: "group" }, $("th", { class: "g", scope: "rowgroup" }, g.group), ...order.map(() => $("td")));
      body.append(gr);
      const members = [];
      for (const f of g.features) {
        const tr = $("tr", {}, $("th", { scope: "row" }, f.label, f.hint ? $("span", { class: "hint" }, f.hint) : null));
        const states = [];
        for (const p of order) {
          const [s, note] = cellOf(f, p.id);
          states.push(s);
          const label = (labels[s] || "Unknown") + (note ? ": " + note : "");
          tr.append($("td", { class: p.id === d.owner_project ? "ours" : "" },
            $("span", { class: "cell", title: `${p.name}: ${label}`, "aria-label": `${p.name}: ${label}` },
              $("i", { class: "mark " + (labels[s] ? s : "u") }), note ? $("span", { class: "note" }, note) : null)));
        }
        const ours = cellOf(f, d.owner_project)[0];
        const oursHas = ours === "y";
        const othersHave = order.some((p) => p.id !== d.owner_project && cellOf(f, p.id)[0] === "y");
        tr.dataset.diff = String(!oursHas && othersHave || oursHas && !othersHave || ours === "p" || ours === "d");
        body.append(tr);
        members.push(tr);
      }
      rows.push({ gr, members });
    }
    const table = $("table", {}, $("thead", {}, head), body);
    root.append($("div", { class: "scroller", tabindex: "0", "aria-label": "Feature matrix" }, table));

    // ---- below: updates and how this page is kept
    const ups = (d.updates || []).slice().sort((a, b) => b.date.localeCompare(a.date));
    root.append($("section", { class: "below" },
      $("div", {}, $("h2", {}, "Recent updates"),
        ups.length ? $("ul", { class: "updates" }, ups.map((u) => $("li", {}, $("time", {}, u.date), $("span", {}, $("b", {}, name(u.project)), ": ", u.text))))
                   : $("p", { class: "small" }, "None recorded yet.")),
      $("div", {}, $("h2", {}, "Hardware"),
        $("ul", { class: "updates" }, order.map((p) => $("li", {}, $("b", {}, p.name), $("span", { class: "small" }, p.hardware || ""))))),
      $("div", {}, $("h2", {}, "About this page"),
        $("p", { class: "small" }, "Marks come from each project's README and docs, checked on the date at the top. Ours also lists what we have discussed. Projects after the first two are ordered by score."),
        $("p", { class: "small" }, "To refresh it, ask Claude for a project update: it runs ", $("code", {}, "docs/competition/refresh.py"), " in the widscan58lcd repo, edits ", $("code", {}, "data.json"), " and republishes."))));

    // ---- toggles (remembered per viewer)
    const apply = () => {
      document.body.classList.toggle("notes", notesBox.checked);
      for (const { gr, members } of rows) {
        let shown = 0;
        for (const tr of members) {
          const hide = diffBox.checked && tr.dataset.diff !== "true";
          tr.hidden = hide;
          if (!hide) shown++;
        }
        gr.hidden = shown === 0;
      }
      safeSet("cs-notes", notesBox.checked ? "1" : "0");
      safeSet("cs-diff", diffBox.checked ? "1" : "0");
    };
    notesBox.checked = safeGet("cs-notes") === "1";
    diffBox.checked = safeGet("cs-diff") === "1";
    notesBox.onchange = diffBox.onchange = apply;
    apply();
  }

  fetch("data.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error("data.json: HTTP " + r.status); return r.json(); })
    .then(render)
    .catch((e) => {
      document.getElementById("app").append($("p", { class: "sub" }, "The matrix could not load its data (" + e.message + "). Reload the page; if it stays, the page needs republishing."));
    });
})();
