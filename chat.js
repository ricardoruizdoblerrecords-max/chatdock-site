/* ChatDock site chat: uses the live widget when the backend is reachable, otherwise a built-in contact chat that never fails. */
(function () {
  var s = document.currentScript;
  var KEY = s.dataset.workspaceKey;
  var LANG = s.dataset.locale === "en" ? "en" : "es";
  var API = s.dataset.api || "https://app.chat-dock.com";
  var RT = s.dataset.rt || "https://rt.chat-dock.com";
  var WORKER = s.dataset.worker || "https://chatdock-api.ricardo-ruiz-doblerrecords.workers.dev";
  var T = {
    es: { title: "Habla con Luna", sub: "Asistente de ChatDock", hi: "¡Hola! 👋 Soy Luna. Pregúntame lo que quieras sobre ChatDock.", ph: "Escribe tu mensaje...", send: "Enviar", open: "Abrir chat", leave: "Dejar mis datos", back: "Volver al chat", name: "Nombre", email: "Correo", msg: "¿Cómo podemos ayudarte?", submit: "Enviar mensaje", err: "Completa nombre y un correo válido.", sent: "¡Gracias! Nuestro equipo te responderá muy pronto.", fail: "No pude responder ahora. Deja tus datos y te contactamos.", sending: "Enviando..." },
    en: { title: "Chat with Luna", sub: "ChatDock assistant", hi: "Hi! 👋 I'm Luna. Ask me anything about ChatDock.", ph: "Write a message...", send: "Send", open: "Open chat", leave: "Leave my details", back: "Back to chat", name: "Name", email: "Email", msg: "How can we help?", submit: "Send message", err: "Enter your name and a valid email.", sent: "Thanks! Our team will reply very soon.", fail: "I couldn't answer right now. Leave your details and we'll contact you.", sending: "Sending..." }
  }[LANG];

  function realWidget() {
    var el = document.createElement("script");
    el.src = RT + "/widget.js";
    el.async = true;
    el.dataset.workspaceKey = KEY;
    el.dataset.locale = LANG;
    el.dataset.apiUrl = API;
    document.body.appendChild(el);
  }

  function fallback() {
    if (document.getElementById("chatdock-fallback")) return;
    var host = document.createElement("div");
    host.id = "chatdock-fallback";
    host.style.cssText = "all:initial;position:fixed;right:20px;bottom:20px;z-index:2147483000";
    var r = host.attachShadow({ mode: "open" });
    r.innerHTML =
      "<style>*{box-sizing:border-box;font-family:Inter,system-ui,-apple-system,sans-serif}" +
      ".l{width:60px;height:60px;border-radius:50%;border:0;background:#0a0a0a;color:#fff;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center}" +
      ".l svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
      ".c{display:none;position:absolute;right:0;bottom:76px;width:min(360px,calc(100vw - 32px));height:min(520px,calc(100vh - 110px));background:#fff;border-radius:18px;box-shadow:0 16px 48px rgba(0,0,0,.25);overflow:hidden;color:#111;flex-direction:column}" +
      ".o .c{display:flex}.h{background:linear-gradient(135deg,#0a0a0a,#23234a);color:#fff;padding:16px 20px;flex:none}" +
      ".h b{display:block;font-size:17px}.h span{font-size:13px;opacity:.8}.msgs{flex:1;overflow:auto;padding:14px;background:#f7f7f7;display:flex;flex-direction:column;gap:8px}" +
      ".m{max-width:85%;padding:10px 13px;border-radius:16px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}" +
      ".a{background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.08);align-self:flex-start}.u{background:#0a0a0a;color:#fff;align-self:flex-end}" +
      ".in{display:flex;gap:8px;padding:10px;border-top:1px solid #eee;flex:none}.in input{flex:1;border:1px solid #ddd;border-radius:10px;padding:10px 12px;font-size:14px;color:#111;background:#fff}" +
      ".in button,.s{border:0;border-radius:10px;background:#0a0a0a;color:#fff;padding:0 14px;font-size:14px;font-weight:600;cursor:pointer}.s{width:100%;padding:11px}" +
      ".lk{border:0;background:none;color:#666;font-size:12px;padding:6px;cursor:pointer;text-decoration:underline;flex:none}" +
      ".form{display:none;flex:1;overflow:auto;padding:16px;background:#f7f7f7}.lead .form{display:block}.lead .msgs,.lead .in,.lead .lk.x{display:none}" +
      ".form input,.form textarea{width:100%;border:1px solid #ddd;border-radius:10px;padding:10px 12px;font-size:14px;margin-bottom:8px;background:#fff;color:#111}.form textarea{min-height:90px;resize:vertical}" +
      ".dt{display:inline-flex;gap:4px;align-items:center;height:20px}.dt i{width:7px;height:7px;border-radius:50%;background:#a3a3a3;animation:b 1.2s infinite ease-in-out}.dt i:nth-child(2){animation-delay:.15s}.dt i:nth-child(3){animation-delay:.3s}@keyframes b{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-5px);opacity:1}}" +
      ".e{color:#b00020;font-size:13px;margin:0 0 8px}.k{font-size:14px;line-height:1.5}</style>" +
      '<div id="root"><div class="c"><div class="h"><b>' + T.title + "</b><span>● " + T.sub + '</span></div>' +
      '<div class="msgs" id="msgs"></div>' +
      '<div class="form"><form id="f"><input name="n" placeholder="' + T.name + '" autocomplete="name"><input name="e" type="email" placeholder="' + T.email + '" autocomplete="email"><textarea name="m" placeholder="' + T.msg + '"></textarea><p class="e" id="er" hidden>' + T.err + '</p><button class="s">' + T.submit + '</button></form><p class="k" id="ok" hidden>' + T.sent + '</p></div>' +
      '<form class="in" id="cf"><input id="ci" placeholder="' + T.ph + '" maxlength="500" autocomplete="off"><button>' + T.send + '</button></form>' +
      '<button class="lk" id="lk">' + T.leave + '</button></div>' +
      '<button class="l" aria-label="' + T.open + '"><svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg></button></div>';
    document.body.appendChild(host);
    var root = r.getElementById("root"), box = r.querySelector(".c"), msgs = r.getElementById("msgs"), hist = [], busy = false;
    function add(role, text) {
      var d = document.createElement("div");
      d.className = "m " + (role === "user" ? "u" : "a");
      d.textContent = text;
      msgs.appendChild(d);
      msgs.scrollTop = msgs.scrollHeight;
      return d;
    }
    function lead(on) { box.classList.toggle("lead", on); r.getElementById("lk").textContent = on ? T.back : T.leave; }
    add("assistant", T.hi);
    r.querySelector(".l").onclick = function () { root.classList.toggle("o"); };
    r.getElementById("lk").onclick = function () { lead(!box.classList.contains("lead")); };
    function post(path, data) {
      var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 20000);
      return fetch(WORKER + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data), signal: ctl.signal })
        .then(function (res) { clearTimeout(t); if (!res.ok) throw 0; return res.json(); });
    }
    r.getElementById("cf").onsubmit = function (ev) {
      ev.preventDefault();
      var inp = r.getElementById("ci"), text = inp.value.trim();
      if (!text || busy) return;
      inp.value = ""; busy = true;
      add("user", text); hist.push({ role: "user", content: text });
      var wait = add("assistant", ""); wait.innerHTML = '<span class="dt"><i></i><i></i><i></i></span>';
      post("/chat", { messages: hist, lang: LANG })
        .then(function (j) { if (!j.reply) throw 0; wait.textContent = j.reply; hist.push({ role: "assistant", content: j.reply }); })
        .catch(function () { wait.textContent = T.fail; hist.pop(); lead(true); })
        .then(function () { busy = false; });
    };
    r.getElementById("f").onsubmit = function (ev) {
      ev.preventDefault();
      var f = ev.target, n = f.n.value.trim(), e = f.e.value.trim(), m = f.m.value.trim(), btn = f.querySelector("button");
      if (!n || !/^\S+@\S+\.\S+$/.test(e)) { r.getElementById("er").hidden = false; return; }
      r.getElementById("er").hidden = true; btn.disabled = true; btn.textContent = T.sending;
      post("/lead", { name: n, email: e, message: m, lang: LANG })
        .then(function () { f.hidden = true; r.getElementById("ok").hidden = false; })
        .catch(function () { btn.disabled = false; btn.textContent = T.submit; var er = r.getElementById("er"); er.textContent = T.fail; er.hidden = false; });
    };
  }

  var done = false;
  function fail() { if (!done) { done = true; fallback(); } }
  var timer = setTimeout(fail, 4000);
  fetch(API + "/api/widget/config?key=" + encodeURIComponent(KEY), { mode: "cors" })
    .then(function (res) { if (!res.ok) throw 0; return res.json(); })
    .then(function (j) { if (done) return; if (!j || !j.config) throw 0; done = true; clearTimeout(timer); realWidget(); })
    .catch(fail);
})();
