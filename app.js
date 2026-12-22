const STORAGE_KEY = "youtubeSelect2Videos";
const $ = (id) => document.getElementById(id);
let videos = loadVideos();
let deferredInstallPrompt = null;

function loadVideos() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter(v => v && validId(v.id)) : [];
  } catch { return []; }
}
function saveVideos() { localStorage.setItem(STORAGE_KEY, JSON.stringify(videos)); }
function validId(id) { return typeof id === "string" && /^[A-Za-z0-9_-]{11}$/.test(id); }

function getVideoId(raw) {
  let url;
  try { url = new URL(raw.trim()); } catch { return null; }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  let id = null;
  if (host === "youtu.be") id = url.pathname.split("/").filter(Boolean)[0];
  else if (["youtube.com","m.youtube.com","music.youtube.com","youtube-nocookie.com"].includes(host)) {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const parts = url.pathname.split("/").filter(Boolean);
      if (["embed","shorts","live","v"].includes(parts[0])) id = parts[1];
    }
  }
  return validId(id) ? id : null;
}
function safeText(value) { return String(value || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

function render() {
  const term = $("searchInput").value.trim().toLowerCase();
  const subject = $("filterSubject").value;
  const filtered = videos.filter(v =>
    (subject === "All" || v.subject === subject) &&
    (v.title.toLowerCase().includes(term) || v.id.includes(term) || v.subject.toLowerCase().includes(term))
  );
  $("videoCount").textContent = videos.length;
  $("emptyState").hidden = videos.length !== 0;
  $("videoList").innerHTML = filtered.map(v => `
    <article class="video-card">
      <img class="thumb" src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy">
      <div class="video-info">
        <p class="video-title">${safeText(v.title)}</p>
        <div class="meta">${safeText(v.subject)} · Added ${new Date(v.added).toLocaleDateString()}</div>
        <div class="card-actions">
          <button class="primary small" data-play="${v.id}">▶ Play</button>
          <button class="secondary small" data-rename="${v.id}">Rename</button>
          <button class="secondary small" data-delete="${v.id}">Remove</button>
        </div>
      </div>
    </article>`).join("");
  $("videoList").querySelectorAll("[data-play]").forEach(b => b.addEventListener("click", () => playVideo(b.dataset.play)));
  $("videoList").querySelectorAll("[data-delete]").forEach(b => b.addEventListener("click", () => removeVideo(b.dataset.delete)));
  $("videoList").querySelectorAll("[data-rename]").forEach(b => b.addEventListener("click", () => renameVideo(b.dataset.rename)));
}

$("addForm").addEventListener("submit", e => {
  e.preventDefault();
  const id = getVideoId($("videoUrl").value);
  const message = $("formMessage");
  if (!id) { message.textContent = "That link doesn't look like a supported YouTube video URL. Try a normal video, Shorts, or youtu.be link."; return; }
  if (videos.some(v => v.id === id)) { message.textContent = "This video is already in your library."; return; }
  const title = $("videoTitle").value.trim() || `YouTube video (${id})`;
  videos.unshift({id, title, subject:$("videoSubject").value, added:Date.now()});
  saveVideos(); render(); e.target.reset(); message.textContent = "Added. This video is now in your approved library.";
});
$("searchInput").addEventListener("input", render);
$("filterSubject").addEventListener("change", render);

function playVideo(id) {
  const video = videos.find(v => v.id === id);
  if (!video) return;
  $("playingTitle").textContent = video.title;
  // rel=0 limits related videos to the same channel; it does not remove YouTube's own end-screen UI.
  $("youtubePlayer").src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1&playsinline=1`;
  $("playerPanel").hidden = false;
  $("playerPanel").scrollIntoView({behavior:"smooth", block:"start"});
}
function closePlayer() { $("youtubePlayer").src = ""; $("playerPanel").hidden = true; }
$("closePlayer").addEventListener("click", closePlayer);

function removeVideo(id) {
  const video = videos.find(v => v.id === id);
  if (!video || !confirm(`Remove "${video.title}" from your library?`)) return;
  videos = videos.filter(v => v.id !== id);
  if (!$("playerPanel").hidden && $("playingTitle").textContent === video.title) closePlayer();
  saveVideos(); render();
}
function renameVideo(id) {
  const video = videos.find(v => v.id === id);
  if (!video) return;
  const next = prompt("Enter a title for this video:", video.title);
  if (next === null) return;
  if (next.trim()) video.title = next.trim().slice(0,120);
  saveVideos(); render();
}

$("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(videos,null,2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="youtube-select-library.json"; a.click();
  URL.revokeObjectURL(url);
});
$("importFile").addEventListener("change", async e => {
  const file = e.target.files[0]; if (!file) return;
  try {
    const incoming = JSON.parse(await file.text());
    if (!Array.isArray(incoming)) throw new Error("Invalid file");
    const map = new Map(videos.map(v => [v.id,v]));
    incoming.forEach(v => { if (v && validId(v.id)) map.set(v.id,{id:v.id,title:String(v.title||`YouTube video (${v.id})`).slice(0,120),subject:["Unsorted","Physics","Chemistry","Mathematics","Biology","Other"].includes(v.subject)?v.subject:"Unsorted",added:Number(v.added)||Date.now()}); });
    videos = [...map.values()]; saveVideos(); render(); alert("Library imported.");
  } catch { alert("Could not import that file. Please choose an export from YouTube Select."); }
  e.target.value = "";
});

window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault(); deferredInstallPrompt = e; $("installBtn").hidden = false;
});
$("installBtn").addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null; $("installBtn").hidden = true;
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(err => console.warn("Service worker:",err)));
}
render();