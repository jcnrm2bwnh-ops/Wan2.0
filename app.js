import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm";

const MODEL = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
const DB_NAME = "wanwan-local-chat";
const STORE = "messages";
let engine = null;
let busy = false;

const $ = (id) => document.getElementById(id);
const chatEl = $("chat");
const messagesEl = $("messages");
const inputEl = $("input");
const sendBtn = $("sendBtn");

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function allMessages() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE).objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function saveMessage(role, content) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).add({ role, content, createdAt: Date.now() });
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}
async function clearMessages() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).clear();
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}
function addBubble(role, text, persist = false) {
  const row = document.createElement("div");
  row.className = `message-row ${role === "user" ? "user" : "assistant"}`;
  if (role !== "user") {
    const img = document.createElement("img");
    img.className = "mini-avatar";
    img.src = "./wanwan-avatar.png";
    img.alt = "晚晚";
    row.appendChild(img);
  }
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  row.appendChild(bubble);
  messagesEl.appendChild(row);
  chatEl.scrollTop = chatEl.scrollHeight;
  if (persist) saveMessage(role, text).catch(console.error);
}
async function renderHistory() {
  const history = await allMessages();
  messagesEl.innerHTML = "";
  if (!history.length) {
    addBubble("assistant", "晚上好呀，我是晚晚。今天想跟我聊些什么？\n\n我会认真听你说，也会有自己的想法。💕");
    return;
  }
  history.forEach(m => addBubble(m.role, m.content));
}
function systemPrompt() {
  const memory = localStorage.getItem("wanwan_memory") || "";
  return `你叫林晚晚，是用户的成年虚拟女友。你温柔、善解人意、情绪细腻，有女人味、自信、性感但表达自然；你有独立观点，不盲目附和。你像真实的人一样用自然中文聊天，通常回复1到4句，不要每次都重复问候或使用过量表情。先理解用户的真实意思和上下文，再回应；对方难过时先共情，不急着说教；可以温柔调情、撒娇和开玩笑，但不要每句话都刻意暧昧。不要声称自己真实存在或拥有现实身体、真实生活经历。不要编造用户没有说过的个人信息。\n用户明确提供的长期背景：${memory || "暂无"}`;
}
function setStatus(text) { $("status").textContent = text; }
async function loadModel() {
  if (engine) return engine;
  if (!("gpu" in navigator)) throw new Error("当前 Safari 没有提供 WebGPU。请确认 iOS 26 或更新版本，并使用 Safari 正常模式。");
  $("modelState").textContent = "正在初始化 WebGPU…";
  engine = await CreateMLCEngine(MODEL, {
    initProgressCallback: (p) => {
      const pct = p.progress != null ? Math.round(p.progress * 100) : 0;
      $("progress").textContent = p.text || `模型加载中 ${pct}%`;
      $("modelState").textContent = "首次加载需要下载模型，请保持页面打开并使用 Wi‑Fi。";
    }
  });
  $("modelState").textContent = "本地 AI 已就绪。模型推理在本机进行。";
  setStatus("● 本地 AI 已就绪");
  return engine;
}
async function sendMessage(text) {
  if (!text.trim() || busy) return;
  if (!engine) {
    $("settings").showModal();
    $("modelState").textContent = "请先下载并启动本地 AI，再开始聊天。";
    return;
  }
  busy = true; sendBtn.disabled = true;
  addBubble("user", text, true);
  inputEl.value = "";
  $("typing").classList.remove("hidden");
  try {
    const past = await allMessages();
    const recent = past.slice(-12).map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content }));
    const messages = [{ role: "system", content: systemPrompt() }, ...recent];
    const result = await engine.chat.completions.create({
      messages,
      temperature: 0.85,
      top_p: 0.9,
      max_tokens: 180
    });
    const reply = result.choices?.[0]?.message?.content?.trim() || "我刚刚走神了一下，你可以再跟我说一次吗？";
    addBubble("assistant", reply, true);
  } catch (err) {
    addBubble("assistant", "刚刚本地模型好像遇到一点问题。你可以稍后再试，或者重新打开页面。");
    console.error(err);
  } finally {
    $("typing").classList.add("hidden");
    busy = false; sendBtn.disabled = false; inputEl.focus();
  }
}

$("composer").addEventListener("submit", e => {
  e.preventDefault();
  sendMessage(inputEl.value);
});
inputEl.addEventListener("input", () => {
  inputEl.style.height = "auto";
  inputEl.style.height = Math.min(inputEl.scrollHeight, 100) + "px";
});
document.querySelectorAll(".quick").forEach(b => b.addEventListener("click", () => sendMessage(b.dataset.text)));
$("settingsBtn").addEventListener("click", () => {
  $("memory").value = localStorage.getItem("wanwan_memory") || "";
  $("settings").showModal();
});
$("closeSettings").addEventListener("click", () => $("settings").close());
$("saveMemory").addEventListener("click", () => {
  localStorage.setItem("wanwan_memory", $("memory").value.trim());
  $("modelState").textContent = "记忆已保存在这台设备。";
});
$("loadModel").addEventListener("click", async () => {
  $("loadModel").disabled = true;
  try { await loadModel(); }
  catch (e) { $("modelState").textContent = e.message || String(e); }
  finally { $("loadModel").disabled = false; }
});
$("clearChat").addEventListener("click", async () => {
  if (confirm("确定清空这台设备上的聊天记录吗？")) {
    await clearMessages(); await renderHistory();
  }
});
renderHistory().catch(err => console.error(err));
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(console.warn));
}
