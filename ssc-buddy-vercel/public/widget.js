/* SSC Buddy embeddable widget. Add to any page:
   <script src="https://YOUR-SERVER/widget.js" data-api="https://YOUR-SERVER/api/chat" defer></script> */
(function () {
  var me = document.currentScript || document.querySelector('script[src*="widget.js"]');
  var API = (me && me.dataset.api) || '/api/chat';
  var BASE = me && me.src ? me.src.replace(/[^\/]*$/, '') : '/';
  var FALLBACK = 'https://sfl.izmirekonomi.edu.tr/ssc/en/haftalik-etkinlik-takvimi';
  var WELCOME = "Hi! \uD83D\uDC4B Welcome to SSC Buddy!\nI\u2019m your Student Success Center assistant. I can help you learn more about SSC activities, find academic support resources, access practice materials, and improve your English.\nWhat would you like to work on today?";
  var QUICK = [["About SSC", "Tell me about the Student Success Center."], ["Study Materials", "I need study materials."], ["Practice Now", "I want to practice English now."], ["Workshops & Clubs", "What workshops and clubs does the SSC offer?"], ["Study Tips", "Give me some study tips."], ["Recommend Something", "Recommend something for me."], ["PIE Practice", "I want PIE practice."]];

  var host = document.createElement('div'); host.id = 'ssc-buddy-host'; document.body.appendChild(host);
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' +
    ':host{all:initial}*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.w{--brand:#0b3d91;--ink:#1b2333;--bg:#fff;--bot:#e8edf7;--line:#d5dbe8;--muted:#5b6578;--accent:#e2a400}' +
    '@media (prefers-color-scheme:dark){.w{--brand:#6c9bff;--ink:#e8ecf4;--bg:#181e2b;--bot:#232b3d;--line:#2d3650;--muted:#9aa5ba}.send,.me,.abtn,.fab{color:#0b1020!important}}' +
    '.fab{position:fixed;right:20px;bottom:20px;width:60px;height:60px;border-radius:50%;border:0;background:var(--brand);color:#fff;font-size:26px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3);z-index:2147483000}' +
    '.win{position:fixed;right:20px;bottom:92px;width:380px;max-width:calc(100vw - 24px);height:600px;max-height:calc(100vh - 110px);display:flex;flex-direction:column;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.3);overflow:hidden;z-index:2147483000}' +
    '.win[hidden]{display:none}' +
    'header{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--brand);color:#fff}header b{font-size:15px}header small{display:block;font-size:11px;opacity:.85}' +
    '.sp{flex:1}.hb{background:transparent;border:1px solid #fff;color:#fff;border-radius:8px;padding:3px 8px;font-size:12px;cursor:pointer}' +
    '.w.hc{--brand:#ffe600;--ink:#fff;--bg:#000;--bot:#111;--line:#fff;--muted:#fff;--accent:#ffe600}.w.hc header,.w.hc .hb,.w.hc .fab,.w.hc .send,.w.hc .me,.w.hc .abtn{color:#000!important}.w.hc .hb{border-color:#000}.w.hc .chip:hover{color:#000}' +
    '.st{display:flex;gap:12px;padding:4px 12px;font-size:12px;color:var(--muted);border-bottom:1px solid var(--line)}' +
    '.log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}' +
    '.msg{max-width:88%;padding:8px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word;font-size:14.5px;line-height:1.45}' +
    '.bot{background:var(--bot);align-self:flex-start}.me{background:var(--brand);color:#fff;align-self:flex-end}' +
    '.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{background:var(--bg);color:var(--ink);border:1.5px solid var(--brand);border-radius:999px;padding:5px 12px;font-size:13px;cursor:pointer;text-align:left}.chip:hover{background:var(--brand);color:#fff}' +
    '.audio{margin:6px 0;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--bg);white-space:normal}.arow{display:flex;flex-wrap:wrap;gap:6px}' +
    '.abtn{background:var(--brand);color:#fff;border:0;border-radius:999px;padding:5px 11px;font-size:13px;cursor:pointer}.atr{margin-top:6px;font-size:13px;color:var(--muted);white-space:pre-wrap}' +
    'form{display:flex;gap:6px;padding:8px 10px;border-top:1px solid var(--line)}textarea{flex:1;resize:none;font-size:14px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:8px;max-height:90px}' +
    '.send,.mic{border:0;border-radius:10px;padding:0 12px;cursor:pointer;font-size:14px}.send{background:var(--brand);color:#fff;font-weight:600}.mic{background:var(--bot);color:var(--ink)}.mic.on{background:var(--accent);color:#000}.send:disabled{opacity:.5}' +
    '.logobar{background:#fff;display:flex;justify-content:center;padding:6px 10px;border-bottom:1px solid var(--line)}.logobar img{height:44px;max-width:100%;object-fit:contain}.msg a{color:inherit;font-weight:600;text-decoration:underline;word-break:break-all}.bot a{color:var(--brand)}' +
    'footer{padding:4px 10px 8px;font-size:10.5px;color:var(--muted);text-align:center}' +
    'button:focus-visible,textarea:focus-visible{outline:3px solid var(--accent);outline-offset:2px}.sr{position:absolute;left:-9999px}' +
    '</style><div class="w">' +
    '<button class="fab" aria-label="Open SSC Buddy chat" aria-expanded="false">\uD83D\uDCAC</button>' +
    '<section class="win" role="dialog" aria-label="SSC Buddy chat" hidden>' +
    '<div class="logobar"><img alt="Izmir University of Economics, School of Foreign Languages, Student Success Center" src="' + BASE + 'logo.png"></div>' +
    '<header><div><b>SSC Buddy</b><small>IUE School of Foreign Languages \u00b7 SSC</small></div><span class="sp"></span>' +
    '<button class="hb" id="ct" type="button" aria-pressed="false" aria-label="Toggle high contrast" title="High contrast">\u25D0</button><button class="hb" id="nt" type="button">New topic</button><button class="hb" id="rs" type="button">Restart</button><button class="hb" id="cl" type="button" aria-label="Close chat">\u2715</button></header>' +
    '<div class="st" aria-live="polite"><span id="sl">Level: not set</span><span id="ss">Score: \u2013</span></div>' +
    '<div class="log" id="log" role="log" aria-live="polite" aria-label="Chat messages"></div>' +
    '<form id="f"><label class="sr" for="in">Type your message</label><textarea id="in" rows="1" maxlength="500" placeholder="Type your message\u2026"></textarea>' +
    '<button class="mic" id="mic" type="button" aria-label="Speak your message" hidden>\uD83C\uDFA4</button><button class="send" id="sd" type="submit">Send</button></form>' +
    '<footer>SSC Buddy is an AI assistant and can make mistakes. Please don\u2019t share personal data (ID numbers, passwords).</footer>' +
    '</section></div>';

  var $ = function (id) { return root.getElementById(id); };
  var fab = root.querySelector('.fab'), win = root.querySelector('.win'), log = $('log'), inp = $('in'), sd = $('sd');
  var history = [], busy = false, started = false;

  function appendLinks(el, text) { var re = /(https?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?])/g, i = 0, m;
    while ((m = re.exec(text))) { if (m.index > i) el.appendChild(document.createTextNode(text.slice(i, m.index)));
      var a = document.createElement('a'); a.href = m[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = m[1]; el.appendChild(a); i = re.lastIndex; }
    if (i < text.length) el.appendChild(document.createTextNode(text.slice(i))); }
  function add(t, c) { var d = document.createElement('div'); d.className = 'msg ' + c; appendLinks(d, t); log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function clearChips() { root.querySelectorAll('.chips').forEach(function (e) { e.remove(); }); }
  function chips(items, pick) { clearChips(); var w = document.createElement('div'); w.className = 'chips';
    items.forEach(function (it) { var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = it[0]; b.onclick = function () { pick(it[1]); }; w.appendChild(b); });
    log.appendChild(w); log.scrollTop = log.scrollHeight; }
  function setStatus(l, s) { $('sl').textContent = 'Level: ' + (l === '?' ? 'not set' : l); $('ss').textContent = 'Score: ' + (s === '-' ? '\u2013' : s); }

  // ----- listening audio (browser text-to-speech) -----
  function voices() { return window.speechSynthesis ? speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang); }) : []; }
  function best() { var v = voices(), p = [/natural|neural|online/i, /premium|enhanced/i, /google us english/i, /samantha|ava|allison|aria|jenny|zira|karen|daniel/i];
    for (var i = 0; i < p.length; i++) { var m = v.find(function (x) { return p[i].test(x.name); }); if (m) return m; } return v[0] || null; }
  function voicesReady() { return new Promise(function (r) { if (speechSynthesis.getVoices().length) return r(); var t = setTimeout(r, 1500); speechSynthesis.addEventListener('voiceschanged', function () { clearTimeout(t); r(); }, { once: true }); }); }
  var VNAMES = { F: ['Kathy', 'Shelley', 'Flo'], M: ['Fred'] };
  function usVoices() { return window.speechSynthesis ? speechSynthesis.getVoices().filter(function (v) { return /^en[-_]US$/i.test(v.lang); }) : []; }
  function pool(g) { var us = usVoices(), out = []; VNAMES[g].forEach(function (n) { var re = new RegExp('\\b' + n + '\\b'); var v = us.find(function (x) { return re.test(x.name); }); if (v && out.indexOf(v) < 0) out.push(v); }); return out; }
  function play(script, rate) {
    if (!window.speechSynthesis) return false;
    var P = { F: pool('F'), M: pool('M') }, used = {}, count = { F: 0, M: 0 }, fb = null, flip = 0;
    if (!P.F.length && !P.M.length && !fb) return false; speechSynthesis.cancel();
    script.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (line) {
      var m = line.match(/^([A-Za-z][\w .'-]{0,24}?)\s*(?:\[([FM])\])?:\s*(.+)$/), who = m ? m[1].trim() : 'Narrator', txt = m ? m[3] : line;
      if (!used[who]) { var g = m && m[2]; if (!g) g = (flip++ % 2) ? 'M' : 'F';
        var list = P[g], k = count[g]++, v = list.length ? list[k % list.length] : (fb || P.F[0] || P.M[0]);
        used[who] = { voice: v, pitch: list.length ? (g === 'M' ? Math.max(.75, 1 - Math.floor(k / list.length) * .1) : 1 + Math.floor(k / list.length) * .12) : ((g === 'F' ? 1.2 : .85) + k * .07), first: true }; }
      var sp = used[who];
      function speak(t) { var u = new SpeechSynthesisUtterance(t); var v = sp.voice; u.lang = v ? v.lang : 'en-US'; if (v) u.voice = v; u.pitch = sp.pitch; u.rate = rate; speechSynthesis.speak(u); }
      if (sp.first && /^Speaker\s*\d+$/i.test(who)) speak(who + '.');
      sp.first = false;
      (txt.match(/[^.!?]+[.!?]*/g) || []).forEach(function (t) { if (t.trim()) speak(t.trim()); });
    });
    return Object.keys(used).map(function (k) { return k + ' = ' + ((used[k].voice && used[k].voice.name) || '?'); }).join(' \u00b7 ');
  }
  function audioCard(script) {
    var w = document.createElement('div'); w.className = 'audio'; var row = document.createElement('div'); row.className = 'arow';
    var tr = document.createElement('div'); tr.className = 'atr'; tr.textContent = script.replace(/\s*\[(?:F|M)\]/g, ''); tr.hidden = !!window.speechSynthesis;
    var note = document.createElement('div'); note.className = 'atr'; note.hidden = true; note.textContent = 'No American English voice was found on this device, so the audio cannot play. Please read the transcript instead.';
    var info = document.createElement('div'); info.className = 'atr'; info.hidden = true;
    function go(r) { voicesReady().then(function () { var res = play(script, r); if (!res) { note.hidden = false; tr.hidden = false; } else { info.hidden = false; info.textContent = 'Voices: ' + res + ' | English (US) voices on this device: ' + (usVoices().map(function (v) { return v.name; }).join(', ') || 'none'); } }); }
    function mk(t, l, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'abtn'; b.textContent = t; b.setAttribute('aria-label', l); b.onclick = f; row.appendChild(b); }
    if (window.speechSynthesis) { mk('\uD83D\uDD0A Listen', 'Play the audio', function () { go(.92); }); mk('\uD83D\uDC22 Slower', 'Play the audio slowly', function () { go(.7); }); mk('\u23F9 Stop', 'Stop the audio', function () { speechSynthesis.cancel(); }); }
    mk('\uD83D\uDCC4 Transcript', 'Show or hide the transcript', function () { tr.hidden = !tr.hidden; });
    w.appendChild(row); w.appendChild(info); w.appendChild(note); w.appendChild(tr); return w;
  }
  function render(d, text) {
    d.textContent = ''; var re = /\[\[LISTEN\]\]([\s\S]*?)(\[\[\/LISTEN\]\]|$)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) appendLinks(d, text.slice(last, m.index));
      if (m[2]) d.appendChild(audioCard(m[1].trim())); else { d.appendChild(document.createTextNode('\uD83D\uDD0A Preparing the audio\u2026')); last = text.length; break; }
      last = re.lastIndex;
    }
    if (last < text.length) appendLinks(d, text.slice(last));
  }

  async function submit(text) {
    text = (text || '').trim(); if (!text || busy) return;
    busy = true; sd.disabled = true; clearChips(); add(text, 'me'); inp.value = '';
    history.push({ role: 'user', content: text });
    var d = add('SSC Buddy is typing\u2026', 'bot');
    try {
      var r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-20) }) });
      if (r.status === 429) throw new Error('rate');
      if (!r.ok) throw new Error('http');
      var raw = (await r.json()).reply || '';
      var st = raw.match(/\[\[STATE\s+level=(\S+)\s+score=(\S+)\s*\]\]/); if (st) setStatus(st[1], st[2]);
      var clean = raw.replace(/\[\[STATE[^\]]*\]\]/g, '').replace(/\*\*/g, '').trim();
      render(d, clean); history.push({ role: 'assistant', content: raw });
      var opts = Array.from(clean.matchAll(/^\s*([A-D])\)\s*(.+)$/gm));
      if (opts.length >= 2) chips(opts.map(function (o) { return [o[1] + ') ' + o[2], o[1] + ') ' + o[2]]; }), submit);
    } catch (e) {
      history.pop();
      d.textContent = e.message === 'rate' ? 'I\u2019m getting a lot of messages. Please wait a moment and try again.' : 'Sorry, something went wrong. Please try again. For SSC information, see: ' + FALLBACK;
    }
    busy = false; sd.disabled = false; inp.focus(); log.scrollTop = log.scrollHeight;
  }
  function start() { log.textContent = ''; history = []; setStatus('?', '-'); add(WELCOME, 'bot'); chips(QUICK, submit); }

  fab.onclick = function () { var open = win.hidden; win.hidden = !open; fab.setAttribute('aria-expanded', open); if (open) { if (!started) { started = true; start(); } inp.focus(); } };
  $('cl').onclick = function () { win.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.focus(); };
  $('ct').onclick = function () { var on = !root.querySelector('.w').classList.contains('hc'); root.querySelector('.w').classList.toggle('hc', on); $('ct').setAttribute('aria-pressed', on); };
  $('rs').onclick = start; $('nt').onclick = function () { if (!busy) { setStatus(($('sl').textContent.replace('Level: ', '') === 'not set') ? '?' : $('sl').textContent.replace('Level: ', ''), '-'); submit('Let\u2019s start a new topic.'); } };
  $('f').addEventListener('submit', function (e) { e.preventDefault(); submit(inp.value); });
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(inp.value); } });
  win.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('cl').onclick(); });

  // ----- microphone (browser speech recognition) -----
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) { var mic = $('mic'), rec = null; mic.hidden = false;
    mic.onclick = function () { if (rec) { rec.stop(); return; } rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true;
      var base = inp.value ? inp.value + ' ' : '';
      rec.onresult = function (e) { inp.value = base + Array.from(e.results).map(function (r) { return r[0].transcript; }).join(''); };
      rec.onend = function () { rec = null; mic.classList.remove('on'); }; rec.onerror = function () { rec = null; mic.classList.remove('on'); };
      mic.classList.add('on'); rec.start(); }; }
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = function () {};
})();
