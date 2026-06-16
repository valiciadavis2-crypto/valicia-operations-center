function browserRoot(scope = globalThis) {
  if (!scope) return {};
  return scope.window || scope;
}

export function readSupabaseEnv(env = browserRoot().VALICIA_ENV || {}) {
  return {
    supabaseUrl: String(env.supabase_url || env.supabaseUrl || "").trim(),
    supabaseAnonKey: String(env.supabase_anon_key || env.supabaseAnonKey || "").trim()
  };
}

export function getSupabaseGlobal(scope = globalThis) {
  return browserRoot(scope).supabase || null;
}

export function hasSupabaseClient(env = browserRoot().VALICIA_ENV || {}, scope = globalThis) {
  const { supabaseUrl, supabaseAnonKey } = readSupabaseEnv(env);
  const supabase = getSupabaseGlobal(scope);
  return Boolean(supabase && typeof supabase.createClient === "function" && supabaseUrl && supabaseAnonKey);
}

export function canCreateSupabaseClient(env = browserRoot().VALICIA_ENV || {}, scope = globalThis) {
  return hasSupabaseClient(env, scope);
}

export function getSupabaseClient(env = browserRoot().VALICIA_ENV || {}, scope = globalThis) {
  if (!hasSupabaseClient(env, scope)) return null;

  try {
    const { supabaseUrl, supabaseAnonKey } = readSupabaseEnv(env);
    return getSupabaseGlobal(scope).createClient(supabaseUrl, supabaseAnonKey);
  } catch {
    return null;
  }
}

export function safeSupabaseCall(fn, fallback = null, client = getSupabaseClient()) {
  if (!client || typeof fn !== "function") return fallback;

  try {
    const result = fn(client);
    if (result && typeof result.then === "function") {
      return result.catch(() => fallback);
    }
    return result;
  } catch {
    return fallback;
  }
}
