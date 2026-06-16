const knownStatuses = {
  danger: "error",
  error: "error",
  failed: "error",
  failure: "error",
  info: "info",
  pending: "info",
  success: "success",
  warning: "warn",
  warn: "warn"
};

export function normalizeMessage(message, fallback = "") {
  if (typeof message === "string") {
    const trimmed = message.trim();
    return trimmed || fallback;
  }
  if (message instanceof Error) return normalizeMessage(message.message, fallback);
  if (message && typeof message === "object") {
    return normalizeMessage(message.message || message.detail || message.title || message.status, fallback);
  }
  return fallback;
}

export function normalizeStatus(status) {
  const key = String(status || "info").trim().toLowerCase();
  return knownStatuses[key] || "info";
}

export function formatErrorMessage(error, fallback = "Something went wrong.") {
  return normalizeMessage(error, fallback);
}

export function formatSuccessMessage(message, fallback = "Saved.") {
  return normalizeMessage(message, fallback);
}

export function formatToast(input) {
  if (typeof input === "string" || input instanceof Error || !input || typeof input !== "object") {
    return {
      type: input instanceof Error ? "error" : "info",
      message: input instanceof Error ? formatErrorMessage(input) : normalizeMessage(input, "")
    };
  }

  const type = normalizeStatus(input.type || input.status);
  const message = normalizeMessage(input.message || input.detail || input.title, type === "error" ? "Something went wrong." : "");
  return {
    type,
    message,
    title: normalizeMessage(input.title, ""),
    detail: normalizeMessage(input.detail, "")
  };
}

export function safeNotifyCall(fn, fallback = null) {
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

export function createNotification({ id, type, title, detail, status = "Pending", createdAt }) {
  return {
    id,
    type: normalizeStatus(type),
    title: normalizeMessage(title, "Notification"),
    detail: normalizeMessage(detail, ""),
    status,
    created_at: createdAt
  };
}

export function activeNotifications(rows = []) {
  return rows.filter(row => !["Completed", "Cancelled"].includes(row.status));
}
