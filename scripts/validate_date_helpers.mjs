import assert from "node:assert/strict";
import fs from "node:fs";
import { Buffer } from "node:buffer";

const source = fs.readFileSync(new URL("../src/shared/date/index.js", import.meta.url), "utf8");
const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const {
  addBusinessDays,
  addDays,
  currentDate,
  currentDateTime,
  daysUntil,
  dueLabel
} = await import(moduleUrl);

function legacyAppAddDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function legacyAppDaysUntil(dateString, todayString) {
  if (!dateString) return null;
  const start = new Date(`${todayString}T00:00:00`);
  const end = new Date(`${dateString}T00:00:00`);
  return Math.ceil((end - start) / 86400000);
}

function legacyAppDueLabel(dateString, todayString) {
  const days = legacyAppDaysUntil(dateString, todayString);
  if (days === null) return "No due date";
  if (days < 0) return `${Math.abs(days)} day(s) overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `${days} day(s) left`;
}

assert.equal(currentDate(new Date("2026-06-15T12:00:00")), "2026-06-15");
assert.equal(currentDate(new Date("2026-06-16T00:00:00")), "2026-06-16");
assert.equal(addDays("2026-06-15", 15), "2026-06-30");
assert.equal(addDays("2026-06-16", 15), legacyAppAddDays("2026-06-16", 15));
assert.equal(addDays("2026-06-16", 60), legacyAppAddDays("2026-06-16", 60));
assert.equal(addBusinessDays("2026-06-12", 1), "2026-06-15");
assert.equal(addBusinessDays("2026-06-13", 1), "2026-06-15");
assert.equal(daysUntil("2026-06-16", "2026-06-15"), 1);
assert.equal(daysUntil("2026-06-14", "2026-06-15"), -1);
assert.equal(daysUntil("", "2026-06-15"), null);
assert.equal(dueLabel("", "2026-06-15"), "No due date");
assert.equal(dueLabel("2026-06-14", "2026-06-15"), "1 day(s) overdue");
assert.equal(dueLabel("2026-06-15", "2026-06-15"), "Due today");
assert.equal(dueLabel("2026-06-16", "2026-06-15"), "Due tomorrow");
assert.equal(dueLabel("2026-06-20", "2026-06-15"), "5 day(s) left");
assert.equal(dueLabel("2026-06-20", "2026-06-16"), legacyAppDueLabel("2026-06-20", "2026-06-16"));
assert.equal(typeof currentDateTime(new Date("2026-06-15T12:00:00")), "string");

console.log("Shared date helper validation passed.");
