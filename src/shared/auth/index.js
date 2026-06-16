export function normalizeSession(session) {
  if (!session || typeof session !== "object") return null;
  const user = session.user && typeof session.user === "object" ? session.user : null;
  if (!user) return null;

  return {
    ...session,
    user
  };
}

export function getSessionUser(session) {
  return normalizeSession(session)?.user || null;
}

export function getSessionEmail(session) {
  const email = getSessionUser(session)?.email;
  return typeof email === "string" ? email.trim() : "";
}

export function isAuthenticated(session) {
  return Boolean(getSessionUser(session));
}

export function isRealMode({ supabaseClient, session, demoMode } = {}) {
  return Boolean(supabaseClient && isAuthenticated(session) && !demoMode);
}

export function getAuthMode(configOrGlobals = {}) {
  const source = configOrGlobals.window || configOrGlobals;
  const config = source.VALICIA_ENV || source.config || source;
  const demoMode = Boolean(config.demoMode);
  const supabaseUrl = String(config.supabase_url || config.supabaseUrl || "").trim();
  const supabaseAnonKey = String(config.supabase_anon_key || config.supabaseAnonKey || "").trim();

  if (demoMode) return "demo";
  return supabaseUrl && supabaseAnonKey ? "supabase" : "local";
}

export function safeAuthCall(fn, fallback = null) {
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

export function localWorkspaceLabel(realMode, session) {
  return realMode ? getSessionEmail(session) || "Secured workspace" : "Local workspace";
}
