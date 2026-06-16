export function defaultStorage() {
  return typeof globalThis !== "undefined" && globalThis.localStorage ? globalThis.localStorage : null;
}

export function storageKey(key, namespace = "") {
  if (!namespace) return key;
  return `${namespace}:${key}`;
}

export function readText(key, fallback = null, storage = defaultStorage(), namespace = "") {
  try {
    if (!storage) return fallback;
    const value = storage.getItem(storageKey(key, namespace));
    return value === null || value === undefined ? fallback : value;
  } catch {
    return fallback;
  }
}

export function writeText(key, value, storage = defaultStorage(), namespace = "") {
  try {
    if (!storage) return false;
    storage.setItem(storageKey(key, namespace), String(value));
    return true;
  } catch {
    return false;
  }
}

export function readJson(key, fallback = null, storage = defaultStorage(), namespace = "") {
  const value = readText(key, null, storage, namespace);
  if (value === null) return fallback;

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value, storage = defaultStorage(), namespace = "") {
  try {
    if (!storage) return false;
    storage.setItem(storageKey(key, namespace), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeItem(key, storage = defaultStorage(), namespace = "") {
  try {
    if (!storage) return false;
    storage.removeItem(storageKey(key, namespace));
    return true;
  } catch {
    return false;
  }
}
