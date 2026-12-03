const API = 'https://api.github.com';
const CATALOG_FILE = 'vault/catalog.json';
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

export class GitHubError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'GitHubError';
    this.status = status;
  }
}

function headers(token, accept = 'application/vnd.github+json') {
  const result = {
    Accept: accept,
    'X-GitHub-Api-Version': '2022-11-28'
  };
  if (token) result.Authorization = `Bearer ${token}`;
  return result;
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    let detail = '';
    try {
      const body = await response.json();
      detail = body.message || '';
    } catch { /* response may not be JSON */ }
    const help = response.status === 401 ? 'Token is missing or invalid.'
      : response.status === 403 ? 'GitHub denied the request. Check token permissions or API rate limits.'
      : response.status === 404 ? 'Repository or file was not found. Check the owner, repository and branch.'
      : detail;
    throw new GitHubError(help || `GitHub request failed (${response.status}).`, response.status);
  }
  if (response.status === 204) return null;
  return response;
}

function decodeBase64Utf8(value = '') {
  const normalized = value.replace(/\s/g, '');
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function encodeTextBase64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function fileToBase64(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function repoPath(config, path) {
  return `${API}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
}

function validateConfig(config) {
  if (!config?.owner?.trim() || !config?.repo?.trim()) {
    throw new Error('Enter the GitHub owner and repository in Settings.');
  }
}

export async function testConnection(config, token) {
  validateConfig(config);
  const response = await apiRequest(`${API}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}`, {
    headers: headers(token)
  });
  const repo = await response.json();
  return { fullName: repo.full_name, defaultBranch: repo.default_branch, private: repo.private };
}

async function getFile(config, token, path) {
  const url = `${repoPath(config, path)}?ref=${encodeURIComponent(config.branch)}`;
  const response = await fetch(url, { headers: headers(token) });
  if (response.status === 404) return null;
  if (!response.ok) {
    let body = {};
    try { body = await response.json(); } catch { /* noop */ }
    throw new GitHubError(body.message || `Could not read ${path} (${response.status}).`, response.status);
  }
  const data = await response.json();
  if (Array.isArray(data) || data.type !== 'file') return null;
  return { sha: data.sha, content: data.content ? decodeBase64Utf8(data.content) : '' , size: data.size };
}

async function writeFile(config, token, path, base64Content, message) {
  if (!token) throw new Error('To save changes, add a fine-grained GitHub token in Settings.');
  const current = await getFile(config, token, path);
  const body = {
    message,
    content: base64Content,
    branch: config.branch,
    ...(current?.sha ? { sha: current.sha } : {})
  };
  const response = await apiRequest(repoPath(config, path), {
    method: 'PUT',
    headers: { ...headers(token), 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return response.json();
}

export async function loadCatalog(config, token) {
  validateConfig(config);
  try {
    const file = await getFile(config, token, CATALOG_FILE);
    if (!file) return { items: [], exists: false };
    const parsed = JSON.parse(file.content);
    return { items: Array.isArray(parsed.items) ? parsed.items : [], exists: true };
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('vault/catalog.json is not valid JSON. Fix the file in GitHub or rename it.');
    throw error;
  }
}

export async function saveCatalog(config, token, items) {
  const payload = JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), items }, null, 2);
  if (new TextEncoder().encode(payload).byteLength > 900_000) {
    throw new Error('Your catalog is getting close to GitHub Contents API limits. Keep text entries shorter or split the library into smaller collections.');
  }
  await writeFile(config, token, CATALOG_FILE, encodeTextBase64(payload), 'Update AI Vault catalog');
}

export async function uploadAsset(config, token, file, itemId) {
  if (!file) return null;
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('This first version supports files up to 20 MB. Store larger files in Git LFS or another storage service and add their URL instead.');
  }
  const safeName = file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(-90) || 'attachment';
  const path = `vault/assets/${itemId}-${safeName}`;
  await writeFile(config, token, path, await fileToBase64(file), `Add resource attachment: ${safeName}`);
  return { path, name: file.name, size: file.size, mimeType: file.type || 'application/octet-stream' };
}

export async function downloadAsset(config, token, path) {
  const response = await apiRequest(`${repoPath(config, path)}?ref=${encodeURIComponent(config.branch)}`, {
    headers: headers(token, 'application/vnd.github.raw+json')
  });
  return response.blob();
}

export function getCatalogPath() {
  return CATALOG_FILE;
}
