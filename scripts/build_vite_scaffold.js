const fs = require("fs");
const path = require("path");
const Babel = require("@babel/standalone");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist-vite");

const staticFiles = [
  ["node_modules/react/umd/react.development.js", "node_modules/react/umd/react.development.js"],
  ["node_modules/react-dom/umd/react-dom.development.js", "node_modules/react-dom/umd/react-dom.development.js"],
  ["node_modules/@supabase/supabase-js/dist/umd/supabase.js", "node_modules/@supabase/supabase-js/dist/umd/supabase.js"],
  ["src/styles.css", "src/styles.css"],
  ["src/shared/ai/index.js", "src/shared/ai/index.js"],
  ["src/shared/auth/index.js", "src/shared/auth/index.js"],
  ["src/shared/date/index.js", "src/shared/date/index.js"],
  ["src/shared/notifications/index.js", "src/shared/notifications/index.js"],
  ["src/shared/opportunities/index.js", "src/shared/opportunities/index.js"],
  ["src/shared/storage/index.js", "src/shared/storage/index.js"],
  ["src/shared/supabaseClient/index.js", "src/shared/supabaseClient/index.js"],
  ["src/shared/ui/index.js", "src/shared/ui/index.js"]
];

const sectionFiles = [
  "src/sections/home.jsx",
  "src/sections/reports.jsx",
  "src/sections/search.jsx",
  "src/sections/revenue.jsx",
  "src/sections/funding.jsx",
  "src/sections/hr_consulting.jsx",
  "src/sections/government.jsx",
  "src/sections/operations.jsx",
  "src/sections/ai_workspace.jsx",
  "src/sections/vee_ai.jsx",
  "src/sections/admin.jsx",
  "src/utils/opportunity-intake.jsx"
];

function copyFile(fromRelative, toRelative) {
  const from = path.join(root, fromRelative);
  const to = path.join(dist, toRelative);
  if (!fs.existsSync(from)) throw new Error(`Missing scaffold input: ${fromRelative}`);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

function compileFile(fromRelative, toRelative) {
  const source = fs.readFileSync(path.join(root, fromRelative), "utf8");
  const compiled = Babel.transform(source, {
    presets: ["env", "react"],
    filename: fromRelative
  }).code;
  const to = path.join(dist, toRelative);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, compiled);
}

function jsString(value) {
  return JSON.stringify(String(value || ""));
}

function writeEnvFile() {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";
  const contents = `window.VALICIA_ENV = {
  supabase_url: ${jsString(supabaseUrl)},
  supabase_anon_key: ${jsString(supabaseAnonKey)}
};
`;
  fs.writeFileSync(path.join(dist, "env.js"), contents);
}

fs.rmSync(dist, { recursive: true, force: true });
const indexHtml = fs
  .readFileSync(path.join(root, "index.vite.html"), "utf8")
  .replace("./src/main.vite.jsx", "./src/main.vite.js");
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, "index.html"), indexHtml);
copyFile("src/main.vite.jsx", "src/main.vite.js");
for (const [from, to] of staticFiles) copyFile(from, to);
compileFile("src/app.jsx", "src/app.prebuilt.js");
for (const file of sectionFiles) {
  compileFile(file, file.replace(/\.jsx$/, ".js"));
}
writeEnvFile();

console.log(`Vite scaffold build written to ${dist}`);
