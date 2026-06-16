const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist-vite");

const requiredFiles = [
  "index.html",
  "env.js",
  "src/main.vite.js",
  "src/shared/ai/index.js",
  "src/shared/auth/index.js",
  "src/shared/date/index.js",
  "src/shared/notifications/index.js",
  "src/shared/opportunities/index.js",
  "src/shared/storage/index.js",
  "src/shared/supabaseClient/index.js",
  "src/shared/ui/index.js",
  "src/app.prebuilt.js",
  "src/sections/home.js",
  "src/sections/government.js",
  "src/utils/opportunity-intake.js",
  "node_modules/react/umd/react.development.js",
  "node_modules/react-dom/umd/react-dom.development.js",
  "node_modules/@supabase/supabase-js/dist/umd/supabase.js"
];

for (const file of requiredFiles) {
  const fullPath = path.join(dist, file);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing Vite scaffold output: ${file}`);
  }
}

const indexHtml = fs.readFileSync(path.join(dist, "index.html"), "utf8");
if (indexHtml.includes("@babel/standalone") || indexHtml.includes("Babel.transform")) {
  throw new Error("Vite scaffold should not ship browser-side Babel.");
}

const main = fs.readFileSync(path.join(dist, "src/main.vite.js"), "utf8");
if (!main.includes("window.loadValiciaSection")) {
  throw new Error("Vite scaffold is missing the compatibility section loader.");
}
if (!main.includes("ValiciaAi") || !main.includes("./shared/ai/index.js")) {
  throw new Error("Vite scaffold is not importing the shared AI helper module.");
}
if (!main.includes("ValiciaDate") || !main.includes("./shared/date/index.js")) {
  throw new Error("Vite scaffold is not importing the shared date module.");
}
if (!main.includes("ValiciaStorage") || !main.includes("./shared/storage/index.js")) {
  throw new Error("Vite scaffold is not importing the shared storage module.");
}
if (!main.includes("ValiciaSupabaseClient") || !main.includes("./shared/supabaseClient/index.js")) {
  throw new Error("Vite scaffold is not importing the shared Supabase client module.");
}
if (!main.includes("ValiciaAuth") || !main.includes("./shared/auth/index.js")) {
  throw new Error("Vite scaffold is not importing the shared auth module.");
}
if (!main.includes("ValiciaNotifications") || !main.includes("./shared/notifications/index.js")) {
  throw new Error("Vite scaffold is not importing the shared notifications module.");
}
if (!main.includes("ValiciaOpportunities") || !main.includes("./shared/opportunities/index.js")) {
  throw new Error("Vite scaffold is not importing the shared opportunities module.");
}
if (!main.includes("ValiciaUi") || !main.includes("./shared/ui/index.js")) {
  throw new Error("Vite scaffold is not importing the shared UI helper module.");
}

const app = fs.readFileSync(path.join(dist, "src/app.prebuilt.js"), "utf8");
if (!app.includes("ReactDOM.createRoot")) {
  throw new Error("Vite scaffold app output does not mount React.");
}

console.log("Vite scaffold validation passed.");
