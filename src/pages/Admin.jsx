import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import MarkdownIt from "markdown-it";
import MdEditor, { PluginComponent } from "react-markdown-editor-lite";
import "react-markdown-editor-lite/lib/index.css";

import Layout from "../components/Layout";
import { getAllPosts } from "../utils/loadPosts";
import {
  DEFAULT_GITHUB_CONFIG,
  loadGitHubSettings,
  saveGitHubSettings,
  clearGitHubToken,
  verifyConnection,
  fetchRepoPostsAndMedia,
  fetchFileBase64,
  commitChanges,
  fetchWorkflowRuns,
  utf8ToBase64,
  fileToBase64,
} from "../utils/githubApi";
import {
  DEFAULT_AUTHORS,
  MAX_IMAGE_BYTES,
  ALLOWED_IMAGE_EXTENSIONS,
  normalizePostImage,
  sanitizeSlug,
  slugifyTitle,
  stripDatePrefix,
  sanitizeImageFilename,
  buildImageRepoPath,
  buildPublicImageUrl,
  getNepalTodayDateOnly,
  extractDateOnly,
  extractRawDateString,
  buildPostFilename,
  buildPostRepoPath,
  buildFrontmatterMarkdown,
} from "../utils/postFormat";

// Custom Color Picker Plugin for MdEditor
class ColorPlugin extends PluginComponent {
  static pluginName = "color-picker";
  static align = "left";

  constructor(props) {
    super(props);
    this.handleChange = this.handleChange.bind(this);
  }

  handleChange(e) {
    const color = e.target.value;
    if (this.editor) {
      const selected = this.editor.getSelection()?.text || "colored text";
      this.editor.insertText(`<span style="color: ${color}">${selected}</span>`, true);
    }
  }

  render() {
    return (
      <span
        className="rc-md-navigation-icon"
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        title="Text Color"
      >
        <i className="fa fa-paint-brush" style={{ fontSize: "14px" }}></i>
        <input
          type="color"
          aria-label="Text Color"
          onChange={this.handleChange}
          style={{
            position: "absolute",
            opacity: 0,
            width: "100%",
            height: "100%",
            cursor: "pointer",
            left: 0,
            top: 0,
          }}
        />
      </span>
    );
  }
}

let colorPluginRegistered = false;
if (typeof window !== "undefined" && !colorPluginRegistered) {
  const registerMdPlugin = MdEditor.use;
  registerMdPlugin.call(MdEditor, ColorPlugin);
  colorPluginRegistered = true;
}

function makeUniqueFilename(rawName, takenNames) {
  const clean = sanitizeImageFilename(rawName);
  if (!takenNames.has(clean.toLowerCase())) {
    return clean;
  }
  const dotIdx = clean.lastIndexOf(".");
  const base = dotIdx > 0 ? clean.slice(0, dotIdx) : clean;
  const ext = dotIdx > 0 ? clean.slice(dotIdx) : ".png";
  let counter = 2;
  while (takenNames.has(`${base}-${counter}${ext}`.toLowerCase())) {
    counter += 1;
  }
  return `${base}-${counter}${ext}`;
}

function validateImageFile(file) {
  if (!file) return "No file selected.";
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  const isImageMime = file.type ? file.type.startsWith("image/") : false;
  if (!isImageMime && !ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
    return `Unsupported file type. Allowed images: ${ALLOWED_IMAGE_EXTENSIONS.join(", ")}.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `Image is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max size is 10 MB.`;
  }
  return null;
}

function formatBytes(bytes) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function getMimeFromFilename(name) {
  const ext = (name.split(".").pop() || "").toLowerCase();
  if (ext === "svg") return "image/svg+xml";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "gif") return "image/gif";
  if (ext === "webp") return "image/webp";
  if (ext === "avif") return "image/avif";
  return "application/octet-stream";
}

function createEmptyForm(lang = "en") {
  const today = getNepalTodayDateOnly();
  return {
    title: "",
    slug: "",
    slugEdited: false,
    date: today,
    originalDate: today,
    originalRawDate: "",
    author: DEFAULT_AUTHORS[lang] || DEFAULT_AUTHORS.en,
    lang,
    lng_pair: `id_post_${Date.now()}`,
    category: lang === "ne" ? "सामान्य" : "General",
    tags: "",
    image: "/assets/img/home/home-heading.jpg",
    published: true,
    content: lang === "ne" ? "# नयाँ लेख\n\nयहाँ लेख्न सुरु गर्नुहोस्..." : "# New Post\n\nStart writing...",
    extension: "md",
    originalPath: null,
    originalSha: null,
  };
}

function createWorkflowBadge(run) {
  if (!run) return null;
  if (run.status === "queued" || run.status === "waiting") {
    return {
      label: "Deploy queued",
      classes: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
      icon: "fa-clock-o",
    };
  }
  if (run.status === "in_progress") {
    return {
      label: "Building...",
      classes: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300",
      icon: "fa-spinner fa-spin",
    };
  }
  if (run.conclusion === "success") {
    return {
      label: "Live build succeeded",
      classes: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
      icon: "fa-check-circle",
    };
  }
  return {
    label: `Build ${run.conclusion || run.status}`,
    classes: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
    icon: "fa-exclamation-circle",
  };
}

const Admin = () => {
  // Connection state
  const [settings, setSettings] = useState(() => loadGitHubSettings());
  const [showToken, setShowToken] = useState(false);
  const [showConnectForm, setShowConnectForm] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [connection, setConnection] = useState(null); // { user, repoInfo, branchInfo, config }
  const autoConnectTried = useRef(false);

  // Content state
  const [localPosts, setLocalPosts] = useState([]);
  const [repoPosts, setRepoPosts] = useState([]);
  const [media, setMedia] = useState([]);
  const [privatePreviews, setPrivatePreviews] = useState({});
  const [treeTruncated, setTreeTruncated] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);
  const [workflowRuns, setWorkflowRuns] = useState([]);
  const [actionsForbidden, setActionsForbidden] = useState(false);

  // UI state
  const [activeTab, setActiveTab] = useState("posts"); // posts | media
  const [view, setView] = useState("list"); // list | editor
  const [searchQuery, setSearchQuery] = useState("");
  const [langFilter, setLangFilter] = useState("all"); // all | en | ne
  const [statusFilter, setStatusFilter] = useState("all"); // all | published | draft
  const [banner, setBanner] = useState(null); // { type: 'success'|'error'|'info', text, link?, linkLabel? }
  const [confirmDelete, setConfirmDelete] = useState(null); // { kind: 'post'|'media', item }
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  // Editor state
  const [formData, setFormData] = useState(() => createEmptyForm("en"));
  const [commitMessage, setCommitMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [stagedImages, setStagedImages] = useState({}); // { [publicUrl]: { filename, repoPath, file, objectUrl } }
  const stagedImagesRef = useRef({});

  useEffect(() => {
    stagedImagesRef.current = stagedImages;
  }, [stagedImages]);

  const clearStagedImages = useCallback(() => {
    Object.values(stagedImagesRef.current).forEach((entry) => {
      try {
        URL.revokeObjectURL(entry.objectUrl);
      } catch {
        // ignore revoke failures
      }
    });
    stagedImagesRef.current = {};
    setStagedImages({});
  }, []);

  useEffect(() => {
    return () => {
      Object.values(stagedImagesRef.current).forEach((entry) => {
        try {
          URL.revokeObjectURL(entry.objectUrl);
        } catch {
          // ignore
        }
      });
    };
  }, []);

  // Load locally bundled posts as fallback when not connected
  useEffect(() => {
    getAllPosts()
      .then((list) => {
        const normalized = list.map((p) => {
          const lang = p.lang || "en";
          const dateOnly = extractDateOnly(p.date);
          return {
            path: `src/posts/${lang}/_posts/${p.slug}.md`,
            sha: null,
            filename: `${p.slug}.md`,
            extension: "md",
            slug: p.slug,
            lang,
            title: p.title || p.slug,
            author: p.author || DEFAULT_AUTHORS[lang] || DEFAULT_AUTHORS.en,
            category: (p.categories && p.categories[0]) || p.category || "General",
            categories: p.categories || [],
            tags: Array.isArray(p.tags) ? p.tags : [],
            img: normalizePostImage(p.img || p.image),
            rawImg: p.img || p.image || "",
            date: p.date || dateOnly,
            dateOnly,
            rawDate: extractRawDateString(p.date),
            lng_pair: p.lng_pair || "",
            published: p.published !== false,
            content: p.content || "",
          };
        });
        setLocalPosts(normalized);
      })
      .catch(() => {
        setLocalPosts([]);
      });
  }, []);

  const refreshRepoData = useCallback(async (activeConn) => {
    if (!activeConn) return;
    setLoadingContent(true);
    try {
      const [contentRes, runsRes] = await Promise.all([
        fetchRepoPostsAndMedia({
          ...activeConn.config,
          isPrivate: Boolean(activeConn.repoInfo?.private),
        }),
        fetchWorkflowRuns(activeConn.config).catch(() => ({ runs: [], forbidden: false })),
      ]);
      setRepoPosts(contentRes.posts);
      setMedia(contentRes.media);
      setTreeTruncated(contentRes.truncated);
      setWorkflowRuns(runsRes.runs || []);
      setActionsForbidden(Boolean(runsRes.forbidden));
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setLoadingContent(false);
    }
  }, []);

  const handleConnect = useCallback(
    async (e, overrideSettings) => {
      if (e) e.preventDefault();
      const target = overrideSettings || settings;
      setConnecting(true);
      setBanner(null);
      try {
        const result = await verifyConnection(target);
        saveGitHubSettings(target);
        const activeConn = {
          ...result,
          config: {
            owner: target.owner.trim(),
            repo: target.repo.trim(),
            branch: target.branch.trim(),
            token: target.token.trim(),
          },
        };
        setConnection(activeConn);
        setShowConnectForm(false);
        await refreshRepoData(activeConn);
      } catch (err) {
        setBanner({ type: "error", text: err.message });
        if (overrideSettings) {
          setShowConnectForm(true);
        }
      } finally {
        setConnecting(false);
      }
    },
    [settings, refreshRepoData]
  );

  // Auto-connect if a token was already saved in this browser/session
  useEffect(() => {
    if (autoConnectTried.current) return;
    autoConnectTried.current = true;
    const saved = loadGitHubSettings();
    if (saved.token) {
      handleConnect(null, saved);
    }
  }, [handleConnect]);

  // Poll workflow status while a recent Actions run is queued or running
  useEffect(() => {
    if (!connection) return;
    const latestRun = workflowRuns[0];
    if (!latestRun || (latestRun.status !== "queued" && latestRun.status !== "in_progress" && latestRun.status !== "waiting")) {
      return;
    }
    const timer = setInterval(async () => {
      try {
        const runsRes = await fetchWorkflowRuns(connection.config);
        setWorkflowRuns(runsRes.runs || []);
      } catch {
        // ignore transient polling errors
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [connection, workflowRuns]);

  const handleDisconnect = () => {
    clearGitHubToken();
    clearStagedImages();
    setConnection(null);
    setRepoPosts([]);
    setMedia([]);
    setPrivatePreviews({});
    setWorkflowRuns([]);
    setSettings((prev) => ({ ...prev, token: "", remember: false }));
    setBanner({ type: "info", text: "Disconnected and cleared saved token." });
  };

  const posts = connection ? repoPosts : localPosts;

  // Map public image URL -> preview URL (staged blob URL > public GitHub raw > private cached data URL > site path)
  const mediaByUrl = useMemo(() => {
    const map = {};
    media.forEach((m) => {
      map[m.url] = m;
    });
    return map;
  }, [media]);

  const resolvePreviewUrl = useCallback(
    (imgPath) => {
      const normalized = normalizePostImage(imgPath);
      if (stagedImages[normalized]) {
        return stagedImages[normalized].objectUrl;
      }
      if (privatePreviews[normalized]) {
        return privatePreviews[normalized];
      }
      if (mediaByUrl[normalized]?.rawUrl) {
        return mediaByUrl[normalized].rawUrl;
      }
      return normalized;
    },
    [stagedImages, privatePreviews, mediaByUrl]
  );

  // Lazy-load private repo media previews when Media tab or Picker is opened
  useEffect(() => {
    if (!connection?.repoInfo?.private) return;
    if (activeTab !== "media" && !showMediaPicker) return;

    const missing = media.filter((m) => !privatePreviews[m.url]).slice(0, 24);
    if (missing.length === 0) return;

    let cancelled = false;
    (async () => {
      const updates = {};
      for (const item of missing) {
        try {
          const data = await fetchFileBase64(connection.config, item.path);
          updates[item.url] = `data:${getMimeFromFilename(item.name)};base64,${data.base64}`;
        } catch {
          // ignore single preview failure
        }
      }
      if (!cancelled && Object.keys(updates).length > 0) {
        setPrivatePreviews((prev) => ({ ...prev, ...updates }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [connection, activeTab, showMediaPicker, media, privatePreviews]);

  // Markdown parser for live preview inside MdEditor
  const mdParser = useMemo(() => {
    const md = new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
    });
    const defaultImageRender =
      md.renderer.rules.image || ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options));

    md.renderer.rules.image = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      const srcIdx = token.attrIndex("src");
      if (srcIdx >= 0) {
        const rawSrc = token.attrs[srcIdx][1];
        token.attrs[srcIdx][1] = resolvePreviewUrl(rawSrc);
      }
      return defaultImageRender(tokens, idx, options, env, self);
    };
    return md;
  }, [resolvePreviewUrl]);

  // Filtered post list
  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (langFilter !== "all" && post.lang !== langFilter) return false;
      if (statusFilter === "published" && !post.published) return false;
      if (statusFilter === "draft" && post.published) return false;
      if (!q) return true;
      return (
        String(post.title || "").toLowerCase().includes(q) ||
        String(post.slug || "").toLowerCase().includes(q) ||
        String(post.category || "").toLowerCase().includes(q) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, searchQuery, langFilter, statusFilter]);

  // Existing pair IDs for quick autocomplete
  const existingPairIds = useMemo(() => {
    const map = new Map();
    posts.forEach((p) => {
      if (p.lng_pair) {
        const list = map.get(p.lng_pair) || [];
        list.push(p.lang.toUpperCase());
        map.set(p.lng_pair, list);
      }
    });
    return Array.from(map.entries());
  }, [posts]);

  const computeTargetPath = useCallback((data) => {
    const cleanSlug = sanitizeSlug(data.slug);
    const origDate = extractDateFromOriginalPath(data.originalPath);
    const langChanged = data.originalPath && data.lang !== extractLangFromPathSimple(data.originalPath);
    const slugChanged = data.originalPath && cleanSlug !== stripDatePrefix(extractSlugFromPath(data.originalPath));
    const dateChanged = Boolean(data.originalPath && origDate && data.date !== data.originalDate);
    const shouldBuildNewPath = !data.originalPath || langChanged || slugChanged || dateChanged;

    if (!shouldBuildNewPath) {
      return data.originalPath;
    }

    return buildPostRepoPath({
      lang: data.lang,
      dateOnly: data.date,
      slug: cleanSlug || `post-${Date.now()}`,
      extension: data.extension || "md",
    });
  }, []);

  const targetPathPreview = useMemo(() => {
    if (view !== "editor") return "";
    return computeTargetPath(formData);
  }, [view, formData, computeTargetPath]);

  const getTakenImageNames = useCallback(() => {
    const set = new Set(media.map((m) => m.name.split("/").pop().toLowerCase()));
    Object.values(stagedImagesRef.current).forEach((entry) => {
      set.add(entry.filename.toLowerCase());
    });
    return set;
  }, [media]);

  const stageImageFile = useCallback(
    (file) => {
      const error = validateImageFile(file);
      if (error) {
        setBanner({ type: "error", text: error });
        return null;
      }
      const uniqueName = makeUniqueFilename(file.name, getTakenImageNames());
      const publicUrl = buildPublicImageUrl(uniqueName);
      const repoPath = buildImageRepoPath(uniqueName);
      const objectUrl = URL.createObjectURL(file);

      const entry = { filename: uniqueName, repoPath, publicUrl, file, objectUrl };
      stagedImagesRef.current = { ...stagedImagesRef.current, [publicUrl]: entry };
      setStagedImages((prev) => ({ ...prev, [publicUrl]: entry }));
      return entry;
    },
    [getTakenImageNames]
  );

  const removeStagedImage = (publicUrl) => {
    const entry = stagedImagesRef.current[publicUrl];
    if (entry) {
      try {
        URL.revokeObjectURL(entry.objectUrl);
      } catch {
        // ignore
      }
    }
    const next = { ...stagedImagesRef.current };
    delete next[publicUrl];
    stagedImagesRef.current = next;
    setStagedImages(next);
  };

  const handleEditorImageUpload = useCallback(
    async (file) => {
      const entry = stageImageFile(file);
      if (!entry) {
        throw new Error("Invalid image file");
      }
      setBanner({
        type: "info",
        text: `Staged "${entry.filename}". It will be uploaded to ${entry.repoPath} when you publish.`,
      });
      return entry.publicUrl;
    },
    [stageImageFile]
  );

  const handleThumbnailFilePick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const entry = stageImageFile(file);
    if (entry) {
      setFormData((prev) => ({ ...prev, image: entry.publicUrl }));
    }
  };

  const handleCreate = () => {
    clearStagedImages();
    setBanner(null);
    setFormData(createEmptyForm("en"));
    setCommitMessage("");
    setView("editor");
  };

  const handleEdit = (post) => {
    clearStagedImages();
    setBanner(null);
    const stripped = stripDatePrefix(post.slug);
    setFormData({
      title: post.title || "",
      slug: sanitizeSlug(stripped) || post.slug,
      slugEdited: true,
      date: post.dateOnly || getNepalTodayDateOnly(),
      originalDate: post.dateOnly || getNepalTodayDateOnly(),
      originalRawDate: post.rawDate || "",
      author: post.author || DEFAULT_AUTHORS[post.lang] || DEFAULT_AUTHORS.en,
      lang: post.lang || "en",
      lng_pair: post.lng_pair || "",
      category: post.category || (post.lang === "ne" ? "सामान्य" : "General"),
      tags: Array.isArray(post.tags) ? post.tags.join(", ") : "",
      image: post.rawImg || post.img || "/assets/img/home/home-heading.jpg",
      published: post.published !== false,
      content: post.content || "",
      extension: post.extension || "md",
      originalPath: post.path || null,
      originalSha: post.sha || null,
    });
    setCommitMessage("");
    setView("editor");
  };

  const handleCreateTranslation = (post) => {
    clearStagedImages();
    setBanner(null);
    const targetLang = post.lang === "en" ? "ne" : "en";
    const pairId = post.lng_pair || `id_${stripDatePrefix(post.slug) || Date.now()}`;
    setFormData({
      title: "",
      slug: sanitizeSlug(stripDatePrefix(post.slug)),
      slugEdited: true,
      date: post.dateOnly || getNepalTodayDateOnly(),
      originalDate: post.dateOnly || getNepalTodayDateOnly(),
      originalRawDate: post.rawDate || "",
      author: DEFAULT_AUTHORS[targetLang] || DEFAULT_AUTHORS.en,
      lang: targetLang,
      lng_pair: pairId,
      category: post.category || (targetLang === "ne" ? "सामान्य" : "General"),
      tags: Array.isArray(post.tags) ? post.tags.join(", ") : "",
      image: post.rawImg || post.img || "/assets/img/home/home-heading.jpg",
      published: true,
      content:
        targetLang === "ne"
          ? `# नेपाली अनुवाद\n\n${post.content || ""}`
          : `# English Translation\n\n${post.content || ""}`,
      extension: "md",
      originalPath: null,
      originalSha: null,
    });
    setCommitMessage("");
    setView("editor");
  };

  const handleTitleChange = (newTitle) => {
    setFormData((prev) => {
      const next = { ...prev, title: newTitle };
      if (!prev.originalPath && !prev.slugEdited) {
        next.slug = slugifyTitle(newTitle);
      }
      return next;
    });
  };

  const handleLangChange = (newLang) => {
    setFormData((prev) => {
      const updatedAuthor =
        prev.author === DEFAULT_AUTHORS[prev.lang] ? DEFAULT_AUTHORS[newLang] || prev.author : prev.author;
      return { ...prev, lang: newLang, author: updatedAuthor };
    });
  };

  const handleDownloadMarkdown = () => {
    if (!formData.title.trim()) {
      setBanner({ type: "error", text: "Please enter a post title before downloading." });
      return;
    }
    const markdown = buildFrontmatterMarkdown(formData);
    const filename = buildPostFilename({
      dateOnly: formData.date,
      slug: formData.slug || slugifyTitle(formData.title) || `post-${Date.now()}`,
      extension: formData.extension || "md",
    });

    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setBanner({
      type: "info",
      text: `Downloaded ${filename}. Place it in src/posts/${formData.lang}/_posts/ (and move any local images to public/assets/img/posts/).`,
    });
  };

  const handlePublishToGitHub = async () => {
    if (!connection) {
      setBanner({ type: "error", text: "Connect your GitHub repository first to publish directly." });
      return;
    }
    if (!formData.title.trim()) {
      setBanner({ type: "error", text: "Post title is required." });
      return;
    }
    const cleanSlug = sanitizeSlug(formData.slug);
    if (!cleanSlug) {
      setBanner({
        type: "error",
        text: "Please enter a URL slug using English letters, numbers, and hyphens (e.g. mero-naya-blog).",
      });
      return;
    }

    setSaving(true);
    setBanner(null);

    try {
      const targetPath = computeTargetPath({ ...formData, slug: cleanSlug });
      const markdown = buildFrontmatterMarkdown({ ...formData, slug: cleanSlug });

      // Only include staged images that are actually referenced as thumbnail or inside content
      const stagedList = Object.values(stagedImagesRef.current).filter(
        (entry) =>
          formData.image === entry.publicUrl ||
          String(formData.content || "").includes(entry.publicUrl)
      );

      const upserts = [
        {
          path: targetPath,
          contentBase64: utf8ToBase64(markdown),
        },
      ];

      for (const entry of stagedList) {
        const b64 = await fileToBase64(entry.file);
        upserts.push({
          path: entry.repoPath,
          contentBase64: b64,
        });
      }

      const deletions =
        formData.originalPath && formData.originalPath !== targetPath ? [formData.originalPath] : [];

      const actionLabel = formData.originalPath ? "Update" : "Publish";
      const defaultMsg = `${actionLabel} post: ${formData.title.trim()}${stagedList.length ? ` (+${stagedList.length} image${stagedList.length > 1 ? "s" : ""})` : ""}`;

      const result = await commitChanges(connection.config, {
        message: commitMessage.trim() || defaultMsg,
        upserts,
        deletions,
      });

      clearStagedImages();
      setFormData((prev) => ({
        ...prev,
        slug: cleanSlug,
        originalPath: targetPath,
      }));
      setCommitMessage("");

      setBanner({
        type: "success",
        text: `Committed to ${connection.config.branch}! GitHub Actions will rebuild and deploy shortly.`,
        link: result.htmlUrl,
        linkLabel: `View commit ${result.commitSha.slice(0, 7)}`,
      });

      setView("list");
      await refreshRepoData(connection);
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!connection || !confirmDelete) return;
    const { kind, item } = confirmDelete;
    setSaving(true);
    setBanner(null);

    try {
      const message =
        kind === "post" ? `Delete post: ${item.title}` : `Delete media image: ${item.name}`;
      const result = await commitChanges(connection.config, {
        message,
        deletions: [item.path],
      });

      setConfirmDelete(null);
      if (kind === "post" && view === "editor" && formData.originalPath === item.path) {
        clearStagedImages();
        setView("list");
      }

      setBanner({
        type: "success",
        text: `Deleted ${kind === "post" ? item.title : item.name} from ${connection.config.branch}.`,
        link: result.htmlUrl,
        linkLabel: `View commit ${result.commitSha.slice(0, 7)}`,
      });

      await refreshRepoData(connection);
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleMediaLibraryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!connection || files.length === 0) return;

    const errors = [];
    const validFiles = [];
    for (const f of files) {
      const err = validateImageFile(f);
      if (err) errors.push(`${f.name}: ${err}`);
      else validFiles.push(f);
    }

    if (validFiles.length === 0) {
      setBanner({ type: "error", text: errors.join(" ") });
      return;
    }

    setUploadingMedia(true);
    setBanner(null);

    try {
      const taken = getTakenImageNames();
      const upserts = [];
      for (const file of validFiles) {
        const uniqueName = makeUniqueFilename(file.name, taken);
        taken.add(uniqueName.toLowerCase());
        const b64 = await fileToBase64(file);
        upserts.push({
          path: buildImageRepoPath(uniqueName),
          contentBase64: b64,
        });
      }

      const result = await commitChanges(connection.config, {
        message: `Upload ${upserts.length} blog image${upserts.length > 1 ? "s" : ""}`,
        upserts,
      });

      setBanner({
        type: errors.length ? "info" : "success",
        text: `Uploaded ${upserts.length} image${upserts.length > 1 ? "s" : ""} to public/assets/img/posts/.${errors.length ? ` Skipped: ${errors.join(" ")}` : ""}`,
        link: result.htmlUrl,
        linkLabel: `View commit ${result.commitSha.slice(0, 7)}`,
      });

      await refreshRepoData(connection);
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleCopyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setBanner({ type: "info", text: `Copied ${label} to clipboard.` });
    } catch {
      setBanner({ type: "error", text: `Could not copy ${label}. Copy manually: ${text}` });
    }
  };

  const latestRun = workflowRuns[0];
  const workflowBadge = createWorkflowBadge(latestRun);
  const stagedCount = Object.keys(stagedImages).length;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6 animate-fade-in-up pb-20">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-500 text-white inline-flex items-center justify-center shadow-lg">
                <i className="fa fa-sliders text-lg"></i>
              </span>
              Content Manager
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Manage English &amp; Nepali blog posts and media via GitHub API.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {connection && (
              <button
                type="button"
                onClick={() => refreshRepoData(connection)}
                disabled={loadingContent}
                className="px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition flex items-center gap-2 disabled:opacity-60"
              >
                <i className={`fa fa-refresh ${loadingContent ? "fa-spin" : ""}`}></i>
                Refresh
              </button>
            )}

            {view === "list" && activeTab === "posts" && (
              <button
                type="button"
                onClick={handleCreate}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-indigo-500/20 transition flex items-center gap-2"
              >
                <i className="fa fa-plus"></i> New Post
              </button>
            )}

            {view === "editor" && (
              <button
                type="button"
                onClick={() => {
                  clearStagedImages();
                  setView("list");
                }}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition"
              >
                <i className="fa fa-arrow-left mr-2"></i>Back to Posts
              </button>
            )}
          </div>
        </div>

        {/* Status Banner */}
        {banner && (
          <div
            className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm ${
              banner.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                : banner.type === "error"
                  ? "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200"
                  : "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-200"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <i
                className={`fa mt-0.5 ${
                  banner.type === "success"
                    ? "fa-check-circle"
                    : banner.type === "error"
                      ? "fa-exclamation-triangle"
                      : "fa-info-circle"
                }`}
              ></i>
              <span>{banner.text}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {banner.link && (
                <a
                  href={banner.link}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold underline underline-offset-2 hover:opacity-80"
                >
                  {banner.linkLabel || "Open"}
                  <i className="fa fa-external-link ml-1 text-xs"></i>
                </a>
              )}
              <button
                type="button"
                onClick={() => setBanner(null)}
                className="opacity-70 hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <i className="fa fa-times"></i>
              </button>
            </div>
          </div>
        )}

        {/* GitHub Connection Bar / Card */}
        {connection && !showConnectForm ? (
          <div className="glass-panel rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={connection.user.avatar_url}
                alt={connection.user.login}
                className="w-10 h-10 rounded-full border border-indigo-400/50 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white truncate">
                    {connection.user.login}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Connected
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                  {connection.config.owner}/{connection.config.repo} @ {connection.config.branch}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {workflowBadge && latestRun && (
                <a
                  href={latestRun.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition hover:opacity-85 ${workflowBadge.classes}`}
                  title={latestRun.display_title || latestRun.name}
                >
                  <i className={`fa ${workflowBadge.icon}`}></i>
                  {workflowBadge.label}
                </a>
              )}
              {actionsForbidden && (
                <span
                  className="text-xs text-slate-500 dark:text-slate-400 px-2"
                  title="Grant Actions: Read permission to your PAT to see deploy status."
                >
                  <i className="fa fa-info-circle mr-1"></i>Actions status hidden
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowConnectForm(true)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 transition"
              >
                <i className="fa fa-cog mr-1"></i> Settings
              </button>
              <button
                type="button"
                onClick={handleDisconnect}
                className="px-3 py-1.5 rounded-xl text-xs font-medium bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition"
              >
                <i className="fa fa-sign-out mr-1"></i> Disconnect
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConnect} className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <i className="fa fa-github text-xl"></i>
                  {connection ? "GitHub Connection Settings" : "Connect to GitHub to Publish Directly"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Your Personal Access Token stays only in this browser and talks directly to the GitHub API.
                  Without connecting, you can still draft posts and download Markdown files locally.
                </p>
              </div>
              {connection && (
                <button
                  type="button"
                  onClick={() => setShowConnectForm(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Close settings"
                >
                  <i className="fa fa-times"></i>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Owner
                </label>
                <input
                  type="text"
                  required
                  value={settings.owner}
                  onChange={(e) => setSettings((s) => ({ ...s, owner: e.target.value }))}
                  placeholder={DEFAULT_GITHUB_CONFIG.owner}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Repository
                </label>
                <input
                  type="text"
                  required
                  value={settings.repo}
                  onChange={(e) => setSettings((s) => ({ ...s, repo: e.target.value }))}
                  placeholder={DEFAULT_GITHUB_CONFIG.repo}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Source Branch
                </label>
                <input
                  type="text"
                  required
                  value={settings.branch}
                  onChange={(e) => setSettings((s) => ({ ...s, branch: e.target.value }))}
                  placeholder={DEFAULT_GITHUB_CONFIG.branch}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                GitHub Personal Access Token (PAT)
              </label>
              <div className="flex gap-2">
                <input
                  type={showToken ? "text" : "password"}
                  required
                  autoComplete="off"
                  value={settings.token}
                  onChange={(e) => setSettings((s) => ({ ...s, token: e.target.value }))}
                  placeholder="github_pat_... or ghp_..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((v) => !v)}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
                  title={showToken ? "Hide token" : "Show token"}
                >
                  <i className={`fa ${showToken ? "fa-eye-slash" : "fa-eye"}`}></i>
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                Create a{" "}
                <a
                  href="https://github.com/settings/personal-access-tokens/new"
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 underline"
                >
                  fine-grained token
                </a>{" "}
                scoped only to <code className="font-mono">{settings.owner}/{settings.repo}</code> with{" "}
                <strong>Contents: Read and write</strong> (and optionally <strong>Actions: Read</strong> to view build status).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={settings.remember}
                  onChange={(e) => setSettings((s) => ({ ...s, remember: e.target.checked }))}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Remember token in this browser (uncheck on shared devices)
              </label>

              <button
                type="submit"
                disabled={connecting}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-indigo-500/20 transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <i className={`fa ${connecting ? "fa-spinner fa-spin" : "fa-plug"}`}></i>
                {connecting ? "Connecting..." : "Connect GitHub"}
              </button>
            </div>
          </form>
        )}

        {treeTruncated && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
            <i className="fa fa-warning mr-1.5"></i>
            Repository file tree was truncated by GitHub. Some older posts or media files might not appear.
          </div>
        )}

        {/* Main Navigation Tabs (Posts / Media) */}
        {view === "list" && (
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab("posts")}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition -mb-px flex items-center gap-2 ${
                activeTab === "posts"
                  ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <i className="fa fa-file-text-o"></i>
              Posts
              <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {posts.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("media")}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition -mb-px flex items-center gap-2 ${
                activeTab === "media"
                  ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <i className="fa fa-picture-o"></i>
              Media Library
              <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {media.length}
              </span>
            </button>
          </div>
        )}

        {/* POSTS LIST TAB */}
        {view === "list" && activeTab === "posts" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <i className="fa fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, slug, category, or tag..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <select
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Languages</option>
                <option value="en">English (en)</option>
                <option value="ne">Nepali (ne)</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Status</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
              </select>
            </div>

            {!connection && (
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 px-1">
                <i className="fa fa-info-circle text-indigo-500"></i>
                Showing locally bundled posts (read-only preview). Connect GitHub above to load live posts, drafts, and publish directly.
              </div>
            )}

            <div className="glass-panel rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Date
                      </th>
                      <th className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Post
                      </th>
                      <th className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Lang
                      </th>
                      <th className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Status
                      </th>
                      <th className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                    {loadingContent && posts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-10 text-center text-slate-500 dark:text-slate-400">
                          <i className="fa fa-spinner fa-spin mr-2"></i> Loading posts from GitHub...
                        </td>
                      </tr>
                    ) : filteredPosts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-10 text-center text-slate-500 dark:text-slate-400">
                          No posts match your current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredPosts.map((post) => (
                        <tr
                          key={post.path || `${post.lang}-${post.slug}`}
                          className="hover:bg-indigo-50/40 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="p-4 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {post.dateOnly}
                          </td>
                          <td className="p-4">
                            <div className="font-semibold text-slate-900 dark:text-white">{post.title}</div>
                            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                              <span>{post.slug}</span>
                              {post.category && (
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-sans">
                                  {post.category}
                                </span>
                              )}
                              {post.lng_pair && (
                                <span className="text-indigo-500" title={`Pair ID: ${post.lng_pair}`}>
                                  <i className="fa fa-language mr-0.5"></i>
                                  {post.lng_pair}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-lg text-xs font-bold uppercase ${
                                post.lang === "en"
                                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                                  : "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
                              }`}
                            >
                              {post.lang}
                            </span>
                          </td>
                          <td className="p-4 whitespace-nowrap">
                            {post.published ? (
                              <span className="px-2 py-0.5 rounded-lg text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                Published
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-lg text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                                Draft
                              </span>
                            )}
                          </td>
                          <td className="p-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleEdit(post)}
                                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition"
                              >
                                <i className="fa fa-pencil mr-1"></i>Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCreateTranslation(post)}
                                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                                title={`Create ${post.lang === "en" ? "Nepali" : "English"} translation`}
                              >
                                <i className="fa fa-language mr-1"></i>
                                {post.lang === "en" ? "NE" : "EN"}
                              </button>
                              {connection && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDelete({ kind: "post", item: post })}
                                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition"
                                  title="Delete post"
                                >
                                  <i className="fa fa-trash"></i>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MEDIA LIBRARY TAB */}
        {view === "list" && activeTab === "media" && (
          <div className="space-y-4">
            <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-sm text-slate-600 dark:text-slate-300">
                Images stored in <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">public/assets/img/posts/</code>
              </div>
              {connection ? (
                <label className="cursor-pointer inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-indigo-500/20 transition">
                  <i className={`fa ${uploadingMedia ? "fa-spinner fa-spin" : "fa-cloud-upload"}`}></i>
                  {uploadingMedia ? "Uploading..." : "Upload Images"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingMedia}
                    onChange={handleMediaLibraryUpload}
                    className="hidden"
                  />
                </label>
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Connect GitHub above to upload or manage media images.
                </span>
              )}
            </div>

            {!connection ? (
              <div className="glass-panel rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400">
                <i className="fa fa-picture-o text-4xl mb-3 opacity-50 block"></i>
                Connect your GitHub repository to browse and upload images.
              </div>
            ) : media.length === 0 ? (
              <div className="glass-panel rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400">
                No images found in <code>public/assets/img/posts/</code>.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {media.map((item) => {
                  const previewUrl = resolvePreviewUrl(item.url);
                  return (
                    <div key={item.path} className="glass-card rounded-2xl overflow-hidden flex flex-col">
                      <div className="aspect-video bg-slate-100 dark:bg-slate-900 flex items-center justify-center overflow-hidden">
                        <img
                          src={previewUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 truncate" title={item.name}>
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {formatBytes(item.size)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyText(`![${item.name}](${item.url})`, "Markdown image snippet")}
                            className="flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition"
                          >
                            <i className="fa fa-copy mr-1"></i>Copy MD
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyText(item.url, "image URL")}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                          >
                            URL
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete({ kind: "media", item })}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition"
                            title="Delete image"
                          >
                            <i className="fa fa-trash"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* POST EDITOR VIEW */}
        {view === "editor" && (
          <div className="space-y-6">
            {/* Metadata Card */}
            <div className="glass-panel rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {formData.originalPath ? "Edit Post" : "Create New Post"}
                </h2>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData((prev) => ({ ...prev, published: e.target.checked }))}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className={formData.published ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}>
                    {formData.published ? "Published (visible on blog)" : "Draft (hidden from blog)"}
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder={formData.lang === "ne" ? "लेखको शीर्षक..." : "Enter post title..."}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    URL Slug (English letters, numbers, hyphens) *
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        slug: sanitizeSlug(e.target.value),
                        slugEdited: true,
                      }))
                    }
                    placeholder="my-awesome-post"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  {!formData.slug && formData.title.trim() && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                      For Nepali titles, type a short English URL slug (e.g. <code>mero-naya-blog</code>).
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Language
                  </label>
                  <select
                    value={formData.lang}
                    onChange={(e) => handleLangChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="en">English (en)</option>
                    <option value="ne">Nepali (ne)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Author
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData((prev) => ({ ...prev, author: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData((prev) => ({ ...prev, tags: e.target.value }))}
                    placeholder="technology, notes, thoughts"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Translation Pair ID (links EN &amp; NE versions)
                  </label>
                  <input
                    type="text"
                    list="existing-pair-ids"
                    value={formData.lng_pair}
                    onChange={(e) => setFormData((prev) => ({ ...prev, lng_pair: e.target.value }))}
                    placeholder="id_my_post"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <datalist id="existing-pair-ids">
                    {existingPairIds.map(([id, langs]) => (
                      <option key={id} value={id}>
                        {langs.join(", ")}
                      </option>
                    ))}
                  </datalist>
                </div>
              </div>

              {/* Thumbnail Picker & Preview */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Thumbnail Image
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <div className="w-28 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 shrink-0">
                    <img
                      src={resolvePreviewUrl(formData.image)}
                      alt="Thumbnail preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 w-full flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={formData.image}
                      onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                      placeholder="/assets/img/posts/cover.jpg"
                      className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label className="cursor-pointer px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400 text-slate-700 dark:text-slate-200 text-sm font-medium inline-flex items-center gap-2 transition">
                      <i className="fa fa-upload"></i> Upload
                      <input type="file" accept="image/*" className="hidden" onChange={handleThumbnailFilePick} />
                    </label>
                    {connection && media.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowMediaPicker(true)}
                        className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400 text-slate-700 dark:text-slate-200 text-sm font-medium inline-flex items-center gap-2 transition"
                      >
                        <i className="fa fa-picture-o"></i> Library
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* File Path Preview */}
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-slate-900/60 px-3 py-2 rounded-xl border border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-2">
                <span>Target file:</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{targetPathPreview}</span>
                {formData.originalPath && formData.originalPath !== targetPathPreview && (
                  <span className="text-amber-600 dark:text-amber-400">
                    (will rename/move from {formData.originalPath})
                  </span>
                )}
              </div>
            </div>

            {/* Staged Images Bar */}
            {stagedCount > 0 && (
              <div className="glass-panel rounded-2xl p-4 space-y-2.5 border border-indigo-200/70 dark:border-indigo-800/60">
                <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 flex items-center gap-2">
                  <i className="fa fa-paperclip"></i>
                  {stagedCount} pending image{stagedCount > 1 ? "s" : ""} staged — will commit together with this post
                </div>
                <div className="flex flex-wrap gap-3">
                  {Object.values(stagedImages).map((entry) => (
                    <div
                      key={entry.publicUrl}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    >
                      <img src={entry.objectUrl} alt={entry.filename} className="w-8 h-8 rounded object-cover" />
                      <span className="text-xs font-mono text-slate-700 dark:text-slate-200 max-w-[160px] truncate">
                        {entry.filename}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeStagedImage(entry.publicUrl)}
                        className="text-slate-400 hover:text-rose-500 px-1"
                        title="Remove staged image"
                      >
                        <i className="fa fa-times text-xs"></i>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Markdown Editor */}
            <div className="admin-md-editor glass-panel p-1.5 rounded-2xl shadow-lg h-[600px] flex flex-col overflow-hidden">
              <MdEditor
                style={{ height: "100%", width: "100%" }}
                renderHTML={(text) => mdParser.render(text)}
                onChange={({ text }) => setFormData((prev) => ({ ...prev, content: text }))}
                value={formData.content}
                view={{ menu: true, md: true, html: true }}
                imageAccept="image/*"
                allowPasteImage={true}
                onImageUpload={handleEditorImageUpload}
                placeholder="Write your article in Markdown... Drag & drop or paste images directly to stage them for upload."
              />
            </div>

            {/* Publish / Save Action Bar */}
            <div className="glass-panel rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center gap-3">
              {connection && (
                <input
                  type="text"
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  placeholder={`Optional commit message (default: ${formData.originalPath ? "Update" : "Publish"} post: ${formData.title || "..."})`}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              )}
              {!connection && (
                <div className="flex-1 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <i className="fa fa-info-circle text-indigo-500"></i>
                  Connect GitHub at the top to publish directly, or download the <code>.md</code> file below.
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 justify-end">
                {connection && formData.originalPath && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      setConfirmDelete({
                        kind: "post",
                        item: { path: formData.originalPath, title: formData.title || formData.slug },
                      })
                    }
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition disabled:opacity-60"
                  >
                    <i className="fa fa-trash mr-1.5"></i>Delete
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition"
                >
                  <i className="fa fa-download mr-1.5"></i>Download .md
                </button>

                {connection && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handlePublishToGitHub}
                    className="px-5 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 transition flex items-center gap-2 disabled:opacity-60"
                  >
                    <i className={`fa ${saving ? "fa-spinner fa-spin" : "fa-cloud-upload"}`}></i>
                    {saving
                      ? "Committing..."
                      : formData.originalPath
                        ? "Update on GitHub"
                        : "Publish to GitHub"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Media Picker Modal */}
        {showMediaPicker && (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass-panel rounded-2xl max-w-3xl w-full max-h-[80vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-white">Choose Thumbnail from Media Library</h3>
                <button
                  type="button"
                  onClick={() => setShowMediaPicker(false)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  aria-label="Close media picker"
                >
                  <i className="fa fa-times"></i>
                </button>
              </div>
              <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
                {media.map((item) => (
                  <button
                    type="button"
                    key={item.path}
                    onClick={() => {
                      setFormData((prev) => ({ ...prev, image: item.url }));
                      setShowMediaPicker(false);
                    }}
                    className="text-left rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 overflow-hidden bg-white dark:bg-slate-900 transition"
                  >
                    <div className="aspect-video bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <img src={resolvePreviewUrl(item.url)} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2 text-xs font-mono truncate text-slate-700 dark:text-slate-200">
                      {item.name}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {confirmDelete && (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass-panel rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <i className="fa fa-exclamation-triangle text-rose-500"></i>
                Confirm Delete
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                This will commit a deletion to <code className="font-mono text-xs">{connection?.config.branch}</code> for{" "}
                <strong>{confirmDelete.kind === "post" ? confirmDelete.item.title : confirmDelete.item.name}</strong> (
                <code className="font-mono text-xs break-all">{confirmDelete.item.path}</code>).
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setConfirmDelete(null)}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-xl text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white disabled:opacity-60"
                >
                  {saving ? "Deleting..." : "Delete from GitHub"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

function extractLangFromPathSimple(path) {
  const match = String(path || "").match(/src\/posts\/([a-z]{2,8})\/_posts\//i);
  return match ? match[1].toLowerCase() : "en";
}

function extractSlugFromPath(path) {
  const filename = String(path || "").split("/").pop() || "";
  return filename.replace(/\.(md|markdown)$/i, "");
}

function extractDateFromOriginalPath(path) {
  const filename = String(path || "").split("/").pop() || "";
  const match = filename.match(/^(\d{4}-\d{2}-\d{2})-/);
  return match ? match[1] : "";
}

export default Admin;
