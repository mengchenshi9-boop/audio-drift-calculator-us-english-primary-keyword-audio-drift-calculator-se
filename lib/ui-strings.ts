// The site's own interface strings, by key. Words the site's own code writes
// for a visitor (tool labels, states, errors, aria-labels, chrome words) come
// from here — never from a literal in a component. A page passes
// uiStringsFor(language) to its client tools as props; a client component
// never imports lib/site-config.

export type UiStrings = {
  chrome: {
    skip: string;
    menu: string;
    contact: string;
    home: string;
    copyright: string;
  };
  tool: {
    label: string;
    modeClaps: string;
    modeOffset: string;
    modePpm: string;
    modeLabel: string;
    firstClap: string;
    secondClap: string;
    minutes: string;
    offset: string;
    frameRate: string;
    cameraRate: string;
    recorderRate: string;
    hertz: string;
    milliseconds: string;
    minutesUnit: string;
    framesUnit: string;
    calculate: string;
    calculateNotReady: string;
    reset: string;
    sampleTitle: string;
    sampleAction: string;
    undoSample: string;
    sampleNote: string;
    retime: string;
    durationMultiplier: string;
    anchorNote: string;
    clapConvention: string;
    noShift: string;
    noShiftBody: string;
    secondsUnit: string;
    driftPerMinute: string;
    totalDrift: string;
    clockMismatch: string;
    atempo: string;
    shift: string;
    frames: string;
    directionEarlier: string;
    directionLater: string;
    zeroDriftTitle: string;
    zeroDriftBody: string;
    zeroDriftSwitch: string;
    ffmpegTitle: string;
    copy: string;
    copied: string;
    minutesHint: string;
    invalidNumber: string;
    resultLabel: string;
    storedNote: string;
    closingNote: string;
    retimeHelp: string;
    driftHelp: string;
    mismatchHelp: string;
    shiftHelp: string;
  };
  contactForm: {
    email: string;
    emailPlaceholder: string;
    message: string;
    messagePlaceholder: string;
    submit: string;
    sending: string;
    stored: string;
    failed: string;
    retention: string;
  };
};

const en: UiStrings = {
  chrome: {
    skip: "Skip to the calculator",
    menu: "Menu",
    contact: "Contact",
    home: "Audio Drift Calculator",
    copyright: "© Audio Drift Calculator. All rights reserved.",
  },
  tool: {
    label: "Audio drift calculator",
    modeClaps: "Two claps",
    modeOffset: "Fixed offset",
    modePpm: "Clock rates",
    modeLabel: "What you measured",
    firstClap: "First clap offset",
    secondClap: "Second clap offset",
    minutes: "Take length",
    offset: "Measured offset",
    frameRate: "Project frame rate",
    cameraRate: "Camera clock",
    recorderRate: "Recorder clock",
    hertz: "Hz",
    milliseconds: "ms",
    minutesUnit: "min",
    framesUnit: "frames",
    calculate: "Calculate my drift",
    calculateNotReady: "Enter every measurement above",
    reset: "Reset",
    sampleTitle: "Sample: 0 ms at the first clap, +720 ms at the second, 30 minutes apart.",
    sampleAction: "Run this example",
    undoSample: "Restore my measurements",
    sampleNote: "Playback speed: 100.04%",
    retime: "Playback speed",
    durationMultiplier: "Duration multiplier",
    anchorNote: "Your first offset is not 0: first shift the audio by the first offset to anchor the first clap, then apply the playback speed. A speed change alone cannot remove a nonzero first offset.",
    clapConvention: "Convention: a positive offset means the external audio is later than picture.",
    noShift: "No shift needed",
    noShiftBody: "The audio is already in sync — no shift needed.",
    secondsUnit: "s",
    driftPerMinute: "Drift per minute",
    totalDrift: "Total drift over the take",
    clockMismatch: "Clock mismatch",
    atempo: "FFmpeg atempo factor",
    shift: "Shift the audio",
    frames: "In frames at this rate",
    directionEarlier: "earlier",
    directionLater: "later",
    zeroDriftTitle: "The two offsets match",
    zeroDriftBody:
      "Equal offsets mean the audio is not drifting, it sits at one fixed offset. Switch to Fixed offset mode to get the shift instead.",
    zeroDriftSwitch: "Switch to Fixed offset",
    ffmpegTitle: "Apply it with FFmpeg",
    copy: "Copy command",
    copied: "Copied",
    minutesHint: "Take length must be above 0 minutes.",
    invalidNumber: "Enter a number.",
    resultLabel: "Result",
    storedNote: "Your last inputs are kept in this browser only, so a refresh does not lose them.",
    closingNote: "No upload, no account: every number is computed in your browser, and nothing you type leaves this page.",
    retimeHelp: "Set the clip's playback speed to this percentage so it stays in step for the whole take; the duration multiplier shows how much the clip's length changes.",
    driftHelp: "How far the audio falls behind (or runs ahead) each minute.",
    mismatchHelp: "How far the recorded clock sits from the true clock, in parts per million.",
    shiftHelp: "One fixed move; the offset does not grow over the take.",
  },
  contactForm: {
    email: "Your email",
    emailPlaceholder: "you@example.com",
    message: "Message",
    messagePlaceholder: "What happened, what you entered, and what you expected.",
    submit: "Send message",
    sending: "Sending…",
    stored: "Message stored. The owner reads every message and replies by email.",
    failed: "The message could not be stored. Please try again.",
    retention: "Messages are kept only until the owner has read and answered them, then deleted.",
  },
};

const strings: Record<string, UiStrings> = { en };

export function uiStringsFor(language?: string): UiStrings {
  return strings[language ?? "en"] ?? en;
}
