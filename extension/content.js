(() => {
  if (window.__salonIAContentLoaded) return;
  window.__salonIAContentLoaded = true;

  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const visible = el => {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  };
  const host = location.hostname;
  const provider = host.includes("claude.ai") ? "claude" : host.includes("grok.com") ? "grok" : "openai";

  function findComposer() {
    const selectors = provider === "openai"
      ? ["#prompt-textarea", '[data-testid="prompt-textarea"]', 'textarea[placeholder]', '[contenteditable="true"][role="textbox"]', '[contenteditable="true"]']
      : provider === "claude"
      ? ['div[contenteditable="true"].ProseMirror', '[contenteditable="true"][data-placeholder]', '[contenteditable="true"]', 'div[role="textbox"]', "textarea"]
      : ['textarea[placeholder]', '[contenteditable="true"][role="textbox"]', '[contenteditable="true"]', "textarea", 'div[role="textbox"]'];
    for (const selector of selectors) {
      const found = [...document.querySelectorAll(selector)].filter(el => visible(el) && !el.disabled && el.getAttribute("aria-disabled") !== "true");
      if (found.length) return found.sort((a,b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0];
    }
    return null;
  }

  function setText(el, text) {
    el.focus();
    if (el.isContentEditable || el.getAttribute("contenteditable") === "true") {
      document.execCommand("selectAll", false, null);
      document.execCommand("insertText", false, text);
      if (el.innerText.trim() !== text.trim()) el.replaceChildren(document.createTextNode(text));
      el.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
    } else {
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
      if (setter) setter.call(el, text); else el.value = text;
      el.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function findSendButton(composer) {
    const selectors = provider === "openai"
      ? ['button[data-testid="send-button"]', 'button[aria-label*="Send"]', 'button[aria-label*="Envoyer"]']
      : provider === "claude"
      ? ['button[aria-label*="Send"]', 'button[aria-label*="send"]', 'button[aria-label*="Envoyer"]', 'button[data-testid*="send"]']
      : ['button[aria-label*="Submit"]', 'button[aria-label*="Send"]', 'button[aria-label*="Envoyer"]', 'button[data-testid*="send"]'];
    for (const selector of selectors) {
      const el = [...document.querySelectorAll(selector)].find(b => visible(b) && !b.disabled && b.getAttribute("aria-disabled") !== "true");
      if (el) return el;
    }
    const form = composer.closest("form");
    const formButton = form && [...form.querySelectorAll("button")].find(b => visible(b) && !b.disabled && b.type === "submit");
    if (formButton) return formButton;
    const words = ["send", "submit", "envoyer", "send message", "envoyer le message"];
    return [...document.querySelectorAll("button")].find(b => {
      const label = ((b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || "") + " " + (b.innerText || "")).toLowerCase();
      return visible(b) && !b.disabled && words.some(w => label.includes(w));
    }) || null;
  }

  function assistantNodes() {
    const selectors = provider === "openai"
      ? ['[data-message-author-role="assistant"]']
      : provider === "claude"
      ? ['[data-testid="chat-message"]', ".font-claude-message", '[data-testid*="assistant"]']
      : ['[data-testid="message-bubble"]', ".message-bubble", '[data-testid*="assistant"]', '[class*="message-bubble"]'];
    const out = [];
    for (const selector of selectors) {
      for (const el of document.querySelectorAll(selector)) {
        const txt = (el.innerText || el.textContent || "").trim();
        if (visible(el) && txt && !out.some(x => x.el === el)) out.push({ el, txt });
      }
      if (out.length) break;
    }
    return out;
  }

  function mainText() {
    const main = document.querySelector("main") || document.body;
    return (main.innerText || "").trim();
  }

  function busy() {
    const stopSelectors = [
      'button[aria-label*="Stop"]', 'button[aria-label*="stop"]',
      'button[aria-label*="Arrêter"]', 'button[data-testid*="stop"]',
      '[data-testid*="stop-generating"]'
    ];
    return stopSelectors.some(s => [...document.querySelectorAll(s)].some(visible));
  }

  async function sendAndWait(prompt, timeoutMs) {
    let composer = null;
    const composerDeadline = Date.now() + 45000;
    while (!composer && Date.now() < composerDeadline) {
      composer = findComposer();
      if (!composer) await sleep(500);
    }
    if (!composer) throw new Error("Zone de saisie introuvable. Vérifie que tu es connecté au site.");
    const beforeNodes = assistantNodes();
    const beforeLast = beforeNodes.at(-1)?.txt || "";
    const beforeCount = beforeNodes.length;
    const beforeMain = mainText();

    setText(composer, prompt);
    await sleep(350);
    const sendButton = findSendButton(composer);
    if (sendButton) sendButton.click();
    else {
      composer.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true }));
      composer.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true }));
    }

    const deadline = Date.now() + timeoutMs;
    let lastCandidate = "";
    let stableSince = 0;
    while (Date.now() < deadline) {
      await sleep(700);
      const nodes = assistantNodes();
      let candidate = "";
      if (nodes.length > beforeCount || (nodes.length && nodes.at(-1).txt !== beforeLast)) {
        candidate = nodes.at(-1).txt;
      }
      if (!candidate) {
        const now = mainText();
        if (now && now !== beforeMain) {
          let prefix = 0;
          while (prefix < beforeMain.length && prefix < now.length && beforeMain[prefix] === now[prefix]) prefix++;
          let delta = now.slice(prefix).trim();
          if (delta.includes(prompt)) delta = delta.slice(delta.lastIndexOf(prompt) + prompt.length).trim();
          if (delta.length > 20) candidate = delta;
        }
      }
      if (candidate && candidate !== lastCandidate) {
        lastCandidate = candidate;
        stableSince = Date.now();
      } else if (candidate && !stableSince) {
        stableSince = Date.now();
      }
      if (candidate && Date.now() - stableSince > 2600 && !busy()) return candidate.trim();
    }
    if (lastCandidate) return lastCandidate.trim();
    throw new Error("Aucune réponse détectée après l'envoi. Vérifie l'onglet du site, puis réessaie.");
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "SALON_PING") {
      sendResponse({ ok: true, provider });
      return;
    }
    if (message?.type === "SALON_SEND") {
      sendAndWait(String(message.prompt || ""), Number(message.timeoutMs) || 150000)
        .then(answer => sendResponse({ ok: true, answer, provider }))
        .catch(error => sendResponse({ ok: false, error: error.message, provider }));
      return true;
    }
  });
})();