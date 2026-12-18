const $ = (selector) => document.querySelector(selector);
const escapeText = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const money = (value) =>
  "ETB " +
  (value / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const today = new Date().toLocaleDateString("sv-SE");
const uid = () => crypto.randomUUID();
const options = (list, selected) =>
  list
    .map((x) => `<option ${selected === x ? "selected" : ""}>${x}</option>`)
    .join("");
const dialog = $("dialog"),
  editor = $("#editor");
function openEditor(item = {}, budget = false) {
  const type = item.type || (page === "Income" ? "Income" : "Expense");
  const categoryField = budget
    ? `<label>Budget for ${state.month}<select name="scope" ${item.scope ? "disabled" : ""}>${options(scopes, item.scope)}</select></label>`
    : `<label class="wide">Title<input name="title" required maxlength="80" value="${escapeText(item.title || "")}"></label>
 <label>Type<select name="type">${options(["Expense", "Income"], type)}</select></label>
 <label>Category<select name="category">${options(categories[type], item.category)}</select></label>
 <label>Date<input name="date" type="date" required value="${item.date || today}"></label>
 <label>Payment method<select name="method">${options(methods, item.method)}</select></label>
 <label class="wide">Notes (optional)<textarea name="notes" maxlength="300">${escapeText(item.notes || "")}</textarea></label>`;
  editor.noValidate = true;
  editor.innerHTML = `<h2 class="wide" id="heading">${item.amount ? "Edit" : "Add"} ${budget ? "budget" : "transaction"}</h2>
 ${categoryField}<label>Amount (ETB)<input name="amount" inputmode="decimal" required value="${item.amount ? (item.amount / 100).toFixed(2) : ""}"></label>
 <div class="wide" role="alert" id="error"></div>
 <button type="button" id="cancel">Cancel</button><button class="primary">Save</button>`;
  $("#cancel").onclick = () => dialog.close();
  if (!budget)
    editor.elements.type.onchange = (e) =>
      (editor.elements.category.innerHTML = options(
        categories[e.target.value],
      ));
  editor.onsubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(editor));
    data.amount = /^\d{1,9}(\.\d{1,2})?$/.test(data.amount.trim())
      ? Math.round(Number(data.amount) * 100)
      : 0;
    const error = budget
      ? !validAmount(data.amount) &&
        "Enter a positive amount with up to nine digits and two decimals."
      : validate(data);
    if (error) return ($("#error").textContent = error);
    if (budget) {
      const scope = item.scope || data.scope;
      if (!item.scope && scope in limits())
        return ($("#error").textContent =
          "This budget already exists. Use Edit.");
      state.budgets[state.month] = { ...limits(), [scope]: data.amount };
    } else {
      const now = new Date().toISOString();
      const record = {
        ...item,
        ...data,
        title: data.title.trim(),
        id: item.id || uid(),
        created: item.created || now,
        updated: now,
      };
      if (item.id) Object.assign(item, record);
      else state.rows.unshift(record);
    }
    dialog.close();
    finish(
      budget
        ? "Budget saved"
        : item.id
          ? "Transaction updated"
          : "Transaction created",
      budget ? state.month : data.date.slice(0, 7),
    );
  };
  dialog.showModal();
}
function removeItem(id) {
  const index = state.rows.findIndex((t) => t.id === id);
  if (index >= 0 && confirm("Delete this transaction?")) {
    state.rows.splice(index, 1);
    finish("Transaction deleted");
  }
}
const monthly = (m) => state.rows.filter((t) => t.date.startsWith(m));
const sum = (rows, type, scope = "Overall") =>
  rows.reduce(
    (n, t) =>
      n +
      (t.type === type && (scope === "Overall" || scope === t.category)
        ? t.amount
        : 0),
    0,
  );
const net = (rows) => sum(rows, "Income") - sum(rows, "Expense");
const limits = (m = state.month) => state.budgets[m] || {};
function budgets() {
  const items = Object.entries(limits())
    .map(([scope, limit]) => {
      const spent = sum(monthly(state.month), "Expense", scope);
      return `<h3>${scope}</h3><div class="row"><span>${money(spent)} of ${money(limit)}</span>
  <b class="${spent > limit ? "Expense" : ""}">${spent > limit ? "Exceeded by" : "Remaining"} ${money(Math.abs(limit - spent))}</b></div>
  <progress aria-label="${scope} spending" value="${Math.min(spent, limit)}" max="${limit}"></progress>
  <div class="row"><button data-limit="${scope}">Edit</button><button data-drop="${scope}">Delete</button></div>`;
    })
    .join("");
  return `<section><div class="row"><h2>Monthly budget</h2><button data-budget>＋ Set budget</button></div>
 ${items || '<div class="empty">Set a spending limit for this month or a single category.</div>'}
 <small>Limits track spending independently of your balance.</small></section>`;
}
function historyView() {
  return `<section><div class="row"><h2>Transaction history</h2><button data-export>Export results CSV</button></div>
 <form id="filters"><label>Search<input type="search" name="query" placeholder="Title or notes"></label>
 <label>Type<select name="type">${options(["All", ...Object.keys(categories)], page === "Expenses" ? "Expense" : page)}</select></label>
 <label>Category<select name="category">${options(["All", ...Object.values(categories).flat()])}</select></label>
 <label>Payment<select name="method">${options(["All", ...methods])}</select></label>
 <label>From<input type="date" name="from"></label><label>Through<input type="date" name="to"></label>
 <label>Month<input type="month" name="month" placeholder="YYYY-MM"></label>
 <label>Sort<select name="sort">${options(["Newest", "Oldest", "Highest amount", "Lowest amount"])}</select></label>
 <button type="reset">Reset filters</button></form><div id="results"></div></section>`;
}
function filtered() {
  const f = Object.fromEntries(new FormData($("#filters")));
  return state.rows
    .filter(
      (t) =>
        ["type", "category", "method"].every(
          (k) => f[k] === "All" || t[k] === f[k],
        ) &&
        (t.title + " " + t.notes)
          .toLowerCase()
          .includes(f.query.toLowerCase()) &&
        t.date.startsWith(f.month) &&
        t.date >= f.from &&
        (!f.to || t.date <= f.to),
    )
    .sort(
      (a, b) =>
        ({
          Newest: b.date.localeCompare(a.date),
          Oldest: a.date.localeCompare(b.date),
          "Highest amount": b.amount - a.amount,
          "Lowest amount": a.amount - b.amount,
        })[f.sort],
    );
}
function table(rows) {
  if (!rows.length)
    return '<div class="empty">No transactions here yet. Add a record or check your filters.</div>';
  const headers = [
    "Description",
    "Date",
    "Category",
    "Payment",
    "Type",
    "Amount",
    "Actions",
  ];
  return `<table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map((t) => {
      const cells = [
        `<b>${escapeText(t.title)}</b>${t.demo ? " · Demo" : ""}<small>${escapeText(t.notes)}</small>`,
        t.date,
        `<span>${icon(t.type === "Income" ? "Income" : "Expenses")} ${t.category}</span>`,
        t.method,
        t.type,
        `<b class="${t.type}">${money(t.amount)}</b>`,
        `<button data-edit="${t.id}" aria-label="Edit transaction">${icon("edit")}</button><button data-remove="${t.id}" aria-label="Delete transaction">${icon("delete")}</button>`,
      ];
      return (
        "<tr>" +
        cells
          .map((c, i) => `<td data-label="${headers[i]}">${c}</td>`)
          .join("") +
        "</tr>"
      );
    })
    .join("")}</tbody></table>`;
}
function exportCSV(rows) {
  if (!rows.length) return notify("No records to export");
  const fields = [
    "date",
    "title",
    "type",
    "category",
    "method",
    "amount",
    "notes",
    "demo",
    "id",
    "created",
    "updated",
  ];
  function quote(v) {
    const text = String(v ?? "");
    return (
      '"' +
      (/^[\s\u0000-\u001f]*[=+@\-＝＋＠－]|^[\t\r\n]/u.test(text) ? "'" : "") +
      text.replaceAll('"', '""') +
      '"'
    );
  }
  const lines = rows.map((t) =>
    fields
      .map((k) => quote(k === "amount" ? (t.amount / 100).toFixed(2) : t[k]))
      .join(","),
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([[fields.join(","), ...lines].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  a.download = "Finora-ETB.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  notify("CSV exported");
}
