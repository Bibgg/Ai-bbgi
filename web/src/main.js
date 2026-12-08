import './style.css';

const app = document.querySelector('#app');
const API_BASE = 'https://ai-bbgi-privateai-api.onrender.com';
const state = {
  clientId: localStorage.getItem('bigico_client_id') || crypto.randomUUID(),
  token: localStorage.getItem('bigico_token') || '',
  providers: [], sessions: [], sessionId: null, messages: [],
  provider: 'auto', busy: false, sidebarOpen: false
};
localStorage.setItem('bigico_client_id', state.clientId);

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function renderMarkdown(source) {
  return escapeHtml(source)
    .replace(/```([\\w.+-]*)\\n([\\s\\S]*?)```/g, (_, lang, code) =>
      `<pre class="code"><div class="code-head">${escapeHtml(lang || 'code')}</div><code>${code.trimEnd()}</code></pre>`)
    .replace(/^### (.*)$/gm, '<h3>$1</h3>')
    .replace(/^## (.*)$/gm, '<h2>$1</h2>')
    .replace(/^# (.*)$/gm, '<h1>$1</h1>')
    .replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>')
    .replace(/\\*(.*?)\\*/g, '<em>$1</em>')
    .replace(/\\n/g, '<br>');
}

async function ensureAuth() {
  if (state.token) return;
  const response = await fetch(`${API_BASE}/api/auth/guest`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId: state.clientId })
  });
  const data = await response.json();
  if (!response.ok || !data.token) throw new Error(data.error || 'Secure session could not be created.');
  state.token = data.token;
  localStorage.setItem('bigico_token', state.token);
}

async function api(path, options = {}) {
  await ensureAuth();
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${state.token}`, ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    state.token = '';
    localStorage.removeItem('bigico_token');
  }
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

const tools = [
  { id: 'image', icon: '▧', name: 'Understand images', desc: 'Ask questions about photos and visuals', status: 'COMING SOON', tone: 'violet' },
  { id: 'voice', icon: '◖', name: 'Voice conversations', desc: 'Talk naturally with your AI assistant', status: 'COMING SOON', tone: 'cyan' },
  { id: 'files', icon: '▤', name: 'PDFs & files', desc: 'Read, summarize and explore documents', status: 'COMING SOON', tone: 'blue' },
  { id: 'code', icon: '</>', name: 'Coding assistant', desc: 'Build, explain and debug code', status: 'COMING SOON', tone: 'orange' },
  { id: 'search', icon: '⌕', name: 'Web research', desc: 'Find information across the web', status: 'COMING SOON', tone: 'green' },
  { id: 'connect', icon: '⌘', name: 'AI tool connections', desc: 'Connect useful tools and workflows', status: 'COMING SOON', tone: 'pink' }
];

function render() {
  app.innerHTML = `
    <div class="app-shell ${state.sidebarOpen ? 'sidebar-open' : ''}">
      <aside class="sidebar">
        <a class="brand" href="#" aria-label="BIGICO AI home">
          <span class="brand-symbol"><i></i><i></i><i></i></span>
          <span class="brand-copy"><strong>BIGICO<span>AI</span></strong><small>INTELLIGENCE, CONNECTED</small></span>
        </a>
        <button class="new-chat" id="new-chat"><span>＋</span> New conversation <kbd>⌘ K</kbd></button>
        <div class="side-label">WORKSPACE</div>
        <button class="nav-item active" id="nav-chat"><span class="nav-icon">◈</span> AI Assistant</button>
        <div class="side-label history-label">YOUR HISTORY <span>RECENT</span></div>
        <div class="history" id="history"></div>
        <div class="sidebar-spacer"></div>
        <div class="privacy-card"><span class="privacy-icon">◉</span><div><b>Private by design</b><small>Your conversations stay in your account.</small></div><span class="privacy-check">✓</span></div>
        <div class="profile-row"><div class="profile-avatar">B</div><div class="profile-copy"><b>My workspace</b><small>Signed-in experience</small></div><button class="profile-more" aria-label="Account menu">•••</button></div>
      </aside>
      <div class="mobile-scrim" id="overlay"></div>
      <main class="main-panel">
        <header class="topbar">
          <div class="topbar-left"><button class="mobile-menu" id="menu-toggle" aria-label="Open navigation">☰</button><div class="breadcrumb">Workspace <span>/</span> <b>AI Assistant</b></div></div>
          <div class="topbar-right"><span class="secure-pill"><i></i> SECURE SESSION</span><span class="topbar-divider"></span><button class="help-button" aria-label="Help">?</button></div>
        </header>
        <section class="workspace" id="workspace">
          <div class="welcome" id="welcome">
            <div class="welcome-kicker"><span class="kicker-line"></span> YOUR INTELLIGENCE HUB <span class="kicker-line"></span></div>
            <div class="hero-mark"><div class="hero-core">B</div><span class="orbit orbit-one"></span><span class="orbit orbit-two"></span><span class="orbit-dot"></span></div>
            <h1>One mind.<br><span>Infinite ways forward.</span></h1>
            <p class="hero-description">Meet your personal AI workspace. Think through ideas, solve problems and create what matters — all in one place.</p>
            <div class="hero-actions"><span class="live-indicator"><i></i> AI workspace ready</span><span class="hero-divider"></span><span class="hero-note">One conversation, many possibilities</span></div>
            <div class="section-heading"><div><span class="section-eyebrow">EXPLORE YOUR WORKSPACE</span><h2>What would you like to do?</h2></div><span class="section-count">06 CAPABILITIES</span></div>
            <div class="tool-grid">
              ${tools.map(tool => `
                <article class="tool-card ${tool.tone}" aria-label="${tool.name}">
                  <div class="tool-card-top"><span class="tool-icon">${tool.icon}</span><span class="tool-status">${tool.status}</span></div>
                  <h3>${tool.name}</h3><p>${tool.desc}</p>
                  <div class="tool-card-foot"><span>EXPLORE CAPABILITY</span><span class="tool-arrow">↗</span></div>
                </article>`).join('')}
            </div>
            <div class="prompt-starters"><div class="starter-heading">OR START WITH A QUESTION</div>
              <div class="starter-list">
                <button data-prompt="Help me turn a new idea into a practical step-by-step plan."><span>✳</span> Turn an idea into a plan <b>↗</b></button>
                <button data-prompt="Explain a complex topic in simple language with examples."><span>◌</span> Help me understand something <b>↗</b></button>
                <button data-prompt="Help me write, review or improve some code."><span>⌘</span> Create something with code <b>↗</b></button>
              </div>
            </div>
          </div>
          <div class="messages" id="messages"></div>
        </section>
        <footer class="composer-area">
          <div class="composer">
            <textarea id="prompt" rows="1" placeholder="Ask BIGICO AI anything..." aria-label="Message BIGICO AI"></textarea>
            <div class="composer-bottom">
              <div class="composer-tools"><button class="composer-tool" disabled title="File and image uploads are coming soon">＋</button><span class="composer-separator"></span><span class="model-label">MODEL</span><select id="provider-select" aria-label="AI model"><option value="auto">Auto · Best available</option></select></div>
              <div class="composer-send"><span class="keyboard-hint">ENTER TO SEND</span><button class="send-button" id="send" aria-label="Send message">↑</button></div>
            </div>
          </div>
          <p class="composer-footnote"><span>✧</span> BIGICO AI can make mistakes. Verify important information.</p>
        </footer>
      </main>
    </div>
    <div class="toast" id="toast" role="status"></div>
  `;
  renderHistory(); renderMessages(); populateProviders(); bindEvents();
}

function renderHistory() {
  const host = document.querySelector('#history');
  if (!host) return;
  host.innerHTML = state.sessions.map(session => `
    <button class="history-item ${session._id === state.sessionId ? 'active' : ''}" data-session="${escapeHtml(session._id)}">
      <span class="history-glyph">◦</span><span>${escapeHtml(session.title || 'New conversation')}</span>
    </button>`).join('') || '<div class="history-empty">Your conversations will appear here.</div>';
}

function renderMessages() {
  const welcome = document.querySelector('#welcome');
  const host = document.querySelector('#messages');
  if (!host || !welcome) return;
  welcome.hidden = state.messages.length > 0;
  host.innerHTML = state.messages.map(message => `
    <article class="message ${message.role === 'user' ? 'user-message' : 'assistant-message'}">
      <div class="message-avatar ${message.role === 'user' ? 'user-avatar' : ''}">${message.role === 'user' ? 'Y' : 'B'}</div>
      <div class="message-content"><div class="message-author">${message.role === 'user' ? 'You' : 'BIGICO AI'} ${message.provider ? `<span class="provider-tag">${escapeHtml(message.provider)}</span>` : ''}</div>
      <div class="message-body">${message.role === 'assistant' ? renderMarkdown(message.content) : escapeHtml(message.content).replace(/\\n/g, '<br>')}</div></div>
    </article>`).join('');
  host.scrollTop = host.scrollHeight;
}

function populateProviders() {
  const select = document.querySelector('#provider-select');
  if (!select) return;
  select.innerHTML = '<option value="auto">Auto · Best available</option>' +
    state.providers.map(provider => `<option value="${escapeHtml(provider.id)}">${escapeHtml(provider.name)} · ${escapeHtml(provider.model)}</option>`).join('');
  select.value = state.provider;
}

function toast(message) {
  const el = document.querySelector('#toast'); if (!el) return;
  el.textContent = message; el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3200);
}

async function refreshWorkspace() {
  try {
    await ensureAuth();
    const [models, sessions] = await Promise.all([api('/api/models'), api('/api/sessions')]);
    state.providers = models.providers || []; state.sessions = sessions.sessions || [];
    const pill = document.querySelector('.secure-pill');
    if (pill) pill.innerHTML = '<i></i> SECURE SESSION';
    renderHistory(); populateProviders();
  } catch (error) {
    const pill = document.querySelector('.secure-pill');
    if (pill) { pill.classList.add('offline'); pill.textContent = 'CONNECTION UNAVAILABLE'; }
    toast(error.message);
  }
}

async function openSession(id) {
  try {
    const data = await api(`/api/sessions/${encodeURIComponent(id)}/messages`);
    state.sessionId = id;
    state.messages = (data.messages || []).filter(item => ['user', 'assistant'].includes(item.role))
      .map(item => ({ role: item.role, content: item.content, provider: item.provider }));
    renderHistory(); renderMessages(); closeSidebar();
  } catch (error) { toast(error.message); }
}

function newChat() {
  state.sessionId = null; state.messages = [];
  renderHistory(); renderMessages(); closeSidebar();
  document.querySelector('#prompt').focus();
}

async function sendMessage() {
  if (state.busy) return;
  const input = document.querySelector('#prompt');
  const message = input.value.trim();
  if (!message) return;
  if (!state.providers.length) { toast('AI services are not available right now. Please try again shortly.'); return; }
  state.messages.push({ role: 'user', content: message });
  input.value = ''; input.style.height = 'auto'; state.busy = true;
  document.querySelector('#send').disabled = true; renderMessages();
  state.messages.push({ role: 'assistant', content: 'Thinking…', provider: 'BIGICO AI' }); renderMessages();
  try {
    const data = await api('/api/chat', { method: 'POST', body: JSON.stringify({ message, sessionId: state.sessionId, provider: state.provider }) });
    state.sessionId = data.sessionId;
    state.messages[state.messages.length - 1] = { role: 'assistant', content: data.reply, provider: data.providerName || data.provider || 'AI API' };
    const sessions = await api('/api/sessions'); state.sessions = sessions.sessions || []; renderHistory();
  } catch (error) {
    state.messages[state.messages.length - 1] = { role: 'assistant', content: `I couldn't complete that request. ${error.message}`, provider: 'Connection error' };
  } finally {
    state.busy = false; document.querySelector('#send').disabled = false; renderMessages(); input.focus();
  }
}

function closeSidebar() {
  state.sidebarOpen = false;
  document.querySelector('.app-shell').classList.remove('sidebar-open');
  document.querySelector('#overlay').classList.remove('show');
}

function bindEvents() {
  document.querySelector('#new-chat').addEventListener('click', newChat);
  document.querySelector('#nav-chat').addEventListener('click', newChat);
  document.querySelector('#send').addEventListener('click', sendMessage);
  document.querySelector('#prompt').addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); }
  });
  document.querySelector('#prompt').addEventListener('input', event => {
    event.target.style.height = 'auto'; event.target.style.height = Math.min(event.target.scrollHeight, 180) + 'px';
  });
  document.querySelector('#provider-select').addEventListener('change', event => { state.provider = event.target.value; });
  document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click', () => {
    document.querySelector('#prompt').value = button.dataset.prompt; document.querySelector('#prompt').focus();
  }));
  document.querySelector('#history').addEventListener('click', event => {
    const button = event.target.closest('[data-session]'); if (button) openSession(button.dataset.session);
  });
  document.querySelector('#menu-toggle').addEventListener('click', () => {
    state.sidebarOpen = !state.sidebarOpen;
    document.querySelector('.app-shell').classList.toggle('sidebar-open', state.sidebarOpen);
    document.querySelector('#overlay').classList.toggle('show', state.sidebarOpen);
  });
  document.querySelector('#overlay').addEventListener('click', closeSidebar);
}

render();
refreshWorkspace();
