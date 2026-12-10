"use strict";
// Review Room web app: projects -> videos -> player (comments, drawings, versions, compare). No build step, no libraries.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const STATUS = { "": "No status", "needs-review": "Needs review", "in-progress": "In progress", "changes": "Changes requested", "approved": "Approved" };
const COLORS = ["#ff3b30", "#ffd60a", "#34c759", "#0a84ff", "#ffffff"];
let INFO = { role: "guest" }, ME = localStorage.getItem("rrName") || "", PROJ = null, R = {}, pollT = 0, TEARDOWN = [];
const owner = () => INFO.role === "owner";

// ---------------------------------------------------------------- small helpers
async function api(method, url, body) {
  const r = await fetch(url, { method, headers: body !== undefined ? { "Content-Type": "application/json" } : {}, body: body !== undefined ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `request failed (${r.status})`);
  return j;
}
function toast(msg, err) { const t = $("#toast"); t.textContent = msg; t.className = "on" + (err ? " err" : ""); clearTimeout(t._h); t._h = setTimeout(() => t.className = "", 2600); }
const hue = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
const avatar = (n, sm) => `<span class="av${sm ? " sm" : ""}" style="background:hsl(${hue(n)} 70% 66%)">${esc(((n || "?").trim()[0] || "?").toUpperCase())}</span>`;
function ago(s) {
  const d = (Date.now() - new Date(String(s).replace(" ", "T"))) / 1000;
  if (!s || isNaN(d)) return "";
  if (d < 60) return "just now"; if (d < 3600) return Math.floor(d / 60) + "m ago"; if (d < 86400) return Math.floor(d / 3600) + "h ago";
  if (d < 7 * 86400) return Math.floor(d / 86400) + "d ago"; return String(s).slice(0, 10);
}
const tcode = (t, fps) => { const r = Math.max(1, Math.round(fps || 30)), f = Math.round((t || 0) * r), s = Math.floor(f / r); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, f % r].map(n => String(n).padStart(2, "0")).join(":"); };
const stChip = s => `<span class="st ${esc(s || "")}">${esc(STATUS[s || ""])}</span>`;
const media = (pid, aid, f) => `media/${pid}/${aid}/${f}`;
function on(target, ev, fn, opt) { target.addEventListener(ev, fn, opt); TEARDOWN.push(() => target.removeEventListener(ev, fn, opt)); }
function cleanup() { TEARDOWN.forEach(f => f()); TEARDOWN = []; clearInterval(pollT); }
const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
function crumbs(items) { $("#crumbs").innerHTML = items.map((x, i) => `<span>/</span>` + (i === items.length - 1 || !x[1] ? `<b>${esc(x[0])}</b>` : `<a href="${x[1]}">${esc(x[0])}</a>`)).join(""); }

function ask(title, label, value = "", okText = "Save") {
  return new Promise(res => {
    const d = document.createElement("div"); d.className = "dlg";
    d.innerHTML = `<form><h3>${esc(title)}</h3>${label ? `<span class="mut">${esc(label)}</span>` : ""}<input name="v" maxlength="120" value="${esc(value)}" required><div class="row"><button type="button" class="ghost">Cancel</button><button class="pri">${esc(okText)}</button></div></form>`;
    document.body.appendChild(d);
    const f = $("form", d), done = v => { d.remove(); res(v); };
    f.v.focus(); f.v.select();
    f.onsubmit = e => { e.preventDefault(); done(f.v.value.trim()); };
    $(".ghost", d).onclick = () => done("");
    d.onkeydown = e => { if (e.key === "Escape") done(""); };
    d.onclick = e => { if (e.target === d) done(""); };
  });
}
async function askName() { const n = await ask("Your name", "Shown on your comments and replies.", ME); if (n) { ME = n.slice(0, 40); localStorage.setItem("rrName", ME); whoBtn(); } return n; }
async function needName() { return ME || await askName(); }
function whoBtn() { $("#who").innerHTML = ME ? `${avatar(ME, true)} ${esc(ME)}` : "Set your name"; }
$("#who").onclick = askName;

// ---------------------------------------------------------------- routing
function parse() {
  const h = location.hash.replace(/^#/, "") || "/"; let m;
  if ((m = h.match(/^\/p\/([a-z0-9-]+)\/a\/([a-z0-9-]+)\/compare\/(\d+)-(\d+)$/))) return { view: "compare", pid: m[1], aid: m[2], l: +m[3], r: +m[4] };
  if ((m = h.match(/^\/p\/([a-z0-9-]+)\/a\/([a-z0-9-]+)(?:\/v(\d+))?$/))) return { view: "player", pid: m[1], aid: m[2], v: m[3] ? +m[3] : 0 };
  if ((m = h.match(/^\/p\/([a-z0-9-]+)$/))) return { view: "project", pid: m[1] };
  return { view: "home" };
}
async function go() {
  cleanup(); R = parse();
  try {
    if (R.view === "home") return await home();
    PROJ = await api("GET", `/api/projects/${R.pid}`);
    ({ project: projectView, player: playerView, compare: compareView })[R.view]();
  } catch (e) { $("#view").innerHTML = `<div class="page"><div class="empty">${esc(e.message)}</div></div>`; }
}
function poll(onChange) {
  pollT = setInterval(async () => {
    if (document.hidden) return;
    try {
      const r = await api("GET", `/api/projects/${PROJ.id}?rev=${PROJ.rev}`);
      $("#live").classList.remove("off");
      if (!r.same) { PROJ = r; onChange(); }
    } catch (e) { $("#live").classList.add("off"); }
  }, 3000);
}
async function reload() { PROJ = await api("GET", `/api/projects/${PROJ.id}`); }

// ---------------------------------------------------------------- home
async function home() {
  crumbs([]);
  const list = await api("GET", "/api/projects");
  $("#view").innerHTML = `<div class="page"><div class="bar"><h1>Projects</h1><span class="grow"></span>${owner() ? `<button class="pri" id="newp">+ New project</button>` : ""}</div>
    ${list.length ? `<div class="cards">${list.map(p => `<a class="card" href="#/p/${p.id}"><div class="th"${p.poster ? ` style="background-image:url('${esc(p.poster)}')"` : ""}>${p.poster ? "" : "No videos yet"}${p.open ? `<span class="cb" title="Open comments">${p.open}</span>` : ""}</div>
      <div class="bd"><h3>${esc(p.title)}</h3><div class="meta"><span>${p.assets} video${p.assets === 1 ? "" : "s"}</span><span>updated ${ago(p.updated)}</span></div></div></a>`).join("")}</div>`
      : `<div class="empty">${owner() ? "No projects yet. Create one, then drop videos into it." : "Nothing has been shared here yet."}</div>`}</div>`;
  if (owner()) $("#newp").onclick = async () => { const t = await ask("New project", "Project name", "", "Create"); if (!t) return; const p = await api("POST", "/api/projects", { title: t }); location.hash = `#/p/${p.id}`; };
}

// ---------------------------------------------------------------- project: videos grid + upload
function upload(files, asset, done) {
  const zone = $("#uploads");
  for (const f of files) {
    if (!/\.(mp4|mov|webm|m4v)$/i.test(f.name)) { toast(`${f.name}: use mp4, mov, webm or m4v`, true); continue; }
    const row = document.createElement("div");
    row.innerHTML = `<div class="row"><span>${esc(f.name)}${asset ? " (new version)" : ""}</span><span class="grow"></span><span class="mut pct">0%</span></div><div class="prog"><i></i></div>`;
    zone.appendChild(row);
    const x = new XMLHttpRequest();
    x.open("POST", `/api/projects/${PROJ.id}/upload?name=${encodeURIComponent(f.name)}${asset ? `&asset=${encodeURIComponent(asset)}` : ""}`);
    x.setRequestHeader("Content-Type", f.type && f.type.startsWith("video/") ? f.type : "application/octet-stream");
    x.upload.onprogress = e => { const p = Math.round(100 * e.loaded / e.total); $("i", row).style.width = p + "%"; $(".pct", row).textContent = p < 100 ? p + "%" : "processing..."; };
    x.onload = async () => {
      row.remove();
      let j = {}; try { j = JSON.parse(x.responseText || "{}"); } catch (e) {}
      if (x.status >= 300) return toast(j.error || "Upload failed", true);
      toast(asset ? `Added version ${j.v}` : `Uploaded ${f.name}`);
      await reload(); done && done(j);
    };
    x.onerror = () => { row.remove(); toast("Upload failed", true); };
    x.send(f);
  }
}
function projectView() {
  const own = owner();
  $("#view").innerHTML = `<div class="page"><div class="bar"><h1 id="ptitle"></h1><span class="mut" id="pcount"></span><span class="grow"></span>
    ${own ? `<button id="ren" class="ghost">Rename</button><button class="pri" id="up">+ Upload videos</button><input type="file" id="file" accept="video/*,.mov,.m4v" multiple hidden>` : ""}</div>
    ${own ? `<div class="dropzone" id="dz">Drop videos here to add them. Drop onto a video to add a <b>new version</b> of it.</div>` : ""}
    <div id="uploads"></div><div id="grid"></div></div>`;
  const draw = () => {
    crumbs([[PROJ.title]]); $("#ptitle").textContent = PROJ.title;
    $("#pcount").textContent = `${PROJ.assets.length} video${PROJ.assets.length === 1 ? "" : "s"}`;
    const open = aid => PROJ.comments.filter(c => c.asset === aid && c.status === "open").length;
    $("#grid").innerHTML = PROJ.assets.length ? `<div class="cards">${PROJ.assets.map(a => {
      const v = a.versions[a.versions.length - 1], n = open(a.id);
      const th = v.poster ? `style="background-image:url('${esc(media(PROJ.id, a.id, v.poster))}')"` : "";
      return `<div class="card" data-a="${esc(a.id)}"><div class="th" ${th}>${v.poster ? "" : `<video src="${esc(media(PROJ.id, a.id, v.file))}#t=0.5" preload="metadata" muted></video>`}
        <span class="vb">v${v.n}</span>${n ? `<span class="cb" title="Open comments">${n}</span>` : ""}</div>
        <div class="bd"><h3 title="${esc(a.title)}">${esc(a.title)}</h3><div class="meta">${stChip(v.status)}${v.dur ? `<span>${v.dur.toFixed(1)} s</span>` : ""}<span>${ago(v.created)}</span>
        ${own ? `<span class="grow"></span><button class="ghost icon" data-ren title="Rename">&#9998;</button><button class="ghost icon" data-del title="Remove (moves to data/trash)">&#128465;</button>` : ""}</div></div></div>`;
    }).join("")}</div>` : `<div class="empty">No videos yet.${own ? " Drop some above or press Upload." : ""}</div>`;
    $$(".card", $("#grid")).forEach(c => {
      const aid = c.dataset.a;
      c.onclick = e => { if (e.target.closest("button")) return; location.hash = `#/p/${PROJ.id}/a/${aid}`; };
      if (!own) return;
      $("[data-ren]", c).onclick = async () => { const a = PROJ.assets.find(x => x.id === aid), t = await ask("Rename video", "", a.title); if (!t) return; PROJ = await api("PATCH", `/api/projects/${PROJ.id}/assets/${aid}`, { title: t }); draw(); };
      $("[data-del]", c).onclick = async () => { if (!confirm("Remove this video and its comments? It is moved to data/trash, not deleted.")) return; PROJ = await api("DELETE", `/api/projects/${PROJ.id}/assets/${aid}`, {}); draw(); };
      c.ondragover = e => { e.preventDefault(); e.stopPropagation(); c.classList.add("drop"); };
      c.ondragleave = () => c.classList.remove("drop");
      c.ondrop = e => { e.preventDefault(); e.stopPropagation(); c.classList.remove("drop"); upload(e.dataTransfer.files, aid, draw); };
    });
  };
  draw(); poll(draw);
  if (!own) return;
  $("#up").onclick = () => $("#file").click();
  $("#file").onchange = e => { upload(e.target.files, null, draw); e.target.value = ""; };
  $("#ren").onclick = async () => { const t = await ask("Rename project", "", PROJ.title); if (!t) return; PROJ = await api("PATCH", `/api/projects/${PROJ.id}`, { title: t }); draw(); };
  const dz = $("#dz");
  on(document, "dragover", e => { e.preventDefault(); dz.classList.add("on"); });
  on(document, "dragleave", e => { if (!e.relatedTarget) dz.classList.remove("on"); });
  on(document, "drop", e => { e.preventDefault(); dz.classList.remove("on"); upload(e.dataTransfer.files, null, draw); });
}

// ---------------------------------------------------------------- shared transport (play, frame step, scrub, keys)
function transport(vids, fps, dur, onTick) {
  const vd = vids[0];
  const tick = () => {
    const D = dur() || 1, t = vd.currentTime;
    $("#fill").style.width = 100 * t / D + "%"; $("#head").style.left = 100 * t / D + "%";
    $("#tc").textContent = tcode(t, fps); $("#pp").innerHTML = vd.paused ? "&#9654;" : "&#10074;&#10074;";
    onTick && onTick();
  };
  let raf = 0;
  const loop = () => { tick(); if (!vd.paused) raf = requestAnimationFrame(loop); };
  const seek = t => { const D = dur() || 0; vids.forEach(v => v.currentTime = Math.max(0, Math.min(t, (v.duration || D) - 0.001))); tick(); };
  const play = () => { if (vd.paused) { vids.forEach(v => v.play().catch(() => {})); } else vids.forEach(v => v.pause()); };
  const step = n => { vids.forEach(v => v.pause()); seek(vd.currentTime + n); };
  vd.onplay = () => { cancelAnimationFrame(raf); loop(); };
  vd.onpause = vd.onseeked = vd.onloadedmetadata = tick;
  TEARDOWN.push(() => { cancelAnimationFrame(raf); vids.forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); }); });
  $("#pp").onclick = play;
  $("#fb").onclick = () => step(-1 / fps); $("#ff").onclick = () => step(1 / fps);
  $("#rate").onchange = e => vids.forEach(v => v.playbackRate = +e.target.value);
  const tr = $("#track");
  const at = e => { const r = tr.getBoundingClientRect(); return (e.clientX - r.left) / r.width * (dur() || 0); };
  tr.onpointerdown = e => { if (e.target.closest(".mk")) return; tr.setPointerCapture(e.pointerId); vids.forEach(v => v.pause()); seek(at(e)); tr.onpointermove = m => seek(at(m)); };
  tr.onpointerup = () => tr.onpointermove = null;
  $("#fs").onclick = () => document.fullscreenElement ? document.exitFullscreen() : $("#box").requestFullscreen().catch(() => {});
  on(document, "keydown", e => {
    if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === " " || k === "k" || k === "K") { e.preventDefault(); play(); }
    else if (k === "ArrowLeft") { e.preventDefault(); step(e.shiftKey ? -1 : -1 / fps); }
    else if (k === "ArrowRight") { e.preventDefault(); step(e.shiftKey ? 1 : 1 / fps); }
    else if (k === "j" || k === "J") step(-1);
    else if (k === "l" || k === "L") step(1);
    else if (k === "Home") seek(0);
    else if (k === "f" || k === "F") $("#fs").click();
    else if (k === "m" || k === "M") $("#snd").click();
  });
  return { seek, tick, play };
}
const ctlHtml = extra => `<div class="ctl"><div class="track" id="track"><div class="rail"></div><div class="fill" id="fill"></div><div id="marks"></div><div class="head" id="head"></div></div>
  <div class="row"><button id="pp" class="icon" title="Play / pause (Space)">&#9654;</button><button id="fb" class="icon" title="Previous frame (Left)">&#8249;</button><button id="ff" class="icon" title="Next frame (Right)">&#8250;</button>
  <span class="tc" id="tc">00:00:00:00</span><span class="mut" id="durl"></span><span class="grow"></span>${extra || ""}
  <select id="rate" title="Speed"><option value="0.25">0.25x</option><option value="0.5">0.5x</option><option value="1" selected>1x</option><option value="1.5">1.5x</option><option value="2">2x</option></select>
  <button id="snd" class="icon" title="Sound (M)">&#128266;</button><button id="fs" class="icon" title="Full screen (F)">&#x26F6;</button></div></div>`;
function fitter(stages, vids, gap) {
  const box = $("#box");
  const fit = () => {
    const n = stages.length, W = (box.clientWidth - 24 - gap * (n - 1)) / n, H = box.clientHeight - 24;
    stages.forEach((st, i) => {
      const v = vids[i], vw = v.videoWidth || 16, vh = v.videoHeight || 9, s = Math.max(0.01, Math.min(W / vw, H / vh));
      st.style.width = Math.floor(vw * s) + "px"; st.style.height = Math.floor(vh * s) + "px";
    });
  };
  const ro = new ResizeObserver(fit); ro.observe(box); TEARDOWN.push(() => ro.disconnect());
  vids.forEach(v => v.addEventListener("loadedmetadata", fit));
  return fit;
}

// ---------------------------------------------------------------- player
function playerView() {
  const a = PROJ.assets.find(x => x.id === R.aid);
  if (!a) throw new Error("This video is not in the project any more.");
  let v = a.versions.find(x => x.n === R.v) || a.versions[a.versions.length - 1];
  const fps = a.fps || v.fps || 30, own = owner();
  let filter = localStorage.getItem("rrFilter") || "all", allv = localStorage.getItem("rrAllV") === "1";
  let sel = sessionStorage.getItem("rrSel") || null; sessionStorage.removeItem("rrSel");
  const C = { tool: null, color: COLORS[0], pin: null, shapes: [], cur: null, t: null };   // the comment being written
  crumbs([[PROJ.title, `#/p/${PROJ.id}`], [a.title]]);
  $("#view").innerHTML = `<div class="rev"><div class="left">
    <div class="ptop"><a class="ghost" href="#/p/${PROJ.id}" title="Back to the project">&#8592;</a><h2 title="${esc(a.title)}">${esc(a.title)}</h2>
      <select id="ver" title="Version"></select><select id="stat" class="stsel" title="Review status of this version">${Object.keys(STATUS).map(k => `<option value="${k}">${STATUS[k]}</option>`).join("")}</select>
      <button id="cmp" title="Compare two versions side by side">Compare</button>${own ? `<button id="addv" title="Upload a new version of this video">+ Version</button><input type="file" id="vfile" accept="video/*,.mov,.m4v" hidden>` : ""}
      <span class="grow"></span><span class="mut" id="vinfo"></span></div>
    <div id="uploads" style="padding:0 16px"></div>
    <div class="box" id="box"><div class="stage" id="stage"><video id="vd" playsinline preload="auto"></video><canvas id="cv"></canvas></div></div>
    ${ctlHtml()}</div>
    <div class="right"><div class="tabs">${["all", "open", "resolved"].map(f => `<button data-f="${f}">${f[0].toUpperCase() + f.slice(1)} <span class="mut" data-n="${f}"></span></button>`).join("")}
      <label title="Also show comments made on other versions"><input type="checkbox" id="allv"> All versions</label></div>
    <div class="clist" id="clist"></div>
    <div class="composer">
      <div class="tools" id="tools"><button data-t="pin" title="Pin a spot">&#128205; Pin</button><button data-t="pen" title="Draw freehand">&#9998;</button><button data-t="arrow" title="Arrow">&#10138;</button><button data-t="rect" title="Box">&#9645;</button><button data-t="ellipse" title="Circle">&#9711;</button>
        ${COLORS.map(c => `<button class="sw" data-c="${c}" style="background:${c}" title="Colour"></button>`).join("")}<span class="grow"></span><button id="undo" class="ghost" title="Undo last mark (Ctrl+Z)">&#8630;</button><button id="clr" class="ghost" title="Clear marks">&#10005;</button></div>
      <textarea id="txt" rows="3" placeholder="Leave a comment..."></textarea>
      <div class="row"><span class="chip" id="at" title="The comment goes on this frame">00:00:00:00</span><span class="hint" id="hint"></span><span class="grow"></span><button class="pri" id="send">Comment</button></div>
      <div class="hint"><kbd>Space</kbd> play <kbd>&#8592;</kbd><kbd>&#8594;</kbd> frame <kbd>Shift</kbd>+arrow 1 s <kbd>C</kbd> comment <kbd>Ctrl</kbd>+<kbd>Enter</kbd> send</div>
    </div></div></div>`;
  const vd = $("#vd"), cv = $("#cv"), stage = $("#stage");
  vd.src = media(PROJ.id, a.id, v.file); if (v.poster) vd.poster = media(PROJ.id, a.id, v.poster);
  const fit = fitter([stage], [vd], 0);
  vd.addEventListener("loadedmetadata", () => { fit(); sizeCanvas(); if (sel) { const c = PROJ.comments.find(x => x.id === sel); if (c) T.seek(c.t); } });
  const cro = new ResizeObserver(() => sizeCanvas()); cro.observe(stage); TEARDOWN.push(() => cro.disconnect());
  function sizeCanvas() { cv.width = Math.round(stage.clientWidth * devicePixelRatio); cv.height = Math.round(stage.clientHeight * devicePixelRatio); paint(); }
  const dur = () => vd.duration || v.dur || 0;
  const T = transport([vd], fps, dur, () => { paint(); if (C.t == null) $("#at").textContent = tcode(vd.currentTime, fps); markCur(); });

  // header: versions, status, info
  const fillHeader = () => {
    const a2 = PROJ.assets.find(x => x.id === a.id) || a;
    const openOf = n => PROJ.comments.filter(c => c.asset === a.id && c.v === n && c.status === "open").length;
    $("#ver").innerHTML = [...a2.versions].reverse().map((x, i) => `<option value="${x.n}"${x.n === v.n ? " selected" : ""}>v${x.n}${i === 0 ? " (latest)" : ""}${openOf(x.n) ? ` - ${openOf(x.n)} open` : ""}</option>`).join("");
    const cur = a2.versions.find(x => x.n === v.n) || v; v = cur;
    $("#stat").value = v.status || ""; $("#stat").className = "stsel st " + (v.status || "");
    $("#cmp").disabled = a2.versions.length < 2;
    $("#vinfo").textContent = [v.w && v.h ? `${v.w}x${v.h}` : "", `${+fps.toFixed(2)} fps`, v.dur ? `${v.dur.toFixed(1)} s` : "", v.name].filter(Boolean).join("  ·  ");
    $("#durl").textContent = v.dur ? "/ " + tcode(v.dur, fps) : "";
  };
  $("#ver").onchange = e => { location.hash = `#/p/${PROJ.id}/a/${a.id}/v${e.target.value}`; };
  $("#stat").onchange = async e => { try { PROJ = await api("PATCH", `/api/projects/${PROJ.id}/assets/${a.id}`, { status: e.target.value || "none", v: v.n }); fillHeader(); toast(`v${v.n}: ${STATUS[e.target.value]}`); } catch (err) { toast(err.message, true); } };
  $("#cmp").onclick = () => { const vs = a.versions.map(x => x.n), other = v.n === vs[vs.length - 1] ? vs[vs.length - 2] : vs[vs.length - 1]; location.hash = `#/p/${PROJ.id}/a/${a.id}/compare/${Math.min(other, v.n)}-${Math.max(other, v.n)}`; };
  if (own) {
    $("#addv").onclick = () => $("#vfile").click();
    $("#vfile").onchange = e => { upload(e.target.files, a.id, j => { location.hash = `#/p/${PROJ.id}/a/${a.id}/v${j.v}`; }); e.target.value = ""; };
  }
  $("#snd").onclick = () => { vd.muted = !vd.muted; $("#snd").innerHTML = vd.muted ? "&#128263;" : "&#128266;"; };

  // comments
  const mineV = () => PROJ.comments.filter(c => c.asset === a.id && c.v === v.n).sort((x, y) => x.t - y.t || String(x.created).localeCompare(y.created));
  const numOf = c => mineV().indexOf(c) + 1;
  const visible = () => PROJ.comments.filter(c => c.asset === a.id && (allv || c.v === v.n) && (filter === "all" || c.status === filter))
    .sort((x, y) => (x.v === v.n ? 0 : 1) - (y.v === v.n ? 0 : 1) || y.v - x.v || x.t - y.t || String(x.created).localeCompare(String(y.created)));
  const cHtml = c => {
    const old = c.v !== v.n, canEdit = own || c.author === ME;
    return `<div class="cm ${c.status}${old ? " old" : ""}${sel === c.id ? " sel" : ""}" data-id="${c.id}">
      <div class="hd">${avatar(c.author)}<b>${esc(c.author)}</b><span class="when" title="${esc(c.created)}">${ago(c.created)}</span><span class="num">${old ? "" : "#" + numOf(c)}</span></div>
      <div class="bdy">${old ? `<span class="vtag" title="Written on version ${c.v}">v${c.v}</span>` : ""}<a class="tcl">${tcode(c.t, fps)}</a>${c.draw && c.draw.length ? `<span class="dtag" title="Has a drawing">&#9998;</span>` : c.x != null ? `<span class="dtag" title="Pinned spot">&#128205;</span>` : ""}${esc(c.text)}${c.edited ? ` <span class="edited">(edited)</span>` : ""}</div>
      ${(c.replies || []).length ? `<div class="reps">${c.replies.map(r => `<div class="rep"><div class="hd">${avatar(r.author, true)}<b>${esc(r.author)}</b><span class="when">${ago(r.created)}</span></div><div class="bdy" style="margin:2px 0 0">${esc(r.text)}</div></div>`).join("")}</div>` : ""}
      <div class="acts"><button data-a="reply">Reply</button>${canEdit ? `<button data-a="edit">Edit</button>` : ""}<span class="sp"></span>
      <button data-a="res">${c.status === "open" ? "&#10003; Resolve" : "&#8634; Reopen"}</button>${own ? `<button data-a="del" title="Delete">&#128465;</button>` : ""}</div></div>`;
  };
  const busy = () => !!$(".inl") || document.activeElement === $("#txt") && $("#txt").value;
  function drawList(force) {
    if (!force && $(".inl")) return;
    const all = PROJ.comments.filter(c => c.asset === a.id && (allv || c.v === v.n));
    ["all", "open", "resolved"].forEach(f => { $(`[data-n="${f}"]`).textContent = (f === "all" ? all : all.filter(c => c.status === f)).length || ""; });
    $$(".tabs [data-f]").forEach(b => b.classList.toggle("on", b.dataset.f === filter));
    $("#allv").checked = allv;
    const list = visible();
    $("#clist").innerHTML = list.length ? list.map(cHtml).join("") : `<div class="empty">${filter === "all" ? "No comments yet. Pause on a frame, pick Pin or a drawing tool if you want to mark something, and write below." : `No ${filter} comments.`}</div>`;
    $$("#clist .cm").forEach(el => {
      const c = PROJ.comments.find(x => x.id === el.dataset.id);
      el.onclick = e => { if (e.target.closest("button,textarea,.inl")) return; select(c); };
      $$("[data-a]", el).forEach(b => b.onclick = () => act(b.dataset.a, c, el));
    });
    drawMarks();
  }
  function drawMarks() {
    const D = dur() || 1;
    $("#marks").innerHTML = mineV().map(c => `<i class="mk ${c.status}" data-id="${c.id}" style="left:${100 * c.t / D}%;background:hsl(${hue(c.author)} 70% 66%)" title="#${numOf(c)} ${esc(c.author)}: ${esc(c.text)}">${numOf(c)}</i>`).join("");
    $$("#marks .mk").forEach(m => m.onclick = e => { e.stopPropagation(); select(PROJ.comments.find(c => c.id === m.dataset.id)); });
    markCur();
  }
  function markCur() { $$("#marks .mk").forEach(m => { const c = PROJ.comments.find(x => x.id === m.dataset.id); m.classList.toggle("cur", !!c && Math.abs(c.t - vd.currentTime) < 0.5 / fps + 0.02); }); }
  vd.addEventListener("loadedmetadata", drawMarks);
  function select(c) {
    if (!c) return;
    if (c.v !== v.n) { sessionStorage.setItem("rrSel", c.id); location.hash = `#/p/${PROJ.id}/a/${a.id}/v${c.v}`; return; }
    sel = c.id; vd.pause(); T.seek(c.t);
    $$("#clist .cm").forEach(el => el.classList.toggle("sel", el.dataset.id === sel));
    const el = $(`#clist .cm[data-id="${sel}"]`); el && el.scrollIntoView({ block: "nearest" });
    paint();
  }
  function inline(el, value, label, submit) {
    $$(".inl").forEach(x => x.remove());
    const box = document.createElement("div"); box.className = "inl";
    box.innerHTML = `<textarea rows="2">${esc(value)}</textarea><div class="row"><button class="ghost" data-x>Cancel</button><button class="pri" data-ok>${label}</button></div>`;
    el.appendChild(box);
    const ta = $("textarea", box); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    const close = () => { box.remove(); drawList(); };
    const ok = async () => { const t = ta.value.trim(); if (!t) return; try { await submit(t); box.remove(); drawList(true); } catch (e) { toast(e.message, true); } };
    $("[data-x]", box).onclick = close; $("[data-ok]", box).onclick = ok;
    ta.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) ok(); if (e.key === "Escape") close(); };
  }
  const patch = async (c, body) => { const r = await api("PATCH", `/api/projects/${PROJ.id}/comments/${c.id}`, body); Object.assign(c, r); };
  async function act(kind, c, el) {
    try {
      if (kind === "reply") { if (!await needName()) return; inline(el, "", "Reply", t => patch(c, { reply: t, author: ME })); }
      if (kind === "edit") inline(el, c.text, "Save", t => patch(c, { text: t, author: ME }));
      if (kind === "res") { await patch(c, { status: c.status === "open" ? "resolved" : "open", author: ME }); drawList(true); fillHeader(); }
      if (kind === "del") { if (!confirm("Delete this comment and its replies?")) return; await api("DELETE", `/api/projects/${PROJ.id}/comments/${c.id}`, {}); PROJ.comments = PROJ.comments.filter(x => x !== c); drawList(true); fillHeader(); }
    } catch (e) { toast(e.message, true); }
  }
  $$(".tabs [data-f]").forEach(b => b.onclick = () => { filter = b.dataset.f; localStorage.setItem("rrFilter", filter); drawList(true); });
  $("#allv").onchange = e => { allv = e.target.checked; localStorage.setItem("rrAllV", allv ? "1" : "0"); drawList(true); };

  // drawing layer: the comment being written, the selected comment, and comments on the paused frame
  function paint() {
    if (!cv.width) return;
    const ctx = cv.getContext("2d"), W = cv.width, H = cv.height, lw = Math.max(3, W / 240);
    ctx.clearRect(0, 0, W, H);
    const shape = s => {
      const P = s.pts.map(p => [p[0] * W, p[1] * H]), A = P[0], B = P[P.length - 1];
      ctx.strokeStyle = s.c; ctx.lineWidth = lw; ctx.lineCap = ctx.lineJoin = "round"; ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = lw;
      ctx.beginPath();
      if (s.tool === "pen") P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      if (s.tool === "rect") ctx.rect(Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]));
      if (s.tool === "ellipse") ctx.ellipse((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.abs(B[0] - A[0]) / 2, Math.abs(B[1] - A[1]) / 2, 0, 0, Math.PI * 2);
      if (s.tool === "arrow") {
        const g = Math.atan2(B[1] - A[1], B[0] - A[0]), h = lw * 4.5;
        ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]);
        ctx.moveTo(B[0] - h * Math.cos(g - 0.5), B[1] - h * Math.sin(g - 0.5)); ctx.lineTo(B[0], B[1]); ctx.lineTo(B[0] - h * Math.cos(g + 0.5), B[1] - h * Math.sin(g + 0.5));
      }
      ctx.stroke(); ctx.shadowBlur = 0;
    };
    const pin = (x, y, label, col) => {
      const r = Math.max(12 * devicePixelRatio, W / 60);
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x * W, y * H, r, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2 * devicePixelRatio; ctx.strokeStyle = "#fff"; ctx.stroke();
      ctx.fillStyle = "#111"; ctx.font = `700 ${Math.round(r)}px system-ui,sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(label, x * W, y * H + 1);
    };
    const composing = C.pin || C.shapes.length || C.cur;
    if (!composing) {
      const near = mineV().filter(c => (vd.paused && Math.abs(c.t - vd.currentTime) < 0.5 / fps + 0.02) && (c.id === sel || filter === "all" || c.status === filter));
      near.forEach(c => { (c.draw || []).forEach(shape); if (c.x != null) pin(c.x, c.y, String(numOf(c)), `hsl(${hue(c.author)} 70% 66%)`); });
    }
    C.shapes.forEach(shape); C.cur && shape(C.cur);
    if (C.pin) pin(C.pin.x, C.pin.y, "+", "#fff");
  }
  const canComment = true;
  const pt = e => { const r = cv.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))].map(n => +n.toFixed(4)); };
  const lock = () => { if (C.t == null) { vd.pause(); C.t = vd.currentTime; $("#at").textContent = tcode(C.t, fps); } };
  const hint = () => { const n = C.shapes.length; $("#hint").textContent = [C.pin ? "pinned" : "", n ? `${n} mark${n > 1 ? "s" : ""}` : ""].filter(Boolean).join(" + "); };
  const setTool = t => { C.tool = C.tool === t ? null : t; $$("#tools [data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === C.tool)); stage.classList.toggle("tool", !!C.tool); };
  const setColor = c => { C.color = c; $$("#tools .sw").forEach(b => b.classList.toggle("on", b.dataset.c === c)); };
  $$("#tools [data-t]").forEach(b => b.onclick = () => setTool(b.dataset.t));
  $$("#tools .sw").forEach(b => b.onclick = () => setColor(b.dataset.c)); setColor(C.color);
  const clearCompose = () => { C.pin = null; C.shapes = []; C.cur = null; C.t = null; hint(); $("#at").textContent = tcode(vd.currentTime, fps); paint(); };
  $("#undo").onclick = () => { if (C.shapes.length) C.shapes.pop(); else C.pin = null; if (!C.pin && !C.shapes.length && !$("#txt").value) C.t = null; hint(); paint(); };
  $("#clr").onclick = clearCompose;
  cv.onpointerdown = e => {
    if (!C.tool) { T.play(); return; }
    if (!canComment) return;
    lock(); sel = null;
    if (C.t != null && Math.abs(vd.currentTime - C.t) > 0.5 / fps) T.seek(C.t);
    const p = pt(e);
    if (C.tool === "pin") { C.pin = { x: p[0], y: p[1] }; hint(); paint(); $("#txt").focus(); return; }
    cv.setPointerCapture(e.pointerId);
    C.cur = { tool: C.tool, c: C.color, pts: C.tool === "pen" ? [p] : [p, p] }; paint();
  };
  cv.onpointermove = e => {
    if (!C.cur) return; const p = pt(e), P = C.cur.pts;
    if (C.cur.tool === "pen") { const q = P[P.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.002) P.push(p); } else P[1] = p;
    paint();
  };
  cv.onpointerup = () => {
    const s = C.cur; C.cur = null; if (!s) return;
    const big = s.tool === "pen" ? s.pts.length > 1 : Math.hypot(s.pts[1][0] - s.pts[0][0], s.pts[1][1] - s.pts[0][1]) > 0.01;
    if (big) C.shapes.push(s); hint(); paint(); $("#txt").focus();
  };
  $("#txt").onfocus = () => { if (!vd.paused) vd.pause(); };
  $("#txt").oninput = () => { if ($("#txt").value) lock(); };
  $("#at").onclick = () => T.seek(C.t != null ? C.t : vd.currentTime);
  $("#txt").onkeydown = e => { e.stopPropagation(); if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) send(); if (e.key === "Escape") $("#txt").blur(); };
  async function send() {
    const text = $("#txt").value.trim();
    if (!text) { toast("Write the comment first", true); $("#txt").focus(); return; }
    if (!await needName()) return;
    const t = C.t != null ? C.t : vd.currentTime;
    try {
      const c = await api("POST", `/api/projects/${PROJ.id}/comments`, { asset: a.id, v: v.n, t: +t.toFixed(3), x: C.pin && C.pin.x, y: C.pin && C.pin.y, draw: C.shapes, text, author: ME });
      PROJ.comments.push(c); $("#txt").value = ""; clearCompose(); setTool(null);
      if (filter === "resolved") { filter = "all"; localStorage.setItem("rrFilter", filter); }
      sel = c.id; drawList(true); fillHeader(); paint(); toast("Comment added");
    } catch (e) { toast(e.message, true); }
  }
  $("#send").onclick = send;
  on(document, "keydown", e => {
    if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z") && !typing(e)) { e.preventDefault(); $("#undo").click(); }
    if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "c" || e.key === "C") { e.preventDefault(); vd.pause(); $("#txt").focus(); }
    if (e.key === "Escape") { setTool(null); if (!$("#txt").value) clearCompose(); }
  });
  fillHeader(); drawList(true);
  poll(() => { fillHeader(); if (!busy()) drawList(); else drawMarks(); paint(); });
}

// ---------------------------------------------------------------- compare two versions side by side
function compareView() {
  const a = PROJ.assets.find(x => x.id === R.aid);
  if (!a) throw new Error("This video is not in the project any more.");
  const vs = a.versions, L = vs.find(x => x.n === R.l) || vs[0], Rv = vs.find(x => x.n === R.r) || vs[vs.length - 1];
  const fps = a.fps || Rv.fps || 30;
  crumbs([[PROJ.title, `#/p/${PROJ.id}`], [a.title, `#/p/${PROJ.id}/a/${a.id}/v${Rv.n}`], ["Compare"]]);
  const opts = n => vs.map(x => `<option value="${x.n}"${x.n === n ? " selected" : ""}>v${x.n}</option>`).join("");
  $("#view").innerHTML = `<div class="left" style="height:calc(100vh - 52px)">
    <div class="ptop"><a class="ghost" href="#/p/${PROJ.id}/a/${a.id}/v${Rv.n}" title="Back to the player">&#8592;</a><h2>${esc(a.title)}</h2>
      <select id="lv">${opts(L.n)}</select><span class="mut">vs</span><select id="rv">${opts(Rv.n)}</select>
      <span class="grow"></span><span class="hint">Both play in sync. Sound comes from the side you pick.</span></div>
    <div class="box" id="box"><div class="stage" id="sl"><span class="lab">v${L.n}</span><video playsinline preload="auto"></video></div><div class="stage" id="sr"><span class="lab">v${Rv.n}</span><video playsinline preload="auto"></video></div></div>
    ${ctlHtml(`<select id="aud" title="Sound from"><option value="r">Sound: v${Rv.n}</option><option value="l">Sound: v${L.n}</option></select>`)}</div>`;
  const vl = $("#sl video"), vr = $("#sr video");
  vl.src = media(PROJ.id, a.id, L.file); vr.src = media(PROJ.id, a.id, Rv.file); vl.muted = true;
  fitter([$("#sl"), $("#sr")], [vl, vr], 12);
  const dur = () => Math.max(vl.duration || 0, vr.duration || 0);
  transport([vr, vl], fps, dur, () => { if (!vr.paused && Math.abs(vl.currentTime - vr.currentTime) > 1.5 / fps && vl.currentTime < (vl.duration || 0) - 0.05) vl.currentTime = vr.currentTime; });
  const nav = () => { const l = +$("#lv").value, r = +$("#rv").value; location.hash = `#/p/${PROJ.id}/a/${a.id}/compare/${l}-${r}`; };
  $("#lv").onchange = nav; $("#rv").onchange = nav;
  $("#aud").onchange = e => { vl.muted = e.target.value !== "l"; vr.muted = e.target.value !== "r"; };
  $("#snd").onclick = () => { const off = !(vl.muted && vr.muted); if (off) { vl.muted = vr.muted = true; } else $("#aud").onchange({ target: $("#aud") }); $("#snd").innerHTML = off ? "&#128263;" : "&#128266;"; };
}

// ---------------------------------------------------------------- boot
(async () => {
  whoBtn();
  try { INFO = await api("GET", "/api/info"); }
  catch (e) { $("#view").innerHTML = `<div class="page"><div class="empty">${esc(e.message)}</div></div>`; return; }
  if (INFO.role !== "owner") document.body.classList.add("guest");
  addEventListener("hashchange", go);
  go();
})();
