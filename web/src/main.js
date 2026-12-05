import './style.css';

const app = document.querySelector('#app');
const DEFAULT_BACKEND = 'https://ai-bbgi-privateai-api.onrender.com';
const state = {
  backend: localStorage.getItem('bigico_backend') || DEFAULT_BACKEND,
  clientId: localStorage.getItem('bigico_client_id') || crypto.randomUUID(),
  token: localStorage.getItem('bigico_token') || '',
  providers: [],
  sessions: [],
  sessionId: null,
  messages: [],
  provider: 'auto',
  busy: false,
  sidebarOpen: false
};
localStorage.setItem('bigico_client_id', state.clientId);

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function renderMarkdown(source) {
  const escaped = escapeHtml(source);
  return escaped
    .replace(/```([\w.+-]*)\n([\s\S]*?)```/g, (_, lang, code) =>
      `<pre class="code"><div class="code-head">${escapeHtml(lang || 'code')}</div><code>${code.trimEnd()}</code></pre>`)
    .replace(/^### (.*)$/gm, '<h3>$1</h3>')
    .replace(/^## (.*)$/gm, '<h2>$1</h2>')
    .replace(/^# (.*)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

async function ensureAuth() {
  if (state.token) return;
  const response = await fetch(`${state.backend}/api/auth/guest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId: state.clientId })
  });
  const data = await response.json();
  if (!response.ok || !data.token) throw new Error(data.error || 'Could not create a secure session.');
  state.token = data.token;
  localStorage.setItem('bigico_token', state.token);
}

async function api(path, options = {}) {
  await ensureAuth();
  const response = await fetch(`${state.backend}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${state.token}`,
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    state.token = '';
    localStorage.removeItem('bigico_token');
  }
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function render() {
  app.innerHTML = `
    <div class="shell ${state.sidebarOpen ? 'sidebar-open' : ''}">
      <aside class="sidebar">
        <div class="brand"><div class="brand-mark">B</div><div><strong>BIGICO AI</strong><small>One workspace. Many minds.</small></div></div>
        <button class="new-chat" id="new-chat"><span>＋</span> New chat</button>
        <div class="history-title">RECENT CHATS</div>
        <div class="history" id="history"></div>
        <div class="sidebar-bottom">
          <div class="secure-note"><span class="pulse"></span> Private API connection</div>
          <button class="settings-link" id="settings-open">⚙ Settings</button>
          <div class="profile"><div class="avatar">B</div><div><strong>Guest workspace</strong><small>BIGICO AI</small></div></div>
        </div>
      </aside>
      <main class="main">
        <header class="topbar">
          <button class="icon-button menu-button" id="menu-toggle" aria-label="Open menu">☰</button>
          <div class="mobile-brand">BIGICO <span>AI</span></div>
          <div class="topbar-right"><span class="status-dot"></span><span id="connection-label">Connecting</span><button class="icon-button" id="settings-top" aria-label="Settings">⚙</button></div>
        </header>
        <section class="workspace">
          <div class="welcome" id="welcome">
            <div class="orb"><span></span><span></span><span></span></div>
            <div class="eyebrow">YOUR AI WORKSPACE</div>
            <h1>Ideas become <span>possibilities.</span></h1>
            <p>Ask anything. BIGICO AI connects to multiple AI providers and finds an available model for your conversation.</p>
            <div class="suggestions">
              <button data-prompt="Help me plan a new business from zero.">✦ <span><b>Plan a business</b><small>Turn an idea into a roadmap</small></span></button>
              <button data-prompt="Explain a difficult topic in simple language with examples.">◈ <span><b>Learn something</b><small>Make complex topics simple</small></span></button>
              <button data-prompt="Help me write and debug some code.">⌘ <span><b>Build with code</b><small>Write, review and debug</small></span></button>
            </div>
          </div>
          <div class="messages" id="messages"></div>
        </section>
        <footer class="composer-wrap">
          <div class="composer">
            <textarea id="prompt" rows="1" placeholder="Message BIGICO AI..." aria-label="Message BIGICO AI"></textarea>
            <div class="composer-bottom">
              <div class="model-control"><span class="model-spark">✧</span><select id="provider-select" aria-label="AI provider"><option value="auto">Auto · Best available</option></select></div>
              <div class="composer-actions"><span class="hint">Enter to send · Shift + Enter for new line</span><button class="send-button" id="send" aria-label="Send message">↑</button></div>
            </div>
          </div>
          <p class="disclaimer">BIGICO AI uses third-party AI services. Responses may be inaccurate; avoid sharing sensitive information.</p>
        </footer>
      </main>
    </div>
    <div class="overlay" id="overlay"></div>
    <dialog id="settings-dialog">
      <form method="dialog" class="dialog-head"><div><span class="eyebrow">CONNECTION</span><h2>Workspace settings</h2></div><button class="icon-button" value="cancel" aria-label="Close">×</button></form>
      <label for="backend-input">BIGICO AI backend URL</label>
      <input id="backend-input" type="url" value="${escapeHtml(state.backend)}" placeholder="https://your-backend.example.com" />
      <p class="settings-help">Provider API keys are stored on the backend only. They are never entered or saved in this browser.</p>
      <div class="dialog-actions"><button class="secondary" value="cancel" form="settings-dialog">Cancel</button><button class="primary" id="save-settings" type="button">Save & reconnect</button></div>
    </dialog>
    <div class="toast" id="toast" role="status"></div>
  `;
  renderHistory();
  renderMessages();
  populateProviders();
  bindEvents();
}

function renderHistory() {
  const host = document.querySelector('#history');
  if (!host) return;
  host.innerHTML = state.sessions.map((session) => `
    <button class="history-item ${session._id === state.sessionId ? 'active' : ''}" data-session="${escapeHtml(session._id)}">
      <span>▱</span><span>${escapeHtml(session.title || 'New conversation')}</span>
    </button>`).join('') || '<div class="history-empty">Your conversations will appear here.</div>';
}

function renderMessages() {
  const welcome = document.querySelector('#welcome');
  const host = document.querySelector('#messages');
  if (!host || !welcome) return;
  welcome.hidden = state.messages.length > 0;
  host.innerHTML = state.messages.map((message) => `
    <article class="message ${message.role === 'user' ? 'user-message' : 'assistant-message'}">
      <div class="message-avatar">${message.role === 'user' ? 'Y' : 'B'}</div>
      <div class="message-content"><div class="message-author">${message.role === 'user' ? 'You' : 'BIGICO AI'} ${message.provider ? `<span class="provider-tag">${escapeHtml(message.provider)}</span>` : ''}</div>
      <div class="message-body">${message.role === 'assistant' ? renderMarkdown(message.content) : escapeHtml(message.content).replace(/\n/g, '<br>')}</div></div>
    </article>`).join('');
  host.scrollTop = host.scrollHeight;
}

function populateProviders() {
  const select = document.querySelector('#provider-select');
  if (!select) return;
  select.innerHTML = '<option value="auto">Auto · Best available</option>' +
    state.providers.map((provider) => `<option value="${escapeHtml(provider.id)}">${escapeHtml(provider.name)} · ${escapeHtml(provider.model)}</option>`).join('');
  select.value = state.provider;
}

function toast(message) {
  const el = document.querySelector('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3200);
}

async function refreshWorkspace() {
  try {
    await ensureAuth();
    const [models, sessions] = await Promise.all([api('/api/models'), api('/api/sessions')]);
    state.providers = models.providers || [];
    state.sessions = sessions.sessions || [];
    document.querySelector('#connection-label').textContent = state.providers.length ? 'AI services ready' : 'No AI provider configured';
    document.querySelector('.status-dot').classList.toggle('offline', !state.providers.length);
    renderHistory();
    populateProviders();
    if (!state.providers.length) toast('Add at least one provider API key in your backend environment.');
  } catch (error) {
    document.querySelector('#connection-label').textContent = 'Connection unavailable';
    document.querySelector('.status-dot').classList.add('offline');
    toast(error.message);
  }
}

async function openSession(id) {
  try {
    const data = await api(`/api/sessions/${encodeURIComponent(id)}/messages`);
    state.sessionId = id;
    state.messages = (data.messages || []).filter((item) => ['user', 'assistant'].includes(item.role))
      .map((item) => ({ role: item.role, content: item.content, provider: item.provider }));
    renderHistory();
    renderMessages();
    closeSidebar();
  } catch (error) { toast(error.message); }
}

function newChat() {
  state.sessionId = null;
  state.messages = [];
  renderHistory();
  renderMessages();
  closeSidebar();
  document.querySelector('#prompt').focus();
}

async function sendMessage() {
  if (state.busy) return;
  const input = document.querySelector('#prompt');
  const message = input.value.trim();
  if (!message) return;
  if (!state.providers.length) { toast('No AI provider is configured yet.'); return; }
  state.messages.push({ role: 'user', content: message });
  input.value = '';
  input.style.height = 'auto';
  state.busy = true;
  document.querySelector('#send').disabled = true;
  renderMessages();
  state.messages.push({ role: 'assistant', content: 'Thinking…', provider: 'BIGICO AI' });
  renderMessages();
  try {
    const data = await api('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ message, sessionId: state.sessionId, provider: state.provider })
    });
    state.sessionId = data.sessionId;
    state.messages[state.messages.length - 1] = {
      role: 'assistant', content: data.reply,
      provider: data.providerName || data.provider || 'AI API'
    };
    const sessions = await api('/api/sessions');
    state.sessions = sessions.sessions || [];
    renderHistory();
  } catch (error) {
    state.messages[state.messages.length - 1] = { role: 'assistant', content: `I couldn't complete that request. ${error.message}`, provider: 'Connection error' };
  } finally {
    state.busy = false;
    document.querySelector('#send').disabled = false;
    renderMessages();
    input.focus();
  }
}

function openSettings() {
  document.querySelector('#backend-input').value = state.backend;
  document.querySelector('#settings-dialog').showModal();
}
function closeSidebar() {
  state.sidebarOpen = false;
  document.querySelector('.shell').classList.remove('sidebar-open');
  document.querySelector('#overlay').classList.remove('show');
}
function bindEvents() {
  document.querySelector('#new-chat').addEventListener('click', newChat);
  document.querySelector('#send').addEventListener('click', sendMessage);
  document.querySelector('#prompt').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); }
  });
  document.querySelector('#prompt').addEventListener('input', (event) => {
    event.target.style.height = 'auto';
    event.target.style.height = Math.min(event.target.scrollHeight, 180) + 'px';
  });
  document.querySelector('#provider-select').addEventListener('change', (event) => { state.provider = event.target.value; });
  document.querySelectorAll('[data-prompt]').forEach((button) => button.addEventListener('click', () => {
    document.querySelector('#prompt').value = button.dataset.prompt;
    document.querySelector('#prompt').focus();
  }));
  document.querySelector('#history').addEventListener('click', (event) => {
    const button = event.target.closest('[data-session]');
    if (button) openSession(button.dataset.session);
  });
  document.querySelector('#settings-open').addEventListener('click', openSettings);
  document.querySelector('#settings-top').addEventListener('click', openSettings);
  document.querySelector('#save-settings').addEventListener('click', async () => {
    const url = document.querySelector('#backend-input').value.trim().replace(/\/$/, '');
    if (!url.startsWith('https://')) { toast('Use a valid HTTPS backend URL.'); return; }
    state.backend = url;
    localStorage.setItem('bigico_backend', url);
    state.token = '';
    localStorage.removeItem('bigico_token');
    document.querySelector('#settings-dialog').close();
    await refreshWorkspace();
  });
  document.querySelector('#menu-toggle').addEventListener('click', () => {
    state.sidebarOpen = !state.sidebarOpen;
    document.querySelector('.shell').classList.toggle('sidebar-open', state.sidebarOpen);
    document.querySelector('#overlay').classList.toggle('show', state.sidebarOpen);
  });
  document.querySelector('#overlay').addEventListener('click', closeSidebar);
}

render();
refreshWorkspace();
