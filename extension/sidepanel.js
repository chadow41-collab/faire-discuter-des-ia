const $ = id => document.getElementById(id);
const agents = {
  openai: { name: "ChatGPT", patterns: ["https://chatgpt.com/*", "https://chat.openai.com/*"], url: "https://chatgpt.com/" },
  claude: { name: "Claude", patterns: ["https://claude.ai/*"], url: "https://claude.ai/new" },
  grok: { name: "Grok", patterns: ["https://grok.com/*"], url: "https://grok.com/" }
};
let history = [];
let running = false;
let stopRequested = false;
let topic = "";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
function status(message) { $("status").textContent = message; }

function addMessage(who, text) {
  history.push({ who, text, time: new Date().toLocaleTimeString("fr-FR") });
  render();
}
function render() {
  const root = $("conversation");
  root.replaceChildren();
  if (!history.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = "Les réponses apparaîtront ici.";
    root.append(p);
    return;
  }
  for (const item of history) {
    const card = document.createElement("article");
    const cls = item.who === "Toi" ? "user" : item.who === "Système" ? "system" : item.who.toLowerCase();
    card.className = "message " + cls;
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = item.who + " · " + item.time;
    const body = document.createElement("div");
    body.className = "body";
    body.textContent = item.text;
    card.append(meta, body);
    root.append(card);
  }
  root.scrollTop = root.scrollHeight;
}

async function waitForComplete(tabId) {
  const end = Date.now() + 60000;
  while (Date.now() < end) {
    const tab = await chrome.tabs.get(tabId);
    if (tab.status === "complete") return;
    await sleep(400);
  }
  throw new Error("Le site met trop longtemps à s'ouvrir.");
}

async function getAgentTab(id) {
  const a = agents[id];
  const matches = await chrome.tabs.query({ url: a.patterns });
  let tab = matches.find(t => t.active) || matches[0];
  if (!tab) tab = await chrome.tabs.create({ url: a.url, active: false });
  if (tab.status !== "complete") await waitForComplete(tab.id);
  try {
    await chrome.tabs.sendMessage(tab.id, { type: "SALON_PING" });
  } catch {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
  }
  return tab;
}

async function prepareSites() {
  for (const id of Object.keys(agents)) {
    await getAgentTab(id);
    status("Onglets prêts : " + Object.values(agents).map(a => a.name).join(", ") + ". Connecte-toi à chacun, puis démarre.");
  }
}

async function askAgent(id, transcript) {
  const tab = await getAgentTab(id);
  const a = agents[id];
  const shortHistory = transcript.slice(-28).map(m => "[" + m.who + "] " + m.text).join("\n\n").slice(-14000);
  const prompt = [
    "Tu es " + a.name + ", l'un des trois interlocuteurs d'un débat entre ChatGPT, Claude et Grok.",
    "Sujet de départ : " + topic,
    "Réponds en français. Réagis précisément aux arguments déjà avancés, apporte tes propres idées et n'imite pas les autres assistants.",
    "Reste naturel, constructif et substantiel. Évite de répéter toute la discussion. Vise environ 100 à 180 mots.",
    "Voici la transcription partagée du débat :",
    shortHistory || "(Tu ouvres la discussion.)",
    "À toi. Écris uniquement ta prochaine intervention."
  ].join("\n\n");
  const response = await chrome.tabs.sendMessage(tab.id, { type: "SALON_SEND", prompt, timeoutMs: 180000 });
  if (!response?.ok) throw new Error(response?.error || "Le site n'a pas renvoyé de réponse.");
  return response.answer;
}

async function runDebate(roundCount) {
  if (running) return;
  running = true;
  stopRequested = false;
  $("start").disabled = true;
  $("stop").disabled = false;
  try {
    const order = $("order").value.split(",");
    for (let round = 0; round < roundCount && !stopRequested; round++) {
      for (const id of order) {
        if (stopRequested) break;
        status("Tour " + (round + 1) + " — " + agents[id].name + " est en train de répondre…");
        try {
          const answer = await askAgent(id, history.slice());
          addMessage(agents[id].name, answer);
        } catch (error) {
          addMessage("Système", "Erreur avec " + agents[id].name + " : " + error.message + " Ouvre son onglet, vérifie la connexion, puis relance.");
          stopRequested = true;
          break;
        }
      }
    }
    status(stopRequested ? "Débat arrêté." : "Débat terminé.");
  } finally {
    running = false;
    $("start").disabled = false;
    $("stop").disabled = true;
  }
}

$("prepare").addEventListener("click", async () => {
  $("prepare").disabled = true;
  try { await prepareSites(); }
  catch (error) { status("Impossible d'ouvrir les sites : " + error.message); }
  finally { $("prepare").disabled = false; }
});

$("start").addEventListener("click", async () => {
  const value = $("topic").value.trim();
  if (!value) return status("Écris d'abord un sujet.");
  if (running) return;
  topic = value;
  if (!history.length) addMessage("Toi", "Sujet du débat : " + topic);
  status("Préparation des sites… Connecte-toi dans les onglets ouverts si nécessaire.");
  try {
    await prepareSites();
    await runDebate(Number($("rounds").value));
  } catch (error) {
    addMessage("Système", error.message);
    status("Erreur lors de la préparation.");
  }
});

$("stop").addEventListener("click", () => {
  stopRequested = true;
  status("Arrêt demandé. La réponse en cours se terminera d'abord.");
});

$("send").addEventListener("click", () => {
  const value = $("userReply").value.trim();
  if (!value) return;
  addMessage("Toi", value);
  $("userReply").value = "";
  if (!topic) topic = $("topic").value.trim() || "Discussion libre";
  if (!running) runDebate(1);
});

$("clear").addEventListener("click", () => {
  if (running) return;
  history = [];
  render();
  status("Conversation effacée.");
});

$("export").addEventListener("click", () => {
  const content = history.map(m => "[" + m.time + "] " + m.who + "\n" + m.text).join("\n\n");
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "salon-des-ia.txt";
  link.click();
  URL.revokeObjectURL(url);
});

render();