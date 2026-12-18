const paths = {
  Dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  Transactions: "M3 7h18l-5-5 M21 17H3l5 5",
  Income: "M19 5L5 19M5 7v12h12",
  Expenses: "M5 19L19 5M7 5h12v12",
  Budgets: "M22 12A10 10 0 1 1 12 2v10z M16 2v6h6z",
  Reports: "M3 3v18h18 M8 17v-6 M13 17V5 M18 17V9",
  Settings: "M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z",
  wallet: "M3 6h18v14H3z M3 6l14-4v4 M21 11h-6v4h6",
  edit: "M4 16L17 3l4 4L8 20l-5 1z",
  delete: "M3 6h18 M6 6l1 15h10l1-15 M9 6V3h6v3 M10 10v7 M14 10v7",
  moon: "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
};
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`;
let page, timer;
function notify(message) {
  clearTimeout(timer);
  $("#notice").textContent = message;
  timer = setTimeout(() => ($("#notice").textContent = ""), 3500);
}
function finish(message, m = state.month) {
  save();
  if ($("#filters")) updateTable();
  else render();
  if (
    Object.entries(limits(m)).some(
      ([c, n]) => sum(monthly(m), "Expense", c) > n,
    )
  )
    message += " · Budget exceeded in " + m;
  notify(message);
}
function dashboard() {
  const rows = state.rows;
  const cards = [
    ["wallet", "Total balance", net(rows)],
    ["Income", "Total income", sum(rows, "Income")],
    ["Expenses", "Total expenses", sum(rows, "Expense")],
    ["Budgets", "Monthly savings", net(monthly(state.month))],
  ];
  return `<div class="grid stats">${cards.map(([k, label, n], i) => `<article><i>${icon(k)}</i> ${label}<strong class="${["", "Income", "Expense", ""][i]}">${money(n)}</strong><small>${i === 3 ? state.month : "All time"}</small></article>`).join("")}</div>
 ${!rows.length ? '<section class="row"><b>Start with your first transaction or explore fictional examples.</b><button data-demo>Load demo data</button></section>' : ""}
 ${charts()}<section><div class="row"><h2>Recent transactions</h2><a href="#Transactions">View all →</a></div>
 ${table([...rows].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5))}</section>${budgets()}`;
}
function demo() {
  if (state.rows.some((t) => t.demo)) {
    if (!confirm("Clear all demo transactions, including edited examples?"))
      return;
    state.rows = state.rows.filter((t) => !t.demo);
    return finish("Demo data cleared");
  }
  const now = new Date().toISOString();
  for (let i = 0; i < 6; i++) {
    const examples = [
      ["Monthly salary", "Salary", 14500 - i * 500],
      ["Apartment rent", "Housing", 4500],
      ["Groceries", "Food", 1750 + i * 160],
      ["Bus fares", "Transportation", 680 + i * 42],
      ["Course books", "Education", 850 + (i % 2) * 1100],
      ["Logo design", "Freelance", i % 2 ? 1200 : 3900],
    ];
    examples.forEach(([title, category, amount], j) =>
      state.rows.unshift({
        title,
        category,
        amount: amount * 100,
        type: categories.Income.includes(category) ? "Income" : "Expense",
        date: offsetMonth(-i) + "-" + String(1 + j * 3).padStart(2, "0"),
        method: methods[(j + 1) % 3],
        notes: "",
        demo: true,
        id: uid(),
        created: now,
        updated: now,
      }),
    );
  }
  finish("Fictional demo data loaded");
}
function settings() {
  return `<section><h2>Local data</h2><p>Finora saves records only in this browser on this site. Clearing site data erases them. There is no device sync. Never enter bank credentials or account numbers.</p>
 <p>Demo entries are fictional and count toward all totals. Clearing them keeps your own records and budgets.</p><div class="row"><button data-demo>${state.rows.some((t) => t.demo) ? "Clear" : "Load"} demo data</button><button data-export>Export all CSV</button></div></section>`;
}
function updateTable() {
  $("#results").innerHTML = table(filtered());
}
function render() {
  const pages = Object.keys(paths).slice(0, 7);
  page = pages.find((p) => location.hash === "#" + p) || "Dashboard";
  $("#nav").innerHTML = pages
    .map(
      (p) =>
        `<a href="#${p}" ${page === p ? 'aria-current="page"' : ""}>${icon(p)}${p}</a>`,
    )
    .join("");
  $("h1").textContent = page;
  applyTheme();
  const views = {
    Dashboard: dashboard,
    Budgets: budgets,
    Reports: () => charts(true),
    Settings: settings,
  };
  const picker = ["Dashboard", "Budgets", "Reports"].includes(page)
    ? `<div class="row"><small>Monthly overview · Ethiopian Birr</small><label>Selected month<input type="month" id="month" min="1000-01" max="9999-12" value="${state.month}"></label></div>`
    : "";
  $("#view").innerHTML =
    (state.rows.some((t) => t.demo)
      ? '<p>Includes fictional demo data · <a href="#Settings">Manage</a></p>'
      : "") +
    picker +
    (views[page] || historyView)();
  if ($("#month"))
    $("#month").onchange = (e) => {
      if (!validDate(e.target.value + "-01")) {
        e.target.value = state.month;
        return notify("Use YYYY-MM");
      }
      state.month = e.target.value;
      save();
      render();
    };
  const filters = $("#filters");
  if (filters) {
    filters.oninput = updateTable;
    filters.onsubmit = (e) => e.preventDefault();
    filters.onreset = () => setTimeout(updateTable);
    updateTable();
  }
}
function applyTheme() {
  document.body.classList.toggle("dark", state.dark);
  $("#theme").innerHTML = icon(state.dark ? "sun" : "moon");
  $("#theme").ariaLabel = state.dark ? "Light mode" : "Dark mode";
}
$("#theme").onclick = () => {
  state.dark = !state.dark;
  applyTheme();
  save();
};
$("#add").onclick = () => openEditor();
$("#view").onclick = (e) => {
  const d = e.target.closest("button")?.dataset;
  if (!d) return;
  if (d.edit) openEditor(state.rows.find((t) => t.id === d.edit));
  if (d.remove) removeItem(d.remove);
  if ("budget" in d) openEditor({}, true);
  if (d.limit) openEditor({ scope: d.limit, amount: limits()[d.limit] }, true);
  if (d.drop && confirm("Delete this budget?")) {
    delete limits()[d.drop];
    finish("Budget deleted");
  }
  if ("demo" in d) demo();
  if ("export" in d)
    exportCSV(
      $("#filters")
        ? filtered()
        : page === "Reports"
          ? monthly(state.month)
          : state.rows,
    );
};
$("#menu").onclick = () =>
  $("#menu").setAttribute("aria-expanded", $("#nav").classList.toggle("open"));
$("#nav").onclick = () => {
  if ($("#nav").classList.contains("open")) $("#menu").click();
};
window.onhashchange = () => {
  render();
  $("h1").focus();
  scrollTo(0, 0);
};
render();
