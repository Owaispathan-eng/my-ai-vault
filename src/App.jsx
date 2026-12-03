import React, { useEffect, useMemo, useState } from 'react';
import { demoItems, navItems, typeMeta } from './data/demo';
import { testConnection, loadCatalog, saveCatalog, uploadAsset, downloadAsset } from './lib/github';

const CONFIG_KEY = 'aivault.github.config';
const TOKEN_KEY = 'aivault.github.token';

const iconPaths = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/></>,
  brain: <><path d="M12 18V6a3.5 3.5 0 0 0-6.7-1.4A3.5 3.5 0 0 0 4 11a3.5 3.5 0 0 0 1 6.7A3.5 3.5 0 0 0 12 18Z"/><path d="M12 18V6a3.5 3.5 0 0 1 6.7-1.4A3.5 3.5 0 0 1 20 11a3.5 3.5 0 0 1-1 6.7A3.5 3.5 0 0 1 12 18Z"/><path d="M8 8v2m8-2v2M8 15h.01M16 15h.01"/></>,
  palette: <><path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.4-3.4 1.8 1.8 0 0 1 1.3-3.1H18a3 3 0 0 0 3-3C21 6.8 17 3 12 3Z"/><path d="M7.5 10h.01M10 7.5h.01M14 7.5h.01M16.5 10h.01"/></>,
  scan: <><path d="M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3m0 8v3a1 1 0 0 1-1 1h-3m-8 0H5a1 1 0 0 1-1-1v-3"/><path d="M8 8h8v8H8z"/><path d="M10 12h4"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
  folder: <><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M3 10h18"/></>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 17v4h14v-4"/></>,
  github: <><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3 0 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S17.5 1 15 3a13 13 0 0 0-6 0C6.5 1 5.3 1.6 5.3 1.6a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.1 6.7 6.1 6.7A3.4 3.4 0 0 0 9 18.1V22"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.6-1.4-2.4L7.5 15a8 8 0 0 1 0-1.9L6.1 12l1.4-2.4 1.7.6a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 1.9Z" transform="translate(-1 -1) scale(1.08)"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></>,
  more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  edit: <><path d="m16 4 4 4L8 20H4v-4L16 4Z"/><path d="m14 6 4 4"/></>,
  trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></>,
  paperclip: <path d="m21.4 11.2-8.5 8.5a5 5 0 0 1-7.1-7.1l9.2-9.2a3.5 3.5 0 0 1 5 5l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  'shield-check': <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
  lightbulb: <><path d="M9 18h6m-5 4h4m-2-20a7 7 0 0 0-4 12.7c.6.4 1 1.1 1 1.8h6c0-.7.4-1.4 1-1.8A7 7 0 0 0 12 2Z"/></>,
  external: <><path d="M14 3h7v7m0-7-9 9"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
  bolt: <path d="m13 2-9 12h7l-1 8 10-13h-7l0-7Z"/>,
  book: <><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 1 4 17.5Z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 6h8M8 9h8"/></>,
  wand: <><path d="m15 4 5 5L8 21l-5-5L15 4Z"/><path d="m14 5 5 5M3 3v4m-2-2h4m14 11v4m-2-2h4"/></>
};

function Icon({ name, size = 18, className = '' }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name] || iconPaths.file}</svg>;
}

function formatDate(value) {
  if (!value) return 'Recently';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function prettyBytes(bytes = 0) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function App() {
  const [active, setActive] = useState('dashboard');
  const [items, setItems] = useState(demoItems);
  const [demoMode, setDemoMode] = useState(true);
  const [config, setConfig] = useState(() => {
    const defaults = { owner: 'Owaispathan-eng', repo: 'my-ai-vault-data', branch: '' };
    try {
      const saved = JSON.parse(localStorage.getItem(CONFIG_KEY)) || {};
      return {
        owner: saved.owner || defaults.owner,
        repo: saved.repo || defaults.repo,
        branch: saved.branch || defaults.branch
      };
    } catch { return defaults; }
  });
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [connected, setConnected] = useState(false);
  const [repoInfo, setRepoInfo] = useState(null);
  const [search, setSearch] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [resourceOpen, setResourceOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [filter, setFilter] = useState('All');
  const [cloneStyle, setCloneStyle] = useState('');
  const [cloneTopic, setCloneTopic] = useState('');
  const [cloneScript, setCloneScript] = useState('');
  const [voiceover, setVoiceover] = useState('No voiceover');
  const [voiceTiming, setVoiceTiming] = useState('');
  const [cloneNotes, setCloneNotes] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    if (config.owner && config.repo) {
      setLoading(true);
      loadCatalog(config, token).then(result => {
        setItems(result.items);
        setDemoMode(false);
        setConnected(true);
        setRepoInfo({ fullName: `${config.owner}/${config.repo}` });
      }).catch(() => {
        // Do not block the dashboard when no valid repo/token is configured yet.
      }).finally(() => setLoading(false));
    }
  // Initial restore only. Settings changes are connected explicitly.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timeout);
  }, [toast]);

  const activeMeta = navItems.find(item => item.id === active) || navItems[0];
  const counts = useMemo(() => ({
    prompts: items.filter(item => item.type === 'prompts').length,
    skills: items.filter(item => item.type === 'skills').length,
    styles: items.filter(item => item.type === 'styles').length,
    projects: items.filter(item => item.type === 'projects').length,
    files: items.filter(item => item.attachment || item.type === 'files').length
  }), [items]);

  const filteredItems = useMemo(() => {
    let result = active === 'dashboard' ? items : active === 'files'
      ? items.filter(item => item.attachment || item.type === 'files')
      : active === 'clone' ? items.filter(item => item.type === 'styles')
      : items.filter(item => item.type === active);
    if (filter !== 'All' && active !== 'dashboard') result = result.filter(item => item.category === filter);
    const term = search.trim().toLowerCase();
    if (term) result = result.filter(item => [item.title, item.description, item.category, item.content, ...(item.tags || [])].join(' ').toLowerCase().includes(term));
    return result.slice().sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  }, [items, active, filter, search]);

  const categories = useMemo(() => ['All', ...new Set(items.filter(item => item.type === active).map(item => item.category).filter(Boolean))], [items, active]);
  const recent = items.slice().sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)).slice(0, 4);
  const styleItems = items.filter(item => item.type === 'styles');

  function updateConfig(key, value) {
    setConfig(current => ({ ...current, [key]: value }));
  }

  async function connectGitHub() {
    setLoading(true);
    try {
      const clean = { owner: config.owner.trim(), repo: config.repo.trim(), branch: config.branch.trim() };
      const info = await testConnection(clean, token.trim());
      clean.branch = clean.branch || info.defaultBranch;
      const result = await loadCatalog(clean, token.trim());
      setConfig(clean);
      localStorage.setItem(CONFIG_KEY, JSON.stringify(clean));
      if (token.trim()) sessionStorage.setItem(TOKEN_KEY, token.trim());
      else sessionStorage.removeItem(TOKEN_KEY);
      setItems(result.items);
      setDemoMode(false);
      setConnected(true);
      setRepoInfo(info);
      setSettingsOpen(false);
      setToast(`Connected to ${info.fullName}`);
    } catch (error) {
      setToast(error.message || 'Could not connect to GitHub.');
    } finally { setLoading(false); }
  }

  function disconnectGitHub() {
    setConnected(false);
    setDemoMode(true);
    setItems(demoItems);
    setRepoInfo(null);
    setToken('');
    sessionStorage.removeItem(TOKEN_KEY);
    setToast('Disconnected. Showing sample content.');
  }

  async function persistItems(nextItems) {
    if (!connected || !token.trim()) {
      setSettingsOpen(true);
      throw new Error('Connect a GitHub repository and add a fine-grained token with Contents: Read and write to save changes.');
    }
    await saveCatalog(config, token.trim(), nextItems);
    setItems(nextItems);
    setDemoMode(false);
  }

  async function handleSaveResource(formData) {
    setSaving(true);
    try {
      if (!connected) throw new Error('Connect your GitHub repository in Settings before saving resources.');
      // openAdd() uses a temporary { __new: true } marker. Only a real saved
      // item is an edit; new resources must be prepended to the catalog.
      const isEditing = Boolean(editing && !editing.__new);
      const id = isEditing ? editing.id : `resource-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      let attachment = isEditing ? editing.attachment || null : null;
      if (formData.file) attachment = await uploadAsset(config, token.trim(), formData.file, id);
      const nextItem = {
        id,
        type: formData.type,
        title: formData.title.trim(),
        category: formData.category.trim() || 'Uncategorised',
        description: formData.description.trim(),
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        content: formData.content,
        sourceUrl: formData.sourceUrl.trim(),
        attachment,
        updatedAt: new Date().toISOString()
      };
      const nextItems = isEditing ? items.map(item => item.id === id ? nextItem : item) : [nextItem, ...items];
      await persistItems(nextItems);
      setResourceOpen(false);
      setEditing(null);
      setToast(isEditing ? 'Resource updated in GitHub.' : 'Resource saved to GitHub.');
    } catch (error) {
      setToast(error.message || 'Could not save resource.');
    } finally { setSaving(false); }
  }

  async function deleteItem(item) {
    if (!window.confirm(`Delete “${item.title}” from your vault catalog? The uploaded attachment, if any, will remain in GitHub.`)) return;
    try {
      await persistItems(items.filter(entry => entry.id !== item.id));
      setToast('Resource removed from the catalog.');
    } catch (error) { setToast(error.message); }
  }

  async function copyText(value, message = 'Copied to clipboard.') {
    try {
      await navigator.clipboard.writeText(value || '');
      setToast(message);
    } catch {
      setToast('Clipboard access was blocked by your browser. Select the text and copy it manually.');
    }
  }

  async function downloadItem(item) {
    try {
      let blob;
      let filename;
      if (item.attachment?.path) {
        blob = await downloadAsset(config, token.trim(), item.attachment.path);
        filename = item.attachment.name;
      } else {
        blob = new Blob([item.content || ''], { type: 'text/markdown;charset=utf-8' });
        filename = `${(item.title || 'resource').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
      }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) { setToast(error.message || 'Download failed.'); }
  }

  function makeClonePrompt() {
    const style = styleItems.find(item => item.id === cloneStyle);
    if (!style) {
      setToast('Add a style to your Style Library or choose one first.');
      return;
    }
    const result = `You are an expert motion designer and creative developer. Recreate the visual language of the selected reference style for a new piece of content.\n\nREFERENCE STYLE: ${style.title}\nSTYLE DESCRIPTION: ${style.description || 'Use the style instructions below.'}\nSTYLE INSTRUCTIONS:\n${style.content || 'Use the reference style consistently.'}\n\nNEW TOPIC: ${cloneTopic.trim() || '[Insert topic]'}\n${cloneScript.trim() ? `SCRIPT / STORY:\n${cloneScript.trim()}\n` : ''}VOICEOVER: ${voiceover}${voiceTiming.trim() ? `\nVOICEOVER TIMING: ${voiceTiming.trim()}` : ''}\n${cloneNotes.trim() ? `ADDITIONAL DIRECTION:\n${cloneNotes.trim()}\n` : ''}\n\nWORKFLOW:\n1. First explain the visual system, animation approach, scene structure and any technical assumptions.\n2. Create a concise storyboard with one beat per key idea.\n3. Show a representative test frame or visual prototype before producing the complete piece.\n4. Wait for approval before building the full version.\n5. Keep typography, colour, lighting, materials, motion and transitions consistent with the reference. Adapt the composition to the new topic rather than copying unrelated subject matter.\n6. Make the result production-ready, readable and technically coherent.\n\nDo not reproduce a source creator's logo, watermark or identifying brand assets unless I have permission. Preserve the overall design principles and visual treatment, not protected branding.`;
    setGeneratedPrompt(result);
  }

  async function saveCloneAsPrompt() {
    const title = `${cloneTopic.trim() || 'Untitled'} — ${styleItems.find(item => item.id === cloneStyle)?.title || 'Style clone'}`;
    const item = {
      id: `clone-${Date.now()}`, type: 'prompts', title, category: 'Cloned styles',
      description: 'Generated from Clone Studio.', tags: ['clone studio', 'style prompt'],
      content: generatedPrompt, sourceUrl: '', attachment: null, updatedAt: new Date().toISOString()
    };
    try {
      await persistItems([item, ...items]);
      setToast('Clone prompt saved to your Prompt Library.');
    } catch (error) { setToast(error.message); }
  }

  function openAdd(type = 'prompts') {
    setEditing({ __new: true, type });
    setResourceOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setResourceOpen(true);
  }

  const pageTitle = active === 'dashboard' ? 'Your creative workspace' : active === 'clone' ? 'Clone studio' : (navItems.find(entry => entry.id === active)?.label || 'Library');

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><Icon name="layers" size={21}/></div>
          <div className="brand-text">AI<span>VAULT</span><small>PERSONAL RESOURCE LIBRARY</small></div>
          <button className="icon-button sidebar-close" onClick={() => setMobileNav(false)} aria-label="Close menu"><Icon name="close"/></button>
        </div>
        <div className="workspace-pill"><span className="workspace-avatar">H</span><span><b>Personal workspace</b><small>{connected ? 'GitHub connected' : 'Local preview'}</small></span><span className={`status-dot ${connected ? 'online' : ''}`}></span></div>
        <nav className="side-nav">
          {['WORKSPACE', 'LIBRARY', 'CREATE', 'MANAGE'].map(group => (
            <div className="nav-group" key={group}>
              <div className="nav-label">{group}</div>
              {navItems.filter(item => item.group === group).map(item => (
                <button key={item.id} className={`nav-link ${active === item.id ? 'active' : ''}`} onClick={() => { setActive(item.id); setFilter('All'); setMobileNav(false); }}>
                  <Icon name={item.icon}/><span>{item.label}</span>{item.id === 'clone' && <span className="nav-new">NEW</span>}
                  {item.id === 'prompts' && counts.prompts > 0 && <small>{counts.prompts}</small>}
                  {item.id === 'skills' && counts.skills > 0 && <small>{counts.skills}</small>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="storage-card">
            <div className="storage-icon"><Icon name="github" size={17}/></div>
            <div className="storage-copy"><b>{connected ? 'GitHub connected' : 'Connect your vault'}</b><small>{connected ? repoInfo?.fullName || `${config.owner}/${config.repo}` : 'Sync your library to a repo'}</small></div>
            <button className="mini-arrow" onClick={() => setSettingsOpen(true)} aria-label="GitHub settings"><Icon name="arrow" size={15}/></button>
          </div>
          <button className="nav-link settings-link" onClick={() => setSettingsOpen(true)}><Icon name="settings"/><span>Settings</span></button>
          <div className="sidebar-footnote">Built for your ideas. Kept in your GitHub.</div>
        </div>
      </aside>

      {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Icon name="menu"/></button>
            <div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={13}/><b>{activeMeta.label}</b></div>
          </div>
          <div className="topbar-actions">
            <label className="global-search"><Icon name="search" size={17}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search your vault..."/><kbd>⌘ K</kbd></label>
            <button className="top-icon" onClick={() => setSettingsOpen(true)} title="GitHub settings"><Icon name="github" size={18}/></button>
            <button className="avatar-button" title="Personal workspace">H</button>
          </div>
        </header>

        <div className="page-content">
          {active === 'dashboard' && <Dashboard
            items={items} counts={counts} recent={recent} connected={connected} demoMode={demoMode}
            onAdd={openAdd} onNavigate={setActive} onSettings={() => setSettingsOpen(true)} onEdit={openEdit}
            onCopy={copyText} onDownload={downloadItem} onDelete={deleteItem}
          />}
          {['prompts', 'skills', 'styles', 'projects', 'files'].includes(active) && <LibraryPage
            active={active} title={pageTitle} items={filteredItems} categories={categories} filter={filter}
            onFilter={setFilter} onAdd={() => openAdd(active === 'files' ? 'files' : active)} onEdit={openEdit}
            onCopy={copyText} onDownload={downloadItem} onDelete={deleteItem} connected={connected} search={search}
          />}
          {active === 'clone' && <CloneStudio
            styles={styleItems} cloneStyle={cloneStyle} setCloneStyle={setCloneStyle} cloneTopic={cloneTopic} setCloneTopic={setCloneTopic}
            cloneScript={cloneScript} setCloneScript={setCloneScript} voiceover={voiceover} setVoiceover={setVoiceover}
            voiceTiming={voiceTiming} setVoiceTiming={setVoiceTiming} cloneNotes={cloneNotes} setCloneNotes={setCloneNotes}
            generatedPrompt={generatedPrompt} onGenerate={makeClonePrompt} onCopy={() => copyText(generatedPrompt, 'Clone prompt copied.')} onSave={saveCloneAsPrompt}
            onAddStyle={() => openAdd('styles')} connected={connected}
          />}
        </div>
        <footer className="main-footer"><span>AI Vault <span className="footer-dot">·</span> Personal workspace</span><span>{connected ? `Synced with ${repoInfo?.fullName || `${config.owner}/${config.repo}`}` : 'Preview mode — connect GitHub to save your library'}</span></footer>
      </main>

      {settingsOpen && <SettingsModal
        config={config} updateConfig={updateConfig} token={token} setToken={setToken} connected={connected} repoInfo={repoInfo}
        loading={loading} onConnect={connectGitHub} onDisconnect={disconnectGitHub} onClose={() => setSettingsOpen(false)}
      />}
      {resourceOpen && <ResourceModal
        initial={editing} saving={saving} onClose={() => { setResourceOpen(false); setEditing(null); }} onSave={handleSaveResource}
      />}
      {toast && <div className="toast"><span className="toast-dot"></span>{toast}</div>}
    </div>
  );
}

function Dashboard({ items, counts, recent, connected, demoMode, onAdd, onNavigate, onSettings, onEdit, onCopy, onDownload, onDelete }) {
  const sections = [
    { id: 'prompts', name: 'Prompt library', description: 'Your best prompts, ready to reuse.', count: counts.prompts, icon: 'sparkles', tint: 'violet' },
    { id: 'skills', name: 'Skill library', description: 'Reusable agent skills and workflows.', count: counts.skills, icon: 'brain', tint: 'blue' },
    { id: 'styles', name: 'Style library', description: 'Visual systems, looks and references.', count: counts.styles, icon: 'palette', tint: 'orange' },
    { id: 'projects', name: 'Projects', description: 'Code, experiments and working notes.', count: counts.projects, icon: 'layers', tint: 'green' }
  ];
  return <>
    <section className="welcome-row">
      <div><div className="eyebrow"><span className="eyebrow-line"></span> YOUR PERSONAL CORNER OF THE INTERNET</div><h1>Your creative<br/><em>workspace.</em></h1><p>Everything worth keeping, all in one place. Prompts, skills, styles and ideas — organised your way.</p></div>
      <div className="welcome-orbit"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="orbit-core"><Icon name="layers" size={34}/></div><span className="orbit-chip chip-one"><Icon name="sparkles" size={15}/></span><span className="orbit-chip chip-two"><Icon name="brain" size={15}/></span><span className="orbit-chip chip-three"><Icon name="palette" size={15}/></span></div>
    </section>

    {!connected && <section className="connect-banner"><div className="connect-banner-icon"><Icon name="github" size={22}/></div><div className="connect-banner-copy"><b>Make this vault yours</b><span>Connect a GitHub repository to save your real resources and keep everything versioned.</span></div><button className="button button-light" onClick={onSettings}>Connect GitHub <Icon name="arrow" size={15}/></button></section>}
    {connected && <section className="connected-banner"><span className="connected-check"><Icon name="check" size={15}/></span><span><b>Vault connected</b> — your library is stored in GitHub and ready to grow.</span></section>}

    <section className="stats-grid">
      <StatCard label="Saved prompts" value={counts.prompts} detail="Reusable instructions" icon="sparkles" tint="violet"/>
      <StatCard label="Skills" value={counts.skills} detail="Agent workflows" icon="brain" tint="blue"/>
      <StatCard label="Visual styles" value={counts.styles} detail="Creative directions" icon="palette" tint="orange"/>
      <StatCard label="Projects" value={counts.projects} detail="Things in progress" icon="layers" tint="green"/>
    </section>

    <section className="section-block">
      <div className="section-heading"><div><div className="eyebrow">YOUR COLLECTIONS</div><h2>Everything, organised.</h2></div><button className="text-button" onClick={() => onNavigate('files')}>View all resources <Icon name="arrow" size={15}/></button></div>
      <div className="collection-grid">{sections.map(section => <button className="collection-card" key={section.id} onClick={() => onNavigate(section.id)}><div className={`collection-icon ${section.tint}`}><Icon name={section.icon} size={21}/></div><div className="collection-count">{String(section.count).padStart(2, '0')} <span>ITEMS</span></div><h3>{section.name}</h3><p>{section.description}</p><span className="collection-arrow"><Icon name="arrow" size={17}/></span></button>)}</div>
    </section>

    <section className="section-block recent-block">
      <div className="section-heading"><div><div className="eyebrow">FRESHLY SAVED</div><h2>Recently in your vault.</h2></div><button className="text-button" onClick={() => onNavigate('files')}>Browse library <Icon name="arrow" size={15}/></button></div>
      {recent.length ? <div className="recent-list">{recent.map(item => <ResourceRow key={item.id} item={item} onEdit={onEdit} onCopy={onCopy} onDownload={onDownload} onDelete={onDelete}/>)}</div> : <EmptyState title="Your library is ready" copy="Add your first prompt, skill or style to get started." onAdd={() => onAdd('prompts')}/ >}
    </section>
    <section className="quick-add-row"><div className="quick-add-copy"><div className="eyebrow">CAPTURE IT BEFORE YOU LOSE IT</div><h2>Found something useful?</h2><p>Drop it into your vault. You can tidy it up later.</p></div><div className="quick-add-actions"><button className="button button-primary" onClick={() => onAdd('prompts')}><Icon name="plus" size={16}/> Add a resource</button><button className="button button-ghost" onClick={() => onNavigate('clone')}><Icon name="wand" size={16}/> Clone a style</button></div></section>
    {demoMode && <div className="demo-note"><span className="demo-indicator"></span> You are viewing sample content. Connect GitHub to replace it with your own library.</div>}
  </>;
}

function StatCard({ label, value, detail, icon, tint }) {
  return <div className="stat-card"><div className={`stat-icon ${tint}`}><Icon name={icon} size={19}/></div><div className="stat-content"><span>{label}</span><b>{value}</b><small>{detail}</small></div><div className="stat-spark"><span></span><span></span><span></span><span></span><span></span><span></span></div></div>;
}

function LibraryPage({ active, title, items, categories, filter, onFilter, onAdd, onEdit, onCopy, onDownload, onDelete, connected, search }) {
  const meta = typeMeta[active] || typeMeta.files;
  const [view, setView] = useState('grid');
  const desc = {
    prompts: 'Keep your strongest prompts close. Search, copy, refine and reuse.',
    skills: 'A home for agent skills, SKILL.md files, workflows and downloadable packages.',
    styles: 'Save the visual language behind animations, explainers, interfaces and more.',
    projects: 'Collect repositories, project briefs, notes and experiments.',
    files: 'Every attachment and resource in one searchable view.'
  }[active];
  return <section className="library-page">
    <div className="page-intro"><div><div className="eyebrow"><span className="eyebrow-line"></span> PERSONAL LIBRARY</div><h1>{title}<span className="title-count">{items.length.toString().padStart(2, '0')}</span></h1><p>{desc}</p></div><button className="button button-primary" onClick={onAdd}><Icon name="plus" size={16}/> Add {meta.singular.toLowerCase()}</button></div>
    <div className="library-toolbar"><div className="filter-pills">{categories.map(category => <button key={category} className={`filter-pill ${filter === category ? 'selected' : ''}`} onClick={() => onFilter(category)}>{category}</button>)}</div><div className="view-toggle"><button className={view === 'grid' ? 'selected' : ''} onClick={() => setView('grid')} title="Grid view"><Icon name="grid" size={16}/></button><button className={view === 'list' ? 'selected' : ''} onClick={() => setView('list')} title="List view"><Icon name="menu" size={16}/></button></div></div>
    {items.length ? view === 'grid' ? <div className={`resource-grid ${active === 'styles' ? 'style-grid' : ''}`}>{items.map(item => <ResourceCard key={item.id} item={item} onEdit={onEdit} onCopy={onCopy} onDownload={onDownload} onDelete={onDelete}/>)}</div> : <div className="recent-list">{items.map(item => <ResourceRow key={item.id} item={item} onEdit={onEdit} onCopy={onCopy} onDownload={onDownload} onDelete={onDelete}/>)}</div>
      : <EmptyState title={search ? 'No matching resources' : 'Nothing here yet'} copy={search ? 'Try another search term or clear your filters.' : `Add your first ${meta.singular.toLowerCase()} and it will appear here.`} onAdd={onAdd} />}
    {!connected && <p className="inline-help">Preview mode: sample items are for exploring the interface. Connect your GitHub repository before saving your own resources.</p>}
  </section>;
}

function ResourceCard({ item, onEdit, onCopy, onDownload, onDelete }) {
  const meta = typeMeta[item.type] || typeMeta.files;
  return <article className={`resource-card resource-${item.type}`}>
    {item.type === 'styles' ? <div className={`style-cover cover-${(item.tags?.[0] || 'style').toLowerCase().replace(/[^a-z]/g, '').slice(0, 8)}`}><div className="cover-orb orb-a"></div><div className="cover-orb orb-b"></div><span className="cover-index">VISUAL SYSTEM / {String(item.id).slice(-2).toUpperCase()}</span><div className="cover-title">{item.title.split(' ').slice(0, 2).join('\n')}</div><div className="cover-lines"><i></i><i></i><i></i></div></div> : <div className="resource-card-top"><div className={`resource-type-icon ${meta.tint}`}><Icon name={meta.icon} size={19}/></div><span className="resource-category">{item.category || meta.label}</span><button className="card-more" onClick={() => onEdit(item)} aria-label="Edit resource"><Icon name="more" size={18}/></button></div>}
    <div className="resource-card-body"><div className="resource-meta-line"><span className="resource-type-label">{meta.singular}</span><span className="meta-sep">·</span><span>{formatDate(item.updatedAt)}</span></div><h3>{item.title}</h3><p>{item.description || 'No description added yet.'}</p><div className="tag-row">{(item.tags || []).slice(0, 3).map(tag => <span className="tag" key={tag}>{tag}</span>)}</div></div>
    <div className="resource-card-footer"><div className="resource-file-info">{item.attachment ? <><Icon name="paperclip" size={14}/><span>{item.attachment.name}</span></> : <><Icon name="file" size={14}/><span>{item.content ? 'Text content' : 'No attachment'}</span></>}</div><div className="resource-actions">{item.content && <button onClick={() => onCopy(item.content, 'Content copied.')} title="Copy content"><Icon name="copy" size={15}/></button>}<button onClick={() => onDownload(item)} title="Download"><Icon name="download" size={15}/></button><button onClick={() => onDelete(item)} title="Delete"><Icon name="trash" size={15}/></button>{item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer" title="Open source"><Icon name="external" size={15}/></a>}</div></div>
  </article>;
}

function ResourceRow({ item, onEdit, onCopy, onDownload, onDelete }) {
  const meta = typeMeta[item.type] || typeMeta.files;
  return <div className="resource-row"><div className={`row-type-icon ${meta.tint}`}><Icon name={meta.icon} size={18}/></div><div className="row-main"><b>{item.title}</b><span>{item.description || item.category || meta.label}</span></div><span className="row-category">{item.category || meta.label}</span><span className="row-date">{formatDate(item.updatedAt)}</span><div className="row-actions">{item.content && <button onClick={() => onCopy(item.content, 'Content copied.')} title="Copy"><Icon name="copy" size={15}/></button>}<button onClick={() => onDownload(item)} title="Download"><Icon name="download" size={15}/></button><button onClick={() => onEdit(item)} title="Edit"><Icon name="edit" size={15}/></button><button onClick={() => onDelete(item)} title="Delete"><Icon name="trash" size={15}/></button>{item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer" title="Open source"><Icon name="external" size={15}/></a>}</div></div>;
}

function EmptyState({ title, copy, onAdd }) {
  return <div className="empty-state"><div className="empty-art"><div className="empty-ring ring-a"></div><div className="empty-ring ring-b"></div><div className="empty-icon"><Icon name="folder" size={27}/></div></div><h3>{title}</h3><p>{copy}</p>{onAdd && <button className="button button-primary" onClick={onAdd}><Icon name="plus" size={16}/> Add your first resource</button>}</div>;
}

function CloneStudio({ styles, cloneStyle, setCloneStyle, cloneTopic, setCloneTopic, cloneScript, setCloneScript, voiceover, setVoiceover, voiceTiming, setVoiceTiming, cloneNotes, setCloneNotes, generatedPrompt, onGenerate, onCopy, onSave, onAddStyle, connected }) {
  return <section className="clone-page">
    <div className="page-intro clone-intro"><div><div className="eyebrow"><span className="eyebrow-line"></span> CREATIVE WORKFLOW</div><h1>Clone a <em>style.</em></h1><p>Choose a visual system from your library, give it a new topic and generate a detailed prompt for your creative assistant.</p></div><div className="clone-badge"><Icon name="wand" size={17}/> STYLE PROMPT BUILDER</div></div>
    <div className="clone-layout">
      <div className="clone-form-panel">
        <div className="panel-step"><span>01</span><div><b>Choose a starting style</b><small>Pick the closest look from your Style Library.</small></div></div>
        {styles.length ? <div className="clone-style-options">{styles.map(style => <button key={style.id} className={`clone-style-option ${cloneStyle === style.id ? 'selected' : ''}`} onClick={() => setCloneStyle(style.id)}><span className="style-option-dot"><Icon name="palette" size={15}/></span><span><b>{style.title}</b><small>{style.category || 'Visual style'}</small></span>{cloneStyle === style.id && <span className="option-check"><Icon name="check" size={13}/></span>}</button>)}</div> : <div className="add-style-box"><Icon name="palette" size={22}/><b>Your Style Library is empty</b><span>Add a style and its full visual instructions to use Clone Studio.</span><button className="button button-secondary" onClick={onAddStyle}><Icon name="plus" size={15}/> Add a style</button></div>}
        <div className="form-divider"></div>
        <div className="panel-step"><span>02</span><div><b>Make it yours</b><small>Tell the style what to create.</small></div></div>
        <label className="field-label">Topic or idea <span>OPTIONAL</span><input value={cloneTopic} onChange={event => setCloneTopic(event.target.value)} placeholder="e.g. How the human heart works"/></label>
        <label className="field-label">Script or key points <span>OPTIONAL</span><textarea rows="4" value={cloneScript} onChange={event => setCloneScript(event.target.value)} placeholder="Paste your voiceover, outline or story beats..."/></label>
        <div className="field-label">Voiceover</div><div className="segmented-options">{['No voiceover', 'With voiceover'].map(option => <button key={option} className={voiceover === option ? 'selected' : ''} onClick={() => setVoiceover(option)}>{option}</button>)}</div>
        {voiceover === 'With voiceover' && <label className="field-label">Voiceover timing <input value={voiceTiming} onChange={event => setVoiceTiming(event.target.value)} placeholder="e.g. 00:00–00:35, 8 scenes"/></label>}
        <label className="field-label">Additional direction <span>OPTIONAL</span><textarea rows="3" value={cloneNotes} onChange={event => setCloneNotes(event.target.value)} placeholder="Aspect ratio, pacing, platform, audience, technical preferences..."/></label>
        <button className="button button-primary generate-button" onClick={onGenerate} disabled={!styles.length || !cloneStyle}><Icon name="wand" size={16}/> Generate clone prompt <Icon name="arrow" size={16}/></button>
      </div>
      <div className="clone-output-panel">
        <div className="output-heading"><div><div className="eyebrow">YOUR GENERATED PROMPT</div><h2>Ready to create.</h2></div><span className="output-live"><i></i> LIVE PREVIEW</span></div>
        {generatedPrompt ? <><div className="generated-content"><pre>{generatedPrompt}</pre></div><div className="generated-actions"><button className="button button-primary" onClick={onCopy}><Icon name="copy" size={16}/> Copy prompt</button><button className="button button-secondary" onClick={onSave} disabled={!connected} title={!connected ? 'Connect GitHub to save this prompt' : 'Save to prompt library'}><Icon name="plus" size={16}/> Save to library</button></div>{!connected && <div className="output-hint">Connect GitHub to save generated prompts. You can still copy them now.</div>}</>
        : <div className="output-placeholder"><div className="prompt-art"><div className="prompt-art-window"><div className="prompt-art-top"><i></i><i></i><i></i></div><div className="prompt-art-lines"><i></i><i></i><i></i><i></i></div><div className="prompt-art-star"><Icon name="sparkles" size={26}/></div></div></div><h3>Your prompt will appear here.</h3><p>Select a style, add your topic and generate a reusable creative brief for Claude, ChatGPT or another assistant.</p><div className="output-tip"><Icon name="info" size={15}/> Tip: add a detailed style description to each saved style for better results.</div></div>}
        <div className="output-footer"><span><Icon name="shield-check" size={14}/> Your prompts stay in your workspace</span><span>01 / 01</span></div>
      </div>
    </div>
    <div className="clone-note"><Icon name="lightbulb" size={18}/><span><b>How this works:</b> Clone Studio combines the saved style instructions with your topic and creative requirements. It generates a prompt — it does not automatically recreate or render the animation.</span></div>
  </section>;
}

function SettingsModal({ config, updateConfig, token, setToken, connected, repoInfo, loading, onConnect, onDisconnect, onClose }) {
  const [showToken, setShowToken] = useState(false);
  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="modal settings-modal"><div className="modal-header"><div><div className="eyebrow">STORAGE CONNECTION</div><h2>GitHub settings</h2><p>Connect the repository where your resources will live.</p></div><button className="icon-button" onClick={onClose}><Icon name="close"/></button></div>
    {connected && <div className="connection-success"><span><Icon name="check" size={16}/></span><div><b>Connected to {repoInfo?.fullName || `${config.owner}/${config.repo}`}</b><small>{repoInfo?.private ? 'Private repository' : 'Public repository'} · Branch: {config.branch}</small></div></div>}
    <div className="settings-info"><Icon name="info" size={17}/><span>This app has no website login. The GitHub token below authorises the app to read and write files in your selected repository. It is kept in this browser tab's session storage, not in the site source code.</span></div>
    <div className="modal-form"><label className="field-label">GitHub username / organisation<input value={config.owner} onChange={event => updateConfig('owner', event.target.value)} placeholder="e.g. owais123" autoComplete="off"/></label><label className="field-label">Repository name<input value={config.repo} onChange={event => updateConfig('repo', event.target.value)} placeholder="e.g. my-ai-vault-data" autoComplete="off"/></label><label className="field-label">Branch<input value={config.branch} onChange={event => updateConfig('branch', event.target.value)} placeholder="Blank = use default branch" autoComplete="off"/></label><label className="field-label">Fine-grained personal access token <span>NEEDED TO SAVE</span><div className="token-field"><input type={showToken ? 'text' : 'password'} value={token} onChange={event => setToken(event.target.value)} placeholder="github_pat_..." autoComplete="off"/><button type="button" onClick={() => setShowToken(!showToken)}>{showToken ? 'Hide' : 'Show'}</button></div></label><div className="token-help">Create a fine-grained token for this repository only, with <b>Contents: Read and write</b>. Do not grant administration or workflow permissions. <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">Create token <Icon name="external" size={12}/></a></div></div>
    <div className="modal-actions"><button className="button button-ghost" onClick={onClose}>Cancel</button>{connected && <button className="button button-danger-ghost" onClick={onDisconnect}>Disconnect</button>}<button className="button button-primary" onClick={onConnect} disabled={loading}>{loading ? <><span className="spinner"></span> Connecting...</> : <><Icon name="github" size={16}/> {connected ? 'Reconnect' : 'Connect repository'}</>}</button></div>
    <div className="settings-footnote">For private resource storage, use a private content repository. The GitHub Pages website itself can still be publicly reachable; without your token, visitors cannot read the private repository through this app. Never share your token.</div>
  </section></div>;
}

function ResourceModal({ initial, saving, onClose, onSave }) {
  const isNew = Boolean(initial?.__new);
  const [type, setType] = useState(isNew ? (initial.type || 'prompts') : initial.type);
  const [title, setTitle] = useState(isNew ? '' : initial.title || '');
  const [category, setCategory] = useState(isNew ? '' : initial.category || '');
  const [description, setDescription] = useState(isNew ? '' : initial.description || '');
  const [tags, setTags] = useState(isNew ? '' : (initial.tags || []).join(', '));
  const [content, setContent] = useState(isNew ? '' : initial.content || '');
  const [sourceUrl, setSourceUrl] = useState(isNew ? '' : initial.sourceUrl || '');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    if (!title.trim()) { setError('Give this resource a title.'); return; }
    if (!content.trim() && !file && !initial?.attachment && !sourceUrl.trim()) { setError('Add some content, attach a file or enter a source URL.'); return; }
    setError('');
    onSave({ type, title, category, description, tags, content, sourceUrl, file });
  }

  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="modal resource-modal"><div className="modal-header"><div><div className="eyebrow">{isNew ? 'ADD TO YOUR VAULT' : 'EDIT RESOURCE'}</div><h2>{isNew ? 'Save a resource.' : 'Update resource.'}</h2><p>Keep the useful details and files together.</p></div><button className="icon-button" onClick={onClose}><Icon name="close"/></button></div>
    <form onSubmit={submit}><div className="modal-form"><div className="field-grid"><label className="field-label">Resource type<select value={type} onChange={event => setType(event.target.value)}><option value="prompts">Prompt</option><option value="skills">Skill</option><option value="styles">Style</option><option value="projects">Project</option><option value="files">File / document</option></select></label><label className="field-label">Category<input value={category} onChange={event => setCategory(event.target.value)} placeholder="e.g. 3D, Research, Coding"/></label></div><label className="field-label">Title<input value={title} onChange={event => setTitle(event.target.value)} placeholder="Give it a recognisable name"/></label><label className="field-label">Short description<input value={description} onChange={event => setDescription(event.target.value)} placeholder="What is it useful for?"/></label><label className="field-label">Tags <span>COMMA SEPARATED</span><input value={tags} onChange={event => setTags(event.target.value)} placeholder="e.g. claude, automation, 3D"/></label><label className="field-label">Content / instructions<textarea rows="7" value={content} onChange={event => setContent(event.target.value)} placeholder="Paste your prompt, SKILL.md content, style instructions or notes..."/></label><label className="field-label">Source URL <span>OPTIONAL</span><input type="url" value={sourceUrl} onChange={event => setSourceUrl(event.target.value)} placeholder="https://..."/></label><label className="field-label">Attachment <span>OPTIONAL · MAX 20 MB</span><div className="upload-box"><input type="file" onChange={event => setFile(event.target.files?.[0] || null)}/><Icon name="download" size={19}/><span>{file ? file.name : initial?.attachment ? `Current: ${initial.attachment.name}` : 'Choose a file to upload'}</span><small>ZIP, MD, PDF, images and other files</small></div></label>{error && <div className="form-error">{error}</div>}</div><div className="modal-actions"><button type="button" className="button button-ghost" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? <><span className="spinner"></span> Saving...</> : <><Icon name="check" size={16}/> Save to GitHub</>}</button></div></form>
    </section></div>;
}

export default App;
