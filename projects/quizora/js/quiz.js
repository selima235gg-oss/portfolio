let active;
function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function select(label, id, items, value) {
  return `<label class="field">${label}<select id="${id}">${items.map((x) => `<option ${x === value ? "selected" : ""}>${x}</option>`).join("")}</select></label>`;
}
function configure(
  topic = topics[0],
  timed = timedDefault,
  level = levels[0],
  count = 10,
) {
  show(
    `<section class="panel narrow stack"><h1>Set up your quiz</h1>${select("Category", "topic", subjects, topic)}${select("Difficulty", "level", levels, level)}${select("Questions", "count", [5, 10, 15], count)}<p id="available" role="status"></p><label><input id="timed" type="checkbox" ${timed ? "checked" : ""}>Timed · 30 seconds per question</label><button class="btn" id="start">Start quiz →</button></section>`,
  );
  let pool;
  function update() {
    pool = bank.filter(
      (q) =>
        (get("topic").value === subjects.at(-1) ||
          q.category === get("topic").value) &&
        (get("level").selectedIndex === 0 ||
          q.difficulty === get("level").value),
    );
    for (const o of get("count").options) o.disabled = +o.value > pool.length;
    if (+get("count").value > pool.length) get("count").value = "5";
    get("start").disabled = pool.length < 5;
    get("available").textContent =
      pool.length +
      " questions available." +
      (pool.length < 5
        ? " Select All topics or All levels for at least five."
        : "");
  }
  get("topic").onchange = get("level").onchange = update;
  update();
  get("start").onclick = () => {
    const count = +get("count").value;
    if (count > pool.length || active) return;
    const questions = shuffle(pool).slice(0, count);
    active = {
      topic: get("topic").value,
      level: get("level").value,
      count,
      timed: get("timed").checked,
      ids: questions.map((q) => q.id),
      choices: questions.map((q) => shuffle(q.options)),
      answers: Array(count).fill(null),
      start: Date.now(),
    };
    question(0);
    startClock(active);
    notify("Quiz started");
  };
}
const lookup = (id) => bank.find((q) => q.id === id);
function question(i) {
  const s = active,
    q = lookup(s.ids[i]);
  show(`<section class="panel narrow stack"><div class="row"><strong>${q.category} · ${q.difficulty}</strong><strong id="timer" role="timer">Untimed</strong></div>
 <div>Question ${i + 1} of ${s.count}</div><progress aria-label="Question position" max="${s.count}" value="${i + 1}"></progress>
 <h2 id="prompt">${escapeText(q.text)}</h2>
 <div role="radiogroup" aria-labelledby="prompt" class="stack">${s.choices[i].map((answer, j) => `<label><input type="radio" name="answer" value="${j}" ${answer === s.answers[i] ? "checked" : ""}>${escapeText(answer)}</label>`).join("")}</div>
 <div class="row"><button id="prev" ${i ? "" : "disabled"}>← Previous</button><button class="btn" id="next" ${i === s.count - 1 ? "disabled" : ""}>Next →</button></div>
 <div id="steps" class="row"></div><div class="row"><small id="remaining"></small><button class="btn secondary" id="submit">Submit quiz</button></div></section>`);
  function steps() {
    get("steps").innerHTML = s.answers
      .map(
        (a, j) =>
          `<button class="jump ${a ? "done" : ""}" data-step="${j}" aria-label="Question ${j + 1}, ${a ? "answered" : "unanswered"}" ${j === i ? 'aria-current="step"' : ""}>${j + 1}${a ? " ✓" : ""}</button>`,
      )
      .join("");
    get("remaining").textContent =
      s.answers.filter((a) => !a).length + " unanswered";
  }
  steps();
  document.querySelectorAll("[name=answer]").forEach(
    (input) =>
      (input.onchange = () => {
        if (s.timed && Date.now() >= s.deadline) return finish(true);
        s.answers[i] = s.choices[i][input.value];
        steps();
      }),
  );
  get("steps").onclick = (e) => {
    if (e.target.dataset.step) question(+e.target.dataset.step);
  };
  get("prev").onclick = () => question(i - 1);
  get("next").onclick = () => question(i + 1);
  get("submit").onclick = () => finish(false);
  if (s.deadline) tick();
}
function statusAt(s, i) {
  return !s.answers[i]
    ? "Unanswered"
    : s.answers[i] === lookup(s.ids[i]).correct
      ? "Correct"
      : "Incorrect";
}
function score(s) {
  const correct = s.ids.filter((id, i) => statusAt(s, i) === "Correct").length;
  return {
    correct,
    percent: Math.round((100 * correct) / s.count),
    blank: s.answers.filter((a) => !a).length,
  };
}
function finish(expired) {
  const s = active;
  if (!s) return;
  const blank = score(s).blank;
  if (!expired && blank && !confirm(blank + " unanswered. Submit anyway?"))
    return;
  active = null;
  clearInterval(interval);
  const date = Date.now();
  expired = expired || date >= s.deadline;
  const { topic, level, count, timed, ids, answers } = s;
  const record = {
    topic,
    level,
    count,
    timed,
    ids,
    answers,
    date,
    seconds: Math.max(
      0,
      Math.floor((Math.min(date, s.deadline ?? date) - s.start) / 1000),
    ),
  };
  records.unshift(record);
  save("history", records);
  results(record, expired);
  notify(expired ? "Time expired · Quiz submitted" : "Quiz submitted");
}
function results(s, expired = false) {
  const { correct, percent, blank } = score(s);
  show(`<section class="narrow panel center stack"><h1>${expired ? "Time expired" : "Quiz complete"}</h1><p>${s.topic} · ${s.level}</p><div class="ring" style="--score:${percent}%"><b>${percent}%</b></div>
 <h2>${correct} / ${s.count} · ${percent >= 80 ? "Great work!" : "Keep practicing!"}</h2>
 <p>${correct} correct · ${s.count - correct - blank} incorrect · ${blank} unanswered · ${duration(s.seconds)}</p>
 <div class="row"><button class="btn" id="review">Review answers</button><button id="retry">Try again</button><a href="#home">Return to dashboard</a></div></section>`);
  get("retry").onclick = () => configure(s.topic, s.timed, s.level, s.count);
  get("review").onclick = () => review(s);
}
function review(s) {
  show(
    `<section class="narrow stack"><div class="row"><h1>Answer review</h1><button id="back">View score</button></div>${select("Show", "filter", ["All questions", "Correct", "Incorrect", "Unanswered"])}<div class="stack" id="answers"></div></section>`,
  );
  get("back").onclick = () => results(s);
  get("filter").onchange = () => {
    get("answers").innerHTML =
      s.ids
        .map((id, i) => {
          const q = lookup(id),
            status = statusAt(s, i);
          if (get("filter").selectedIndex && get("filter").value !== status)
            return "";
          return `<article class="panel"><strong class="${status}">${{ Correct: "✓", Incorrect: "✗", Unanswered: "○" }[status]} ${status}</strong><h3>${i + 1}. ${escapeText(q.text)}</h3>Your answer — ${escapeText(s.answers[i] ?? "No answer")}<br>Correct answer — ${escapeText(q.correct)}<p>${escapeText(q.explanation)}</p></article>`;
        })
        .join("") || "No matching questions.";
  };
  get("filter").onchange();
}
