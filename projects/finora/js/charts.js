const colors = [
  "#970e37",
  "#dc8391",
  "#dba253",
  "#658a87",
  "#916ca4",
  "#5979ae",
  "#ad623c",
  "#d85467",
  "#898877",
];
const dot = (color) => `<span class="dot" style="background:${color}"></span>`;
function offsetMonth(n) {
  const d = new Date(state.month + "-01T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
}
function charts(report = false) {
  const rows = monthly(state.month);
  const expenses = sum(rows, "Expense");
  const groups = categories.Expense.map((c) => [c, sum(rows, "Expense", c)])
    .filter((g) => g[1])
    .sort((a, b) => b[1] - a[1]);
  let angle = 0;
  const slices = groups.map(
    ([, amount], i) =>
      `${colors[i]} ${angle}% ${(angle += (amount / expenses) * 100)}%`,
  );
  const ring = expenses
    ? `<div class="row"><div class="ring" style="background:conic-gradient(${slices})"><b>Expenses<small>${state.month}</small></b></div>
 <div class="legend">${groups.map(([c, n], i) => `<div class="row"><span>${dot(colors[i])}${c}</span><b>${money(n)}</b></div>`).join("")}</div></div>`
    : '<div class="empty">Add an expense to see spending by category.</div>';
  const months = Array.from({ length: 6 }, (_, i) => {
    const m = offsetMonth(i - 5),
      list = monthly(m);
    return { m, values: [sum(list, "Income"), sum(list, "Expense")] };
  });
  const max = Math.max(...months.flatMap((x) => x.values));
  const palette = ["var(--accent)", "#df93a6"];
  const summary = ({ m, values }) =>
    m + " · Income " + money(values[0]) + " · Expenses " + money(values[1]);
  const bars = max
    ? `<div class="bars" aria-hidden="true">${months.map((x) => `<div class="bar" title="${summary(x)}">${x.values.map((v, i) => `<span style="height:${(100 * v) / max}%;background:${palette[i]}"></span>`).join("")}<small>${new Date(x.m + "-01T12:00").toLocaleString("en", { month: "short" })}</small></div>`).join("")}</div>
 <details><summary>View monthly figures</summary>${months.map((x) => `<p>${summary(x)}</p>`).join("")}</details>`
    : '<div class="empty">Record income or expenses to compare six months.</div>';
  return (
    (report
      ? `<section><div class="row"><h2>${rows.length} transactions</h2><button data-export>Export month CSV</button></div>
 Income <b>${money(sum(rows, "Income"))}</b> · Expenses <b>${money(expenses)}</b> · Net savings <b>${money(net(rows))}</b><p>Largest expense category · ${groups[0]?.[0] || "None"}</p></section>`
      : "") +
    `<div class="grid"><section><div class="row"><h2>Cash flow</h2><small>${dot(palette[0])}Income &nbsp; ${dot(palette[1])}Expenses</small></div>${bars}</section>
 <section><div class="row"><h2>Spending by category</h2><small>${state.month}</small></div>${ring}</section></div>`
  );
}
