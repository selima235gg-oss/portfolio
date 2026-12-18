function storageError() {
  document.querySelector("#error").textContent =
    "Some browser data could not be loaded or saved. Changes may only last this session.";
}
function read(key, fallback, valid) {
  try {
    const raw = localStorage.getItem("quizora." + key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    if (valid(value)) return value;
  } catch {}
  storageError();
  return fallback;
}
function save(key, value) {
  try {
    localStorage.setItem("quizora." + key, JSON.stringify(value));
  } catch {
    storageError();
  }
}
const levels = ["All levels", "Easy", "Medium", "Hard"];
const subjects = [...topics, "All topics"];
const validSession = (s) =>
  subjects.includes(s.topic) &&
  levels.includes(s.level) &&
  typeof s.timed === "boolean" &&
  [5, 10, 15].includes(s.count);
function validRecord(s) {
  return (
    validSession(s) &&
    Number.isSafeInteger(s.date) &&
    s.date > 0 &&
    s.date < 8640000000000000 &&
    Number.isSafeInteger(s.seconds) &&
    s.seconds >= 0 &&
    Array.isArray(s.ids) &&
    s.ids.length === s.count &&
    new Set(s.ids).size === s.count &&
    Array.isArray(s.answers) &&
    s.answers.length === s.count &&
    s.ids.every((id, i) => {
      const q = bank.find((item) => item.id === id);
      return q && (s.answers[i] === null || q.options.includes(s.answers[i]));
    })
  );
}
let records = read(
  "history",
  [],
  (a) => Array.isArray(a) && a.every(validRecord),
);
let timedDefault = read("timed", true, (v) => typeof v === "boolean");
