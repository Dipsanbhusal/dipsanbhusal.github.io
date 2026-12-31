import { parseMarkdownPost, ALLOWED_IMAGE_EXTENSIONS } from "./postFormat";

const API_BASE = "https://api.github.com";

export const DEFAULT_GITHUB_CONFIG = {
  owner: "Dipsanbhusal",
  repo: "dipsanbhusal.github.io",
  branch: "source",
};

const CONFIG_STORAGE_KEY = "admin_github_config";
const TOKEN_STORAGE_KEY = "admin_github_token";
const REMEMBER_STORAGE_KEY = "admin_github_remember";

export function loadGitHubSettings() {
  if (typeof window === "undefined") {
    return { ...DEFAULT_GITHUB_CONFIG, token: "", remember: false };
  }

  let savedConfig = {};
  try {
    savedConfig = JSON.parse(localStorage.getItem(CONFIG_STORAGE_KEY) || "{}");
  } catch {
    savedConfig = {};
  }

  const remember = localStorage.getItem(REMEMBER_STORAGE_KEY) === "true";
  const token =
    localStorage.getItem(TOKEN_STORAGE_KEY) ||
    sessionStorage.getItem(TOKEN_STORAGE_KEY) ||
    "";

  return {
    owner: savedConfig.owner || DEFAULT_GITHUB_CONFIG.owner,
    repo: savedConfig.repo || DEFAULT_GITHUB_CONFIG.repo,
    branch: savedConfig.branch || DEFAULT_GITHUB_CONFIG.branch,
    token,
    remember: remember || Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)),
  };
}

export function saveGitHubSettings({ owner, repo, branch, token, remember }) {
  if (typeof window === "undefined") return;

  localStorage.setItem(
    CONFIG_STORAGE_KEY,
    JSON.stringify({
      owner: String(owner || DEFAULT_GITHUB_CONFIG.owner).trim(),
      repo: String(repo || DEFAULT_GITHUB_CONFIG.repo).trim(),
      branch: String(branch || DEFAULT_GITHUB_CONFIG.branch).trim(),
    })
  );

  localStorage.setItem(REMEMBER_STORAGE_KEY, remember ? "true" : "false");

  const cleanToken = String(token || "").trim();
  if (cleanToken) {
    if (remember) {
      localStorage.setItem(TOKEN_STORAGE_KEY, cleanToken);
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } else {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, cleanToken);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }
}

export function clearGitHubToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(REMEMBER_STORAGE_KEY);
}

export function uint8ToBase64(bytes) {
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, chunk);
  }
  return btoa(binary);
}

export function utf8ToBase64(str) {
  const encoder = new TextEncoder();
  return uint8ToBase64(encoder.encode(str));
}

export async function fileToBase64(file) {
  const buffer = await file.arrayBuffer();
  return uint8ToBase64(new Uint8Array(buffer));
}

export function encodeRepoPath(path) {
  return String(path || "")
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function formatGitHubError(status, payload) {
  const rawMessage = payload?.message || "";
  if (status === 401) {
    return "Invalid or expired GitHub token. Please check your Personal Access Token.";
  }
  if (status === 403) {
    if (rawMessage.toLowerCase().includes("rate limit")) {
      return "GitHub API rate limit exceeded. Please wait a bit and try again.";
    }
    return `Permission denied (403): ${rawMessage || "Make sure your token has Contents read/write permission for this repository."}`;
  }
  if (status === 404) {
    return `Not found (404): ${rawMessage || "Check repository owner, name, branch, and that your token grants access to this repository."}`;
  }
  if (status === 409 || status === 422) {
    return `Conflict or validation error (${status}): ${rawMessage || "Refresh the post list and try again."}`;
  }
  return rawMessage ? `GitHub API error (${status}): ${rawMessage}` : `GitHub API error (${status})`;
}

async function ghRequest(endpoint, { token, method = "GET", body, accept = "application/vnd.github+json", raw = false } = {}) {
  const headers = {
    Accept: accept,
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    let payload = null;
    try {
      payload = await res.json();
    } catch {
      payload = null;
    }
    const err = new Error(formatGitHubError(res.status, payload));
    err.status = res.status;
    err.payload = payload;
    throw err;
  }

  if (res.status === 204) return null;
  if (raw) return res.text();
  return res.json();
}

async function mapWithConcurrency(items, concurrency, fn) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const idx = nextIndex++;
      results[idx] = await fn(items[idx], idx);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export async function verifyConnection({ token, owner, repo, branch }) {
  const cleanOwner = owner.trim();
  const cleanRepo = repo.trim();
  const cleanBranch = branch.trim();

  if (!token?.trim()) {
    throw new Error("Please enter a GitHub Personal Access Token.");
  }

  const [user, repoInfo, branchInfo] = await Promise.all([
    ghRequest("/user", { token }),
    ghRequest(`/repos/${encodeURIComponent(cleanOwner)}/${encodeURIComponent(cleanRepo)}`, { token }),
    ghRequest(
      `/repos/${encodeURIComponent(cleanOwner)}/${encodeURIComponent(cleanRepo)}/branches/${encodeRepoPath(cleanBranch)}`,
      { token }
    ),
  ]);

  if (repoInfo.permissions && repoInfo.permissions.push === false) {
    throw new Error("This token does not have push/write access to the repository.");
  }

  return { user, repoInfo, branchInfo };
}

export async function fetchRepoPostsAndMedia({ token, owner, repo, branch, isPrivate = false }) {
  const cleanOwner = encodeURIComponent(owner.trim());
  const cleanRepo = encodeURIComponent(repo.trim());
  const cleanBranch = branch.trim();

  const treeData = await ghRequest(
    `/repos/${cleanOwner}/${cleanRepo}/git/trees/${encodeRepoPath(cleanBranch)}?recursive=1`,
    { token }
  );

  const entries = treeData.tree || [];
  const postEntries = entries.filter(
    (entry) =>
      entry.type === "blob" &&
      /^src\/posts\/.+\.(md|markdown)$/i.test(entry.path)
  );

  const extPattern = ALLOWED_IMAGE_EXTENSIONS.join("|");
  const mediaRegex = new RegExp(`^public/assets/img/posts/.+\\.(${extPattern})$`, "i");
  const media = entries
    .filter((entry) => entry.type === "blob" && mediaRegex.test(entry.path))
    .map((entry) => {
      const relative = entry.path.replace(/^public\/assets\/img\/posts\//, "");
      return {
        path: entry.path,
        sha: entry.sha,
        size: entry.size || 0,
        name: relative,
        url: `/assets/img/posts/${relative}`,
        rawUrl: isPrivate
          ? null
          : `https://raw.githubusercontent.com/${owner.trim()}/${repo.trim()}/${encodeRepoPath(cleanBranch)}/${encodeRepoPath(entry.path)}`,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const posts = await mapWithConcurrency(postEntries, 6, async (entry) => {
    const raw = await ghRequest(
      `/repos/${cleanOwner}/${cleanRepo}/contents/${encodeRepoPath(entry.path)}?ref=${encodeURIComponent(cleanBranch)}`,
      { token, accept: "application/vnd.github.raw+json", raw: true }
    );
    return parseMarkdownPost(raw, entry.path, entry.sha);
  });

  posts.sort((a, b) => {
    const dateCmp = b.dateOnly.localeCompare(a.dateOnly);
    if (dateCmp !== 0) return dateCmp;
    return a.slug.localeCompare(b.slug);
  });

  return {
    posts,
    media,
    truncated: Boolean(treeData.truncated),
  };
}

export async function fetchFileBase64({ token, owner, repo, branch }, path) {
  const data = await ghRequest(
    `/repos/${encodeURIComponent(owner.trim())}/${encodeURIComponent(repo.trim())}/contents/${encodeRepoPath(path)}?ref=${encodeURIComponent(branch.trim())}`,
    { token }
  );
  return {
    sha: data.sha,
    base64: String(data.content || "").replace(/\s/g, ""),
  };
}

/**
 * Atomically commits multiple file creations/updates and deletions to the target branch.
 * upserts: Array<{ path: string, contentBase64: string }>
 * deletions: Array<string> (repo-relative paths)
 */
export async function commitChanges({ token, owner, repo, branch }, { message, upserts = [], deletions = [] }) {
  const cleanOwner = encodeURIComponent(owner.trim());
  const cleanRepo = encodeURIComponent(repo.trim());
  const cleanBranch = branch.trim();
  const base = `/repos/${cleanOwner}/${cleanRepo}`;

  const ref = await ghRequest(`${base}/git/ref/heads/${encodeRepoPath(cleanBranch)}`, { token });
  const baseCommitSha = ref.object.sha;

  const baseCommit = await ghRequest(`${base}/git/commits/${baseCommitSha}`, { token });
  const baseTreeSha = baseCommit.tree.sha;

  const createdBlobs = await mapWithConcurrency(upserts, 4, async (item) => {
    const blob = await ghRequest(`${base}/git/blobs`, {
      token,
      method: "POST",
      body: {
        content: item.contentBase64,
        encoding: "base64",
      },
    });
    return {
      path: item.path,
      mode: "100644",
      type: "blob",
      sha: blob.sha,
    };
  });

  const deleteEntries = deletions
    .filter((delPath) => !upserts.some((u) => u.path === delPath))
    .map((delPath) => ({
      path: delPath,
      mode: "100644",
      type: "blob",
      sha: null,
    }));

  const newTree = await ghRequest(`${base}/git/trees`, {
    token,
    method: "POST",
    body: {
      base_tree: baseTreeSha,
      tree: [...createdBlobs, ...deleteEntries],
    },
  });

  const newCommit = await ghRequest(`${base}/git/commits`, {
    token,
    method: "POST",
    body: {
      message,
      tree: newTree.sha,
      parents: [baseCommitSha],
    },
  });

  await ghRequest(`${base}/git/refs/heads/${encodeRepoPath(cleanBranch)}`, {
    token,
    method: "PATCH",
    body: {
      sha: newCommit.sha,
    },
  });

  return {
    commitSha: newCommit.sha,
    htmlUrl: `https://github.com/${owner.trim()}/${repo.trim()}/commit/${newCommit.sha}`,
  };
}

export async function fetchWorkflowRuns({ token, owner, repo, branch }) {
  try {
    const data = await ghRequest(
      `/repos/${encodeURIComponent(owner.trim())}/${encodeURIComponent(repo.trim())}/actions/runs?branch=${encodeURIComponent(branch.trim())}&per_page=5`,
      { token }
    );
    return {
      runs: data.workflow_runs || [],
      forbidden: false,
    };
  } catch (err) {
    if (err.status === 403 || err.status === 404) {
      return { runs: [], forbidden: true };
    }
    throw err;
  }
}
