import matter from "gray-matter";

export const POST_IMAGES_DIR = "public/assets/img/posts";
export const PUBLIC_IMAGE_URL_PREFIX = "/assets/img/posts/";
export const ALLOWED_IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export const DEFAULT_AUTHORS = {
  en: "Dipsan Bhusal",
  ne: "दिप्सन भुसाल",
};

export function normalizePostImage(img) {
  if (!img) return "/assets/img/home/home-heading.jpg";
  const src = String(img).trim();
  if (src.startsWith("http://") || src.startsWith("https://")) return src;
  if (src.startsWith(":")) return `${PUBLIC_IMAGE_URL_PREFIX}${src.substring(1)}`;
  if (src.startsWith("../assets/")) return src.replace(/^\.\.\/assets\//, "/assets/");
  if (src.startsWith("assets/")) return `/${src}`;
  if (src.startsWith("/")) return src;
  return `${PUBLIC_IMAGE_URL_PREFIX}${src}`;
}

export function getLangFromPostPath(path) {
  const normalized = String(path || "").replace(/\\/g, "/");
  const match = normalized.match(/src\/posts\/([a-z]{2,8})\/_posts\//i);
  if (match) return match[1].toLowerCase();
  const relMatch = normalized.match(/posts\/([a-z]{2,8})\/_posts\//i);
  if (relMatch) return relMatch[1].toLowerCase();
  return "en";
}

export function getPostDirectory(lang) {
  const safeLang = /^[a-z]{2,8}$/i.test(lang || "") ? lang.toLowerCase() : "en";
  return `src/posts/${safeLang}/_posts`;
}

export function sanitizeSlug(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function slugifyTitle(title) {
  return sanitizeSlug(title);
}

export function stripDatePrefix(slug) {
  return String(slug || "").replace(/^\d{4}-\d{2}-\d{2}-/, "");
}

export function sanitizeImageFilename(filename) {
  const raw = String(filename || "").trim();
  const baseOnly = raw.split(/[\\/]/).pop() || "image.png";
  const dotIdx = baseOnly.lastIndexOf(".");
  const rawName = dotIdx > 0 ? baseOnly.slice(0, dotIdx) : baseOnly;
  const rawExt = dotIdx > 0 ? baseOnly.slice(dotIdx + 1).toLowerCase() : "";

  const ext = ALLOWED_IMAGE_EXTENSIONS.includes(rawExt) ? rawExt : "png";
  const cleanName = rawName
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return `${cleanName || `image-${Date.now()}`}.${ext}`;
}

export function buildImageRepoPath(filename) {
  return `${POST_IMAGES_DIR}/${filename}`;
}

export function buildPublicImageUrl(filename) {
  return `${PUBLIC_IMAGE_URL_PREFIX}${filename}`;
}

export function getNepalTodayDateOnly() {
  const now = new Date();
  const nepalMs = now.getTime() + 345 * 60 * 1000;
  return new Date(nepalMs).toISOString().slice(0, 10);
}

export function getNepalTimeOffsetString() {
  const now = new Date();
  const nepalMs = now.getTime() + 345 * 60 * 1000;
  const time = new Date(nepalMs).toISOString().slice(11, 19);
  return `${time} +0545`;
}

export function extractDateOnly(dateValue) {
  if (!dateValue) return getNepalTodayDateOnly();
  if (dateValue instanceof Date && !Number.isNaN(dateValue.getTime())) {
    const nepalMs = dateValue.getTime() + 345 * 60 * 1000;
    return new Date(nepalMs).toISOString().slice(0, 10);
  }
  const str = String(dateValue).trim();
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    const nepalMs = parsed.getTime() + 345 * 60 * 1000;
    return new Date(nepalMs).toISOString().slice(0, 10);
  }
  return getNepalTodayDateOnly();
}

export function extractRawDateString(dateValue) {
  if (!dateValue) return "";
  if (dateValue instanceof Date && !Number.isNaN(dateValue.getTime())) {
    return `${extractDateOnly(dateValue)} ${getNepalTimeFromDate(dateValue)} +0545`;
  }
  return String(dateValue).trim();
}

function getNepalTimeFromDate(dateObj) {
  const nepalMs = dateObj.getTime() + 345 * 60 * 1000;
  return new Date(nepalMs).toISOString().slice(11, 19);
}

export function buildFrontmatterDate(dateOnly, existingRawDate) {
  const cleanDate = extractDateOnly(dateOnly);
  if (existingRawDate && String(existingRawDate).trim().startsWith(cleanDate)) {
    return String(existingRawDate).trim();
  }
  return `${cleanDate} ${getNepalTimeOffsetString()}`;
}

export function buildPostFilename({ dateOnly, slug, extension = "md" }) {
  const cleanDate = extractDateOnly(dateOnly);
  const cleanSlug = sanitizeSlug(slug) || `post-${Date.now()}`;
  const cleanExt = extension === "markdown" ? "markdown" : "md";
  return `${cleanDate}-${cleanSlug}.${cleanExt}`;
}

export function buildPostRepoPath({ lang, dateOnly, slug, extension = "md" }) {
  const dir = getPostDirectory(lang);
  return `${dir}/${buildPostFilename({ dateOnly, slug, extension })}`;
}

function yamlQuote(value) {
  return JSON.stringify(String(value ?? ""));
}

export function buildFrontmatterMarkdown(formData) {
  const tagsArray = String(formData.tags || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const lines = ["---"];
  const lngPair = String(formData.lng_pair || "").trim();
  if (lngPair) {
    lines.push(`lng_pair: ${yamlQuote(lngPair)}`);
  }
  lines.push(`title: ${yamlQuote(String(formData.title || "").trim())}`);
  lines.push(`author: ${yamlQuote(String(formData.author || DEFAULT_AUTHORS[formData.lang] || DEFAULT_AUTHORS.en).trim())}`);
  lines.push(`category: ${yamlQuote(String(formData.category || "General").trim())}`);
  if (tagsArray.length > 0) {
    lines.push(`tags: [ ${tagsArray.map(yamlQuote).join(", ")} ]`);
  } else {
    lines.push("tags: []");
  }
  lines.push(`img: ${yamlQuote(String(formData.image || "/assets/img/home/home-heading.jpg").trim())}`);
  lines.push(`date: ${buildFrontmatterDate(formData.date, formData.originalRawDate)}`);
  if (formData.published === false) {
    lines.push("published: false");
  }
  lines.push("---");
  lines.push("");
  lines.push(String(formData.content ?? ""));

  return lines.join("\n");
}

export function parseMarkdownPost(rawContent, path = "", sha = null) {
  const { data, content } = matter(rawContent);
  const normalizedPath = String(path || "").replace(/\\/g, "/");
  const filename = normalizedPath.split("/").pop() || "";
  const extMatch = filename.match(/\.(md|markdown)$/i);
  const extension = extMatch ? extMatch[1].toLowerCase() : "md";
  const slug = filename.replace(/\.(md|markdown)$/i, "");
  const lang = getLangFromPostPath(normalizedPath);
  const rawImg = data.img || data.image || "";
  const img = normalizePostImage(rawImg);
  const dateOnly = extractDateOnly(data.date);
  const rawDate = extractRawDateString(data.date);
  const categories = Array.isArray(data.categories)
    ? data.categories
    : data.category
      ? [data.category]
      : [];
  const tags = Array.isArray(data.tags)
    ? data.tags.map(String)
    : data.tags
      ? [String(data.tags)]
      : [];

  return {
    path: normalizedPath,
    sha,
    filename,
    extension,
    slug,
    lang,
    title: data.title || slug || "Untitled",
    author: data.author || DEFAULT_AUTHORS[lang] || DEFAULT_AUTHORS.en,
    category: categories[0] || "General",
    categories,
    tags,
    img,
    rawImg,
    date: data.date instanceof Date ? data.date.toISOString() : String(data.date || dateOnly),
    dateOnly,
    rawDate,
    lng_pair: data.lng_pair || "",
    published: data.published !== false,
    content: content || "",
  };
}
