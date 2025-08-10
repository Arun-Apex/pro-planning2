export function computeKpis(tasks) {
  const now = new Date();
  const toLower = (v) => (v || "").toString().toLowerCase();
  const inWip = (s) => ["in progress", "doing", "wip"].includes(toLower(s));
  const isBlocked = (s) => toLower(s).includes("block");

  const wip = tasks.filter(t => inWip(t.status)).length;
  const blocked = tasks.filter(t => isBlocked(t.status)).length;
  const dueSoon = tasks.filter(t => t.dueDate && (new Date(t.dueDate) - now) < 48*3600*1000 && new Date(t.dueDate) > now).length;
  const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now).length;

  return { total: tasks.length, wip, blocked, dueSoon, overdue };
}
