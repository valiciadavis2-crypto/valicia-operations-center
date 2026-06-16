export function currentDate(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

export function currentDateTime(date = new Date()) {
  return date.toLocaleString();
}

export function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + days);
  return currentDate(date);
}

export function addBusinessDays(dateString, days) {
  let date = new Date(`${dateString}T00:00:00`);
  let added = 0;
  while (added < days) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return currentDate(date);
}

export function daysUntil(dateString, todayString = currentDate()) {
  if (!dateString) return null;
  const target = new Date(`${dateString}T00:00:00`);
  const today = new Date(`${todayString}T00:00:00`);
  return Math.ceil((target - today) / 86400000);
}

export function dueLabel(dateString, todayString = currentDate()) {
  const days = daysUntil(dateString, todayString);
  if (days === null) return "No due date";
  if (days < 0) return `${Math.abs(days)} day(s) overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `${days} day(s) left`;
}
