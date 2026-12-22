"use client";

import {
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

type Platform = "linux" | "macos" | "windows" | "android" | "ios";

const PLATFORM_ORDER: Platform[] = [
  "linux",
  "macos",
  "windows",
  "android",
  "ios",
];

const PLATFORM_LABELS: Record<Platform, string> = {
  linux: "Linux",
  macos: "macOS",
  windows: "Windows",
  android: "Android",
  ios: "iOS",
};

const SHELL_COMMAND = "curl -fsSL https://ppipac.solta.tech/i | sh";
const WINDOWS_COMMAND = "irm https://ppipac.solta.tech/i.ps1 | iex";
const ANDROID_COMMAND = "curl -LO https://ppipac.solta.tech/dl";
const APK_URL = "https://ppipac.solta.tech/dl";
const WEB_APP_URL = "https://ppipac.solta.tech";

const DESKTOP_NOTES: Partial<Record<Platform, string>> = {
  linux:
    "Downloads the newest desktop release, verifies its sha256 and installs to ~/.local/bin (or $XDG_BIN_HOME). No sudo.",
  macos:
    "Works on Apple silicon and Intel Macs; same verified download, installed to ~/.local/bin. The binary is unsigned — allow it in System Settings → Privacy & Security if Gatekeeper asks.",
  windows:
    "PowerShell. Verifies sha256 and installs to %LOCALAPPDATA%\\ppipac\\desktop, adding it to your user PATH. Unsigned — SmartScreen may warn (More info → Run anyway).",
};

// The userAgentData platform hint is Chromium-only, so keep a UA regex fallback
// for Safari and Firefox. Order matters: Android UAs contain "Linux", and iPad
// Safari reports "MacIntel" with touch support.
function detectPlatform(): Platform {
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const ua = navigator.userAgent || "";
  const hint = (
    nav.userAgentData?.platform ||
    navigator.platform ||
    ""
  ).toLowerCase();

  if (/android/i.test(ua) || hint.includes("android")) return "android";
  if (
    /iphone|ipad|ipod/i.test(ua) ||
    hint === "ios" ||
    (hint.includes("mac") && navigator.maxTouchPoints > 1)
  ) {
    return "ios";
  }
  if (/win/i.test(hint) || /windows/i.test(ua)) return "windows";
  if (/mac/i.test(hint) || /mac os x|macintosh/i.test(ua)) return "macos";
  if (/cros/i.test(hint) || /cros/i.test(ua)) return "linux";
  if (/linux|x11/i.test(hint) || /linux|x11/i.test(ua)) return "linux";
  return "linux";
}

const subscribeNoop = () => () => {};

async function writeClipboard(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(area);
  if (!ok) throw new Error("copy failed");
}

function CopyableCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current !== null) {
        window.clearTimeout(resetTimer.current);
      }
    };
  }, []);

  async function onCopy() {
    try {
      await writeClipboard(command);
      setFailed(false);
      setCopied(true);
      if (resetTimer.current !== null) {
        window.clearTimeout(resetTimer.current);
      }
      resetTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      setFailed(true);
    }
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
      <code className="min-w-0 flex-1 select-all overflow-x-auto whitespace-nowrap rounded-lg border border-line bg-surface px-3.5 py-3 font-mono text-xs text-cream sm:text-sm">
        {command}
      </code>
      <button
        type="button"
        onClick={onCopy}
        aria-live="polite"
        className={`font-display shrink-0 rounded-lg border px-4 py-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/60 ${
          copied
            ? "border-brass/60 bg-brass/10 text-brass"
            : failed
              ? "border-red-400/60 text-red-300"
              : "border-line text-cream hover:border-brass hover:text-brass"
        }`}
      >
        {copied ? "Copied" : failed ? "Copy failed" : "Copy"}
      </button>
    </div>
  );
}

/* Device-adaptive one-line install block for the builds section. Renders the
   Linux command during SSR, then switches to the detected OS after hydration
   via useSyncExternalStore, so server and client markup always match. */
export default function InstallCommand() {
  const detected = useSyncExternalStore(
    subscribeNoop,
    detectPlatform,
    () => null,
  );
  const [selected, setSelected] = useState<Platform | null>(null);
  const active: Platform = selected ?? detected ?? "linux";

  function onTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const index = PLATFORM_ORDER.indexOf(active);
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next =
      PLATFORM_ORDER[
        (index + step + PLATFORM_ORDER.length) % PLATFORM_ORDER.length
      ];
    setSelected(next);
    document.getElementById(`install-tab-${next}`)?.focus();
  }

  const command =
    active === "windows"
      ? WINDOWS_COMMAND
      : active === "android"
        ? ANDROID_COMMAND
        : SHELL_COMMAND;

  return (
    <div className="mt-8 rounded-xl border border-line bg-bg p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-brass">
          One-line install
        </p>
        <div
          role="tablist"
          aria-label="Choose your platform"
          onKeyDown={onTabKeyDown}
          className="flex flex-wrap gap-1 rounded-lg border border-line bg-surface p-1"
        >
          {PLATFORM_ORDER.map((platform) => {
            const isActive = platform === active;
            return (
              <button
                key={platform}
                id={`install-tab-${platform}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="install-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setSelected(platform)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/60 ${
                  isActive
                    ? "bg-brass text-bg"
                    : "text-muted hover:text-cream"
                }`}
              >
                {PLATFORM_LABELS[platform]}
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="install-panel"
        role="tabpanel"
        aria-labelledby={`install-tab-${active}`}
        className="mt-4"
      >
        {active === "ios" ? (
          <>
            <p className="text-sm leading-relaxed text-muted">
              The iOS build is early and not available as a public release yet.
              Use the web app on your iPhone or iPad for now, or grab the
              Android APK on an Android device.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={WEB_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-display inline-flex items-center justify-center rounded-full bg-brass px-5 py-2.5 text-sm font-bold text-bg transition-colors hover:bg-brass-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/60"
              >
                Open the web app ↗
              </a>
              <button
                type="button"
                onClick={() => setSelected("android")}
                className="font-display inline-flex items-center justify-center rounded-full border border-line px-5 py-2.5 text-sm font-bold text-cream transition-colors hover:border-brass hover:text-brass focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/60"
              >
                Android APK
              </button>
            </div>
          </>
        ) : active === "android" ? (
          <>
            <a
              href={APK_URL}
              className="font-display inline-flex items-center justify-center rounded-full bg-brass px-5 py-2.5 text-sm font-bold text-bg transition-colors hover:bg-brass-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/60"
            >
              Download APK
            </a>
            <div className="mt-3">
              <CopyableCommand key={active} command={command} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Install the APK once — the Android app checks the update manifest
              and updates itself from then on. The command above grabs the same
              APK from a terminal.
            </p>
          </>
        ) : (
          <>
            <CopyableCommand key={active} command={command} />
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {DESKTOP_NOTES[active]}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
