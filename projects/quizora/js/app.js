const get = (id) => document.getElementById(id);
const main = document.querySelector("main");
const paths = {
  moon: "M21 14A9 9 0 0 1 10 3a8 8 0 0 0 11 11Z",
  sun: "M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
  check: "M9 5H5v17h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6",
  chart: "M4 21v-6m6 6V11m6 10V8M3 10l6-5 4 2 7-5m-5 0h5v5",
  cup: "M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 7 5 6m11-6h4q0 7-5 6m-5 3v6m-5 1h10",
  web: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  git: "M12 2l10 10-10 10L2 12zM8 6l8 8m-5-5v8",
  pc: "M2 4h20v13H2zM12 17v4m-5 0h10",
  arrow: "M4 12h16m-6-6 6 6-6 6",
};
const icon = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
function escapeText(value) {
  const span = document.createElement("span");
  span.textContent = value;
  return span.innerHTML;
}
let timeout;
function notify(message) {
  get("notice").textContent = message;
  clearTimeout(timeout);
  timeout = setTimeout(() => (get("notice").textContent = ""), 3000);
}
function show(html) {
  main.innerHTML = html;
  main.focus();
  window.scrollTo(0, 0);
}
const pages = {
  home: "Home",
  categories: "Quiz Categories",
  practice: "Practice",
  history: "My Results",
  progress: "Learning Progress",
  settings: "Settings",
};
get("links").innerHTML = Object.entries(pages)
  .map(([id, title]) => `<a href="#${id}">${title}</a>`)
  .join("");
function menu(open) {
  get("links").classList.toggle("open", open);
  get("menu").setAttribute("aria-expanded", open);
}
get("menu").onclick = () => menu(!get("links").classList.contains("open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && get("links").classList.contains("open")) {
    menu(false);
    get("menu").focus();
  }
});
function applyTheme(dark) {
  document.body.classList.toggle("dark", dark);
  get("theme").innerHTML = icon(dark ? "sun" : "moon");
  get("theme").setAttribute("aria-pressed", dark);
}
applyTheme(read("dark", false, (v) => typeof v === "boolean"));
get("theme").onclick = () => {
  const dark = !document.body.classList.contains("dark");
  applyTheme(dark);
  save("dark", dark);
};
function badge(content, color = "", tint = "") {
  return `<span class="icon" aria-hidden="true" style="${color ? "--c:" + color + ";--t:" + tint : ""}">${content}</span>`;
}
const average = (list) =>
  Math.round(list.reduce((sum, s) => sum + score(s).percent, 0) / list.length);
function stats() {
  return `<div class="stats">${[
    [badge(icon("check")), records.length, "Quizzes completed"],
    [
      badge(icon("chart"), "#196958", "#e0f5ed"),
      records.length ? average(records) + "%" : "—",
      "Average score",
    ],
    [
      badge(icon("cup"), "#a15b08", "#fff1d6"),
      records.length
        ? Math.max(...records.map((s) => score(s).percent)) + "%"
        : "—",
      "Best score",
    ],
  ]
    .map(
      ([symbol, value, title]) =>
        `<div class="panel stat">${symbol}<div><b>${value}</b><small>${title}</small></div></div>`,
    )
    .join("")}</div>`;
}
function cards() {
  const symbols = [
    ["&lt;/&gt;", "#bc421b", "#ffebe2"],
    ["#", "#225fc0", "#e5efff"],
    ["JS", "#644700", "#ffe477"],
    [icon("web"), "#7140b5", "#f0e8ff"],
    [icon("git"), "#bd3825", "#ffe7e2"],
    [icon("pc"), "#15716b", "#dcf4ef"],
  ];
  return `<div class="grid">${topics.map((topic, i) => `<button class="category" data-topic="${i}">${badge(...symbols[i])}<span>${topic}<small>${bank.filter((q) => q.category === topic).length} questions</small></span>${icon("arrow")}</button>`).join("")}</div>`;
}
function historyList(full = false) {
  return (
    (full ? records : records.slice(0, 3))
      .map((s, i) => {
        const { correct, percent } = score(s);
        return `<article class="panel row"><div><strong>${s.topic} · ${s.level}</strong><br><small>${new Date(s.date).toLocaleString()} · ${duration(s.seconds)}</small></div><b>${correct}/${s.count} (${percent}%)</b><button data-review="${i}">Review</button>${full ? `<button data-delete="${i}">Delete</button>` : ""}</article>`;
      })
      .join("") ||
    '<p class="panel">Complete a quiz to see your results here.</p>'
  );
}
function meter(label, value) {
  return `<p>${label} · ${value}%<progress aria-label="${label}" max="100" value="${value}"></progress></p>`;
}
function progressView(full) {
  if (!records.length)
    return '<p class="panel">Your first quiz will start your progress chart.</p>';
  const recent = records.slice(0, 5).reverse();
  const delta = score(recent.at(-1)).percent - score(recent[0]).percent;
  return (
    `<div class="panel">Latest attempts · oldest first${recent.map((s, i) => meter("Quiz " + (records.length - recent.length + i + 1), score(s).percent)).join("")}${recent.length > 1 ? (delta > 0 ? "+" : "") + delta + " percentage points across these attempts" : "Take another quiz to compare scores."}</div>` +
    (full
      ? '<h2>Accuracy by topic</h2><div class="panel">' +
        topics
          .map((topic) => {
            let total = 0,
              right = 0;
            records.forEach((s) =>
              s.ids.forEach((id, i) => {
                if (lookup(id).category === topic) {
                  total++;
                  if (statusAt(s, i) === "Correct") right++;
                }
              }),
            );
            return total
              ? meter(topic, Math.round((100 * right) / total))
              : "<p>" + topic + " · No answers yet</p>";
          })
          .join("") +
        "</div>"
      : "")
  );
}
function dashboard() {
  const hour = new Date().getHours();
  show(`<section class="hero"><img src="assets/images/study.svg" alt=""><h1>Good ${hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}!</h1><p>Learn. Challenge yourself. Grow.</p><a class="btn" href="#categories">Start Learning ${icon("arrow")}</a></section>
 ${stats()}<div class="row section"><h2>Quiz Categories</h2><a href="#categories">View all →</a></div>${cards()}
 <div class="split"><section class="stack"><div class="row section"><h2>Recent attempts</h2><a href="#history">My Results →</a></div>${historyList()}</section><section><div class="row section"><h2>Learning Progress</h2><a href="#progress">Details →</a></div>${progressView(false)}</section></div>`);
}
function render(page) {
  if (active) {
    if (!confirm("Leave this quiz and discard your answers?")) return;
    clearInterval(interval);
    active = null;
  }
  menu(false);
  document.title = pages[page] + " | Quizora";
  for (const link of get("links").children) {
    if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  switch (page) {
    case "home":
      return dashboard();
    case "practice":
      return configure(subjects.at(-1), false);
    case "categories":
      return show(
        '<div class="row"><h1>Quiz Categories</h1><button class="btn" data-topic="6">Mix all topics</button></div>' +
          cards(),
      );
    case "history":
      return show(
        `<section class="stack"><div class="row"><h1>My Results</h1>${records.length ? '<button id="clear">Clear history</button>' : ""}</div>${historyList(true)}</section>`,
      );
    case "progress":
      return show(
        '<section class="stack"><h1>Learning Progress</h1>' +
          stats() +
          progressView(true) +
          "<h2>Recent attempts</h2>" +
          historyList() +
          "</section>",
      );
    case "settings":
      show(
        `<section class="panel narrow stack"><h1>Settings</h1><label><input type="checkbox" id="default" ${timedDefault ? "checked" : ""}>Start category quizzes in timed mode</label><p>Practice starts untimed. Use the header to change the theme. Results and preferences stay in this browser and do not sync across devices.</p><button class="btn" id="save">Save settings</button></section>`,
      );
      get("save").onclick = () => {
        timedDefault = get("default").checked;
        save("timed", timedDefault);
        notify("Settings applied");
      };
  }
}
document.addEventListener("click", (event) => {
  const el = event.target.closest("a,button");
  if (!el) return;
  if (el.matches('a[href^="#"]') && el.hash) {
    event.preventDefault();
    return render(el.hash.slice(1));
  }
  const data = el.dataset;
  if (data.topic) configure(subjects[data.topic]);
  if (data.review) review(records[data.review]);
  if (
    (data.delete || el.id === "clear") &&
    confirm(data.delete ? "Delete this attempt?" : "Delete all quiz history?")
  ) {
    if (data.delete) records.splice(+data.delete, 1);
    else records = [];
    save("history", records);
    render("history");
    notify("Quiz history updated");
  }
});
render("home");
