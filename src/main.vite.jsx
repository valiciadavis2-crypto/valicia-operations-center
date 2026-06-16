import * as ValiciaDate from "./shared/date/index.js";
import * as ValiciaStorage from "./shared/storage/index.js";
import * as ValiciaSupabaseClient from "./shared/supabaseClient/index.js";
import * as ValiciaAuth from "./shared/auth/index.js";
import * as ValiciaNotifications from "./shared/notifications/index.js";
import * as ValiciaUi from "./shared/ui/index.js";
import * as ValiciaOpportunities from "./shared/opportunities/index.js";
import * as ValiciaAi from "./shared/ai/index.js";

window.ValiciaDate = ValiciaDate;
window.ValiciaStorage = ValiciaStorage;
window.ValiciaSupabaseClient = ValiciaSupabaseClient;
window.ValiciaAuth = ValiciaAuth;
window.ValiciaNotifications = ValiciaNotifications;
window.ValiciaUi = ValiciaUi;
window.ValiciaOpportunities = ValiciaOpportunities;
window.ValiciaAi = ValiciaAi;

const sectionSources = {
  home: ["./src/sections/home.js"],
  reports: ["./src/sections/reports.js"],
  search: ["./src/sections/search.js"],
  revenue: ["./src/sections/revenue.js"],
  funding: ["./src/sections/funding.js"],
  hr: ["./src/sections/hr_consulting.js"],
  government: ["./src/utils/opportunity-intake.js", "./src/sections/government.js"],
  operations: ["./src/sections/operations.js"],
  aiWorkspace: ["./src/sections/ai_workspace.js"],
  veeAi: ["./src/sections/vee_ai.js"],
  admin: ["./src/sections/admin.js"]
};

window.VALICIA_SECTION_SOURCES = sectionSources;
window.VALICIA_LOADED_SECTIONS = {};

function loadScript(file) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = file;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`The scaffold section could not be loaded from ${file}.`));
    document.body.appendChild(script);
  });
}

window.loadValiciaSection = function loadValiciaSection(key) {
  if (window.VALICIA_LOADED_SECTIONS[key]) return window.VALICIA_LOADED_SECTIONS[key];
  const files = window.VALICIA_SECTION_SOURCES[key] || [];
  window.VALICIA_LOADED_SECTIONS[key] = files.reduce(
    (chain, file) => chain.then(() => loadScript(file)),
    Promise.resolve()
  );
  return window.VALICIA_LOADED_SECTIONS[key];
};

loadScript("./src/app.prebuilt.js").catch(error => {
  const status = document.getElementById("boot-status");
  if (status) {
    status.innerHTML = `<h1>Valicia Operations Center</h1><p><strong>Vite scaffold failed.</strong></p><p>${error.message}</p>`;
  }
});
