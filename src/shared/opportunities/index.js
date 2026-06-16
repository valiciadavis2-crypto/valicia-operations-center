export const opportunityWorkflowStages = [
  "Opportunity",
  "AI Review",
  "Documents",
  "Outreach",
  "Proposal/Application",
  "Follow Up",
  "Award/Won/Lost",
  "Revenue"
];

function textValue(value, fallback = "") {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || fallback;
  }
  if (value === null || value === undefined) return fallback;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return textValue(value.find(Boolean), fallback);
  if (typeof value === "object") {
    return textValue(value.title || value.name || value.status || value.value || value.label, fallback);
  }
  return fallback;
}

function numberValue(value, fallback = 0) {
  if (typeof value === "number") return Number.isFinite(value) ? value : fallback;
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[$,\s]/g, ""));
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  if (value && typeof value === "object") {
    return numberValue(value.amount || value.value || value.estimated_value || value.total, fallback);
  }
  return fallback;
}

export function normalizeDeadline(value) {
  if (!value) return "";
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);

  const text = textValue(value, "");
  if (!text) return "";

  const isoMatch = text.match(/\b\d{4}-\d{2}-\d{2}\b/);
  if (isoMatch) return isoMatch[0];

  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
}

export function daysUntilDeadline(value, now = new Date()) {
  const deadline = normalizeDeadline(value);
  if (!deadline) return null;

  const today = normalizeDeadline(now);
  if (!today) return null;

  const targetDate = new Date(`${deadline}T00:00:00`);
  const todayDate = new Date(`${today}T00:00:00`);
  if (Number.isNaN(targetDate.getTime()) || Number.isNaN(todayDate.getTime())) return null;
  return Math.round((targetDate - todayDate) / 86400000);
}

export function normalizeCapitalAmount(value) {
  return Math.max(0, numberValue(value, 0));
}

export function classifyCapitalFit(value, limit = 2000) {
  const amount = normalizeCapitalAmount(value);
  const cap = Math.max(0, numberValue(limit, 2000));
  if (!amount) return "Unknown";
  if (amount <= cap) return "Low Capital";
  if (amount <= cap * 2) return "Moderate Capital";
  return "High Capital";
}

export function normalizeOpportunityStatus(value) {
  const text = textValue(value, "New");
  const lower = text.toLowerCase();
  if (["awarded", "won"].some(item => lower.includes(item))) return "Awarded";
  if (["lost", "cancelled", "withdrawn"].some(item => lower.includes(item))) return "Closed";
  if (["submitted", "proposal"].some(item => lower.includes(item))) return "Submitted";
  if (["review", "watch", "new", "open", "pending"].some(item => lower.includes(item))) return text;
  return text || "New";
}

export function normalizeOpportunity(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    const title = textValue(input, "Untitled opportunity");
    return {
      id: "",
      title,
      agency: "",
      due_date: "",
      estimated_value: 0,
      estimated_upfront_capital: 0,
      capital_fit: "Unknown",
      status: "New",
      fit_score: 0,
      workflow_stage: "Opportunity"
    };
  }

  const status = normalizeOpportunityStatus(input.status || input.workflow_stage);
  const upfrontCapital = normalizeCapitalAmount(input.estimated_upfront_capital || input.upfront_capital);
  return {
    ...input,
    id: textValue(input.id, ""),
    title: textValue(input.title || input.name, "Untitled opportunity"),
    agency: textValue(input.agency || input.funder || input.source, ""),
    due_date: normalizeDeadline(input.due_date || input.deadline || input.response_deadline),
    estimated_value: normalizeCapitalAmount(input.estimated_value || input.amount_available || input.value),
    estimated_upfront_capital: upfrontCapital,
    capital_fit: classifyCapitalFit(upfrontCapital),
    status,
    fit_score: Math.max(0, Math.min(100, numberValue(input.ai_fit_score ?? input.fit_score, 0))),
    workflow_stage: input.workflow_stage || workflowStageForStatus(status)
  };
}

export function normalizeOpportunityList(input) {
  if (!input) return [];
  const rows = Array.isArray(input) ? input : [input];
  return rows.map(normalizeOpportunity);
}

export function safeOpportunityCall(fn, fallback = null) {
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

export function workflowStageForStatus(status = "") {
  const text = String(status || "").toLowerCase();
  if (["awarded", "won", "lost", "cancelled", "withdrawn"].some(item => text.includes(item))) return "Award/Won/Lost";
  if (["submitted", "proposal"].some(item => text.includes(item))) return "Proposal/Application";
  if (["outreach", "subcontractor"].some(item => text.includes(item))) return "Outreach";
  if (["document", "drafting"].some(item => text.includes(item))) return "Documents";
  if (["ai review", "reviewing"].some(item => text.includes(item))) return "AI Review";
  return "Opportunity";
}

export function getUniversalOpportunityStats(opportunities = []) {
  const rows = normalizeOpportunityList(opportunities);
  return {
    total: rows.length,
    highFit: rows.filter(item => Number(item.fit_score || 0) >= 80).length,
    pipelineValue: rows.reduce((sum, item) => sum + Number(item.estimated_value || 0), 0),
    active: rows.filter(item => !["Award/Won/Lost", "Revenue"].includes(item.workflow_stage)).length
  };
}
