export function extractPlainText(value) {
  if (value === null || value === undefined) return "";
  if (value instanceof Error) return extractPlainText(value.message);
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(extractPlainText).filter(Boolean).join("\n");
  if (typeof value === "object") {
    return extractPlainText(value.text || value.prompt || value.body || value.content || value.message || value.title || "");
  }
  return "";
}

export function normalizePromptText(value, fallback = "") {
  const text = extractPlainText(value).replace(/\s+/g, " ").trim();
  return text || fallback;
}

export function truncatePromptText(value, maxLength = 4000) {
  const text = normalizePromptText(value, "");
  const limit = Number.isFinite(Number(maxLength)) ? Math.max(0, Number(maxLength)) : 4000;
  if (!limit) return "";
  return text.length > limit ? text.slice(0, limit).trimEnd() : text;
}

export function joinPromptSections(sections = []) {
  const rows = Array.isArray(sections) ? sections : [sections];
  return rows
    .map(section => {
      if (section && typeof section === "object" && !Array.isArray(section) && !(section instanceof Error)) {
        const heading = normalizePromptText(section.heading || section.title || section.label, "");
        const body = normalizePromptText(section.body || section.text || section.content || section.value, "");
        if (heading && body) return `${heading}\n${body}`;
        return heading || body;
      }
      return normalizePromptText(section, "");
    })
    .filter(Boolean)
    .join("\n\n");
}

export function formatPromptContext(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input) || input instanceof Error) {
    return normalizePromptText(input, "");
  }

  return Object.entries(input)
    .map(([key, value]) => {
      const text = normalizePromptText(value, "");
      if (!text) return "";
      return `${key}: ${text}`;
    })
    .filter(Boolean)
    .join("\n");
}

export function safeAiCall(fn, fallback = null) {
  if (typeof fn !== "function") return fallback;

  try {
    const result = fn();
    if (result && typeof result.then === "function") {
      return result.catch(() => fallback);
    }
    return result;
  } catch {
    return fallback;
  }
}

export function normalizeAiText(value, fallback = "") {
  return normalizePromptText(value, fallback);
}

export function aiUnavailableMessage(featureName) {
  const label = normalizePromptText(featureName, "This");
  return `${label} AI assistance is ready for a connected model or local rule-based fallback.`;
}
