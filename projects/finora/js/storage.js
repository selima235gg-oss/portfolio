const key = "finora.v1";
let protectedData = false;
function load() {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const s = JSON.parse(raw);
      const dictionary = (x) => x && typeof x === "object" && !Array.isArray(x);
      if (
        typeof s.dark === "boolean" &&
        validDate(s.month + "-01") &&
        Array.isArray(s.rows) &&
        new Set(s.rows.map((t) => t.id)).size === s.rows.length &&
        s.rows.every(
          (t) =>
            !validate(t) &&
            typeof t.id === "string" &&
            /^[a-f0-9-]{36}$/.test(t.id) &&
            ["date", "method", "category", "type", "created", "updated"].every(
              (k) => typeof t[k] === "string",
            ) &&
            (t.demo === undefined || typeof t.demo === "boolean"),
        ) &&
        dictionary(s.budgets) &&
        Object.entries(s.budgets).every(
          ([m, b]) =>
            validDate(m + "-01") &&
            dictionary(b) &&
            Object.entries(b).every(
              ([c, v]) => scopes.includes(c) && validAmount(v),
            ),
        )
      )
        return s;
      throw Error();
    }
  } catch {
    protectedData = true;
    $("#warning").textContent =
      "Saved data unavailable or invalid. Changes are temporary. Original storage preserved.";
  }
  return { rows: [], budgets: {}, month: today.slice(0, 7), dark: false };
}
const state = load();
function save() {
  if (protectedData) return;
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    $("#warning").textContent =
      "Storage error. Changes may be lost on refresh. Export your records.";
  }
}
