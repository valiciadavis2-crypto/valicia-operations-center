const variantMap = {
  danger: "danger",
  error: "danger",
  failed: "danger",
  high: "success",
  info: "",
  low: "",
  medium: "warn",
  normal: "",
  open: "",
  paid: "success",
  pending: "",
  resolved: "success",
  success: "success",
  urgent: "danger",
  warn: "warn",
  warning: "warn"
};

function textValue(value, fallback = "") {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || fallback;
  }
  if (value === null || value === undefined) return fallback;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return textValue(value.find(Boolean), fallback);
  if (typeof value === "object") return textValue(value.label || value.status || value.priority || value.value || value.name, fallback);
  return fallback;
}

export function joinClassNames(...values) {
  const names = [];

  const add = value => {
    if (!value) return;
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed) names.push(trimmed);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(add);
      return;
    }
    if (typeof value === "object") {
      Object.entries(value).forEach(([key, enabled]) => {
        if (enabled) add(key);
      });
    }
  };

  values.forEach(add);
  return [...new Set(names)].join(" ");
}

export function normalizeVariant(value, fallback = "") {
  const key = textValue(value, fallback).toLowerCase();
  return Object.prototype.hasOwnProperty.call(variantMap, key) ? variantMap[key] : fallback;
}

export function statusToClassName(status) {
  return joinClassNames("badge", normalizeVariant(status));
}

export function statusToLabel(status) {
  return textValue(status, "Status");
}

export function priorityToClassName(priority) {
  return joinClassNames("badge", normalizeVariant(priority));
}

export function priorityToLabel(priority) {
  return textValue(priority, "Priority");
}

export function safeUiCall(fn, fallback = null) {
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
