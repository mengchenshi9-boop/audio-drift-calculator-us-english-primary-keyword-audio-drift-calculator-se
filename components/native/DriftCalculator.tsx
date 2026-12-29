"use client";

// The Audio Drift Calculator: three modes, one canonical formula per the plan
// (P29). Everything derives from the drift between the two measured offsets:
//   drift(ms)        = secondOffset - firstOffset
//   driftPerMinute   = drift / minutes
//   retime(%)        = 100 + drift / (minutes * 60000) * 100
//   clockMismatch    = driftPerMinute / 60000 * 1e6  (ppm)
//   atempo           = retime / 100
// Fixed-offset mode: one shift = the measured offset (audio moved that much
// earlier), expressed in milliseconds and in frames at the project rate.
import { useEffect, useState } from "react";
import { ToolFrame, Fields, Field, PrimaryAction } from "@/components/Layout";
import type { UiStrings } from "@/lib/ui-strings";

type Strings = UiStrings["tool"];
type Mode = "claps" | "offset" | "ppm";

const STORE_KEY = "drift-calculator-inputs";
const num = (text: string) => {
  const value = Number(text);
  return text.trim() !== "" && Number.isFinite(value) ? value : null;
};
const fmt = (value: number, digits = 2) => {
  const fixed = value.toFixed(digits);
  // Trim trailing zeros of the fractional part only — never the integer part.
  const trimmed = fixed.includes(".") ? fixed.replace(/0+$/, "").replace(/\.$/, "") : fixed;
  return trimmed === "" || trimmed === "-" ? "0" : trimmed;
};

export default function DriftCalculator({ strings, id }: { strings: Strings; id: string }) {
  const [mode, setMode] = useState<Mode>("claps");
  const [firstOffset, setFirstOffset] = useState("0");
  const [secondOffset, setSecondOffset] = useState("720");
  const [minutes, setMinutes] = useState("30");
  const [offset, setOffset] = useState("0");
  const [frameRate, setFrameRate] = useState("24");
  const [cameraRate, setCameraRate] = useState("48000");
  const [recorderRate, setRecorderRate] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) {
        const s = JSON.parse(saved) as Record<string, string>;
        if (s.mode) setMode(s.mode as Mode);
        setFirstOffset(s.firstOffset ?? "");
        setSecondOffset(s.secondOffset ?? "");
        setMinutes(s.minutes ?? "");
        setOffset(s.offset ?? "");
        setFrameRate(s.frameRate ?? "24");
        setCameraRate(s.cameraRate ?? "48000");
        setRecorderRate(s.recorderRate ?? "");
      }
    } catch { /* first visit or blocked storage */ }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ mode, firstOffset, secondOffset, minutes, offset, frameRate, cameraRate, recorderRate }));
    } catch { /* storage may be unavailable */ }
  }, [mode, firstOffset, secondOffset, minutes, offset, frameRate, cameraRate, recorderRate]);

  const [backup,setBackup] = useState<null | (() => void)>(null);
  const inRange = (value: string, min: number) => num(value) !== null && num(value)! > min;
  const ready =
    mode === "claps"
      ? num(firstOffset) !== null && num(secondOffset) !== null && inRange(minutes, 0)
      : mode === "offset"
        ? num(offset) !== null && inRange(frameRate, 0)
        : inRange(cameraRate, 0) && inRange(recorderRate, 0);

  const drift = num(secondOffset) !== null && num(firstOffset) !== null ? num(secondOffset)! - num(firstOffset)! : null;
  const takeMinutes = num(minutes);
  const takeMs = takeMinutes !== null ? takeMinutes * 60000 : null;
  const driftPerMinute = drift !== null && takeMinutes !== null && takeMinutes > 0 ? drift / takeMinutes : null;
  const retime = drift !== null && takeMs ? 100 + (drift / takeMs) * 100 : null;
  const ppm = driftPerMinute !== null ? (driftPerMinute / 60000) * 1e6 : null;
  const atempo = retime !== null ? retime / 100 : null;
  const durationMultiplier = retime !== null ? (100 / retime) * 100 : null;
  const shiftMs = num(offset);
  const shiftDisplay = shiftMs !== null
    ? Math.abs(shiftMs) >= 1000
      ? `${fmt(Math.abs(shiftMs) / 1000, 9)} ${strings.secondsUnit}`
      : `${fmt(Math.abs(shiftMs), 6)} ${strings.milliseconds}`
    : null;
  const shiftFrames = shiftMs !== null && num(frameRate) ? (shiftMs / 1000) * num(frameRate)! : null;
  const ratePpm = num(cameraRate) !== null && num(recorderRate) !== null && num(cameraRate)! > 0
    ? ((num(recorderRate)! - num(cameraRate)!) / num(cameraRate)!) * 1e6
    : null;
  const rateMsPerMinute = ratePpm !== null ? (ratePpm / 1e6) * 60000 : null;

  const run = () => { setCopied(false); setSubmitted(true); };

  const zeroDrift = mode === "claps" && drift === 0;
  const hasResult = mode === "claps" ? retime !== null && drift !== null : mode === "offset" ? shiftMs !== null : ratePpm !== null;
  const state: "idle" | "error" | "success" = !submitted ? "idle" : !ready ? "error" : hasResult ? "success" : "idle";

  const ffmpeg =
    mode === "claps" && atempo !== null
      ? `ffmpeg -i take.wav -filter:a atempo=${fmt(atempo, 10)} -vn fixed-take.wav`
      : mode === "offset" && shiftMs !== null && shiftMs !== 0
        ? `ffmpeg -i take.wav -af "${Number(offset) > 0 ? `atrim=start=${Math.abs(shiftMs)/1000},asetpts=PTS-STARTPTS` : `adelay=${Math.abs(shiftMs)}:all=1`}" -vn fixed-take.wav`
        : null;

  const copyCommand = async () => {
    if (!ffmpeg) return;
    try {
      await navigator.clipboard.writeText(ffmpeg);
      setCopied(true);
    } catch { /* clipboard unavailable */ }
  };

  const numberField = (label: string, value: string, onChange: (v: string) => void, unit: string, inputId: string, min?: string) => (
    <Field label={label} htmlFor={inputId}>
      <div className="adc-input-wrap">
        <input id={inputId} className="ss-input adc-input" type="number" inputMode="decimal" min={min} step="any"
          value={value} onChange={(event) => onChange(event.target.value)} />
        <span className="adc-unit">{unit}</span>
      </div>
    </Field>
  );

  const input = (
    <div className="adc-controls">
      <fieldset className="adc-modes">
        <legend className="adc-legend">{strings.modeLabel}</legend>
        <div className="adc-mode-row" role="radiogroup" aria-label={strings.modeLabel}>
          {([["claps", strings.modeClaps], ["offset", strings.modeOffset], ["ppm", strings.modePpm]] as const).map(([value, label]) => (
            <label key={value} className="adc-mode" data-checked={mode === value ? "" : undefined}>
              <input type="radio" name="adc-mode" value={value} checked={mode === value}
                onChange={() => { setMode(value); setSubmitted(false); setCopied(false); }} className="adc-mode-input" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {mode === "claps" ? (
        <Fields>
          {numberField(strings.firstClap, firstOffset, setFirstOffset, strings.milliseconds, "start_offset_ms")}
          {numberField(strings.secondClap, secondOffset, setSecondOffset, strings.milliseconds, "end_offset_ms")}
          {numberField(strings.minutes, minutes, setMinutes, strings.minutesUnit, "minutes")}
        </Fields>
      ) : mode === "offset" ? (
        <Fields>
          {numberField(strings.offset, offset, setOffset, strings.milliseconds, "adc-offset", undefined)}
          {numberField(strings.frameRate, frameRate, setFrameRate, strings.framesUnit, "adc-rate")}
        </Fields>
      ) : (
        <Fields>
          {numberField(strings.cameraRate, cameraRate, setCameraRate, strings.hertz, "adc-camera")}
          {numberField(strings.recorderRate, recorderRate, setRecorderRate, strings.hertz, "adc-recorder")}
        </Fields>
      )}
      <PrimaryAction
        type="button"
        data-jtbd-action="Two-clap drift correction"
        className="adc-calculate"
        onClick={run}
      >
        {strings.calculate}
      </PrimaryAction>
      {!ready ? <p className="ss-hint">{strings.calculateNotReady}</p> : null}
      <p className="adc-stored">{strings.storedNote}</p>
    </div>
  );

  const result =
    !submitted ? null
    : submitted && !ready ? (
      <div className="adc-result" data-state="empty" data-tool-output="">
        <h3 className="adc-result-title">{strings.calculate}</h3>
        <p>{strings.calculateNotReady}</p>
      </div>
    )
    : zeroDrift ? (
      <div className="adc-result" data-state="result" data-tool-output="">
        <h3 className="adc-result-title">{strings.zeroDriftTitle}</h3>
        <p>{strings.zeroDriftBody}</p>
        <button type="button" className="ss-secondary adc-switch" onClick={() => { setOffset(firstOffset); setMode("offset"); setSubmitted(false); }}>{strings.zeroDriftSwitch}</button>
      </div>
    ) : mode === "claps" && retime !== null ? (
      <div className="adc-result" data-state="result" data-tool-output="">
        <div className="adc-hero-figure">
          <span className="adc-figure-value">{fmt(retime, 4)}%</span>
          <span className="adc-figure-label">{strings.retime}</span>
        </div>
        <dl className="adc-readouts">
          <div><dt>{strings.driftPerMinute}</dt><dd>{fmt(driftPerMinute!, 2)} {strings.milliseconds}</dd></div>
          <div><dt>{strings.totalDrift}</dt><dd>{fmt(drift!, 6)} {strings.milliseconds}</dd></div>
          <div><dt>{strings.clockMismatch}</dt><dd>{fmt(ppm!, 1)} ppm</dd></div>
          <div><dt>{strings.atempo}</dt><dd>{fmt(atempo!, 10)}</dd></div>
          <div><dt>{strings.durationMultiplier}</dt><dd>{fmt(durationMultiplier!, 4)}%</dd></div>
        </dl>
        <p className="adc-help">{strings.clapConvention}</p>
        {num(firstOffset) !== 0 ? <p className="adc-help">{strings.anchorNote}</p> : null}
        <p className="adc-help">{strings.retimeHelp}</p>
        {ffmpeg ? (
          <div className="adc-ffmpeg">
            <h4>{strings.ffmpegTitle}</h4>
            <code className="adc-command">{ffmpeg}</code>
            <button type="button" className="ss-secondary adc-copy" onClick={copyCommand}>{copied ? strings.copied : strings.copy}</button>
          </div>
        ) : null}
      </div>
    ) : mode === "offset" && shiftMs === 0 ? (
      <div className="adc-result" data-state="result" data-tool-output="">
        <h3 className="adc-result-title">{strings.noShift}</h3>
        <p>{strings.noShiftBody}</p>
      </div>
    ) : mode === "offset" && shiftMs !== null ? (
      <div className="adc-result" data-state="result" data-tool-output="">
        <div className="adc-hero-figure">
          <span className="adc-figure-value">{shiftDisplay} {shiftMs > 0 ? strings.directionEarlier : strings.directionLater}</span>
          <span className="adc-figure-label">{strings.shift}</span>
        </div>
        <dl className="adc-readouts">
          <div><dt>{strings.frames}</dt><dd>{fmt(Math.abs(shiftFrames!), 2)} {strings.framesUnit}</dd></div>
        </dl>
        <p className="adc-help">{strings.shiftHelp}</p>
      </div>
    ) : ratePpm !== null ? (
      <div className="adc-result" data-state="result" data-tool-output="">
        <div className="adc-hero-figure">
          <span className="adc-figure-value">{fmt(ratePpm, 0)} ppm</span>
          <span className="adc-figure-label">{strings.clockMismatch}</span>
        </div>
        <dl className="adc-readouts">
          <div><dt>{strings.driftPerMinute}</dt><dd>{fmt(rateMsPerMinute!, 2)} {strings.milliseconds}</dd></div>
          <div><dt>{strings.totalDrift}</dt><dd>{fmt(rateMsPerMinute! * 60, 2)} {strings.milliseconds} / 1 h</dd></div>
        </dl>
        <p className="adc-help">{strings.mismatchHelp}</p>
      </div>
    ) : null;

  return (
    <div data-capability="drift-fix" data-operation="drift-fix" data-state={state} data-tool-output={result !== null ? "" : undefined}>
    <ToolFrame id={id} label={strings.label} input={input} result={result} state={state === "error" ? "error" : state} error={submitted && !ready ? "invalid_input" : undefined} className="adc-frame">
      <p className="adc-sample-row" data-shipsite-sample="">
        <span className="adc-sample-title">{strings.sampleTitle}</span>
        <button type="button" className="ss-secondary" data-demo-sample=""
          onClick={() => { if (backup) {backup(); setBackup(null); setSubmitted(false); setCopied(false); return;}
            setBackup(() => () => {setMode(mode); setFirstOffset(firstOffset); setSecondOffset(secondOffset); setMinutes(minutes);});
            setMode("claps"); setFirstOffset("0"); setSecondOffset("720"); setMinutes("30"); setSubmitted(true); setCopied(false); }}>
          {backup ? strings.undoSample : strings.sampleAction}
        </button>
        <span className="adc-sample-note">{strings.sampleNote}</span>
      </p>
    </ToolFrame>
    </div>
  );
}
