let interval;
function duration(seconds) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
function startClock(session) {
  clearInterval(interval);
  if (!session.timed) return;
  session.deadline = session.start + session.count * 30000;
  interval = setInterval(tick, 200);
  tick();
}
function tick() {
  if (!active?.timed) return;
  const left = Math.ceil((active.deadline - Date.now()) / 1000);
  if (left <= 0) return finish(true);
  const timer = document.querySelector("#timer");
  timer.textContent = duration(left);
  if (left <= 30) {
    timer.className = "low";
    if (!active.warned) {
      notify("30 seconds or less remaining");
      active.warned = true;
    }
  }
}
