// Regression expectations for the Audio Drift Calculator's displayed numbers.
// Mirrors the component's own formulas (components/native/DriftCalculator.tsx).
// Run: node scripts/drift-regression.mjs
const fmt = (value, digits) => {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  const fixed = Math.abs(value).toFixed(digits);
  const trimmed = fixed.includes(".")
    ? fixed.replace(/0+$/, "").replace(/\.$/, "")
    : fixed;
  return (value < 0 ? "-" : "") + (trimmed === "" || trimmed === "-" ? "0" : trimmed);
};

let failures = 0;
const check = (name, actual, expected) => {
  if (actual !== expected) { failures++; console.log(`FAIL ${name}: got ${JSON.stringify(actual)}, want ${JSON.stringify(expected)}`); }
  else console.log(`ok   ${name} = ${JSON.stringify(actual)}`);
};

// fmt root-cause: integer trailing zeros survive; fractional zeros trimmed.
check("fmt(600,0)", fmt(600, 0), "600");
check("fmt(2000,2)", fmt(2000, 2), "2000");
check("fmt(100.1,4)", fmt(100.1, 4), "100.1");
check("fmt(99.9001,4)", fmt(99.9001, 4), "99.9001");

const claps = (firstOffset, secondOffset, minutes) => {
  const drift = secondOffset - firstOffset;
  const takeMs = minutes * 60000;
  const perMinute = drift / minutes;
  const retime = 100 + (drift / takeMs) * 100;
  return {
    drift, perMinute, retime,
    ppm: (perMinute / 60000) * 1e6,
    atempo: retime / 100,
    durationMultiplier: (100 / retime) * 100,
  };
};

// Owner's live test: 0 / 600 ms / 10 min.
{
  const r = claps(0, 600, 10);
  check("claps 0/600/10min playback speed", `${fmt(r.retime, 4)}%`, "100.1%");
  check("claps 0/600/10min ms/min", `${fmt(r.perMinute, 2)} ms/min`, "60 ms/min");
  check("claps 0/600/10min ppm", fmt(r.ppm, 0), "1000");
  check("claps 0/600/10min atempo", fmt(r.atempo, 4), "1.001");
  check("claps 0/600/10min total drift", `${fmt(r.drift, 2)} ms`, "600 ms");
  check("claps 0/600/10min duration multiplier", `${fmt(r.durationMultiplier, 4)}%`, "99.9001%");
}
// Mirror test: 0 / -600 ms / 10 min.
{
  const r = claps(0, -600, 10);
  check("claps 0/-600/10min playback speed", `${fmt(r.retime, 4)}%`, "99.9%");
  check("claps 0/-600/10min total drift", `${fmt(r.drift, 2)} ms later`, "-600 ms later");
}
// Zero drift.
{
  const r = claps(250, 250, 10);
  check("zero drift total", r.drift, 0);
}

// Fixed-offset mode: adaptive units, frames = ms/1000 * fps.
const shiftDisplay = (shiftMs) =>
  Math.abs(shiftMs) >= 1000
    ? `${fmt(Math.abs(shiftMs) / 1000, 3)} s`
    : `${fmt(Math.abs(shiftMs), 0)} ms`;
const shiftFrames = (shiftMs, fps) => (shiftMs / 1000) * fps;
check("offset +2000 display", `${shiftDisplay(2000)} earlier`, "2 s earlier");
check("offset +2000 frames @24fps", fmt(shiftFrames(2000, 24), 2), "48");
check("offset -2000 display", `${shiftDisplay(-2000)} later`, "2 s later");
check("offset -2000 frames @24fps", fmt(shiftFrames(-2000, 24), 2), "-48");
check("offset -600 display", `${shiftDisplay(-600)} later`, "600 ms later");
check("offset 250 display", `${shiftDisplay(250)} earlier`, "250 ms earlier");

if (failures > 0) { console.log(`\n${failures} failure(s)`); process.exit(1); }
console.log("\nAll drift-calculator regressions pass.");
