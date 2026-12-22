import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import ChatDemo from "@/components/ChatDemo";
// Every one of the pal's stops is anchored to an element on this page, so he
// lives here rather than in the root layout — other routes have nothing for
// him to point at.
import { PalCompanion, ScrollPal } from "clip-pal";
import { PAL_LINES, WATCH_LINES } from "@/lib/pal-lines";
import { IDLE_LINES, STOPS } from "@/lib/pal-stops";
import FeedbackForm from "@/components/FeedbackForm";
import InstallCommand from "@/components/InstallCommand";
import { structuredData } from "@/lib/structured-data";

// The same page is reachable on several hosts (the custom domain plus the
// .vercel.app aliases). Without this, each host looks like a separate copy and
// Google picks one of them for us.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/* ---------- small building blocks ---------- */

/* tiny brass line icons – primitives only, no icon font */
function FeatureIcon({ kind }: { kind: string }) {
  const s = {
    stroke: "#D9A441",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
  };
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
      {kind === "lock" && (
        <>
          <rect x="5" y="10.5" width="14" height="9" rx="2" {...s} />
          <path d="M8 10.5 V7.5 a4 4 0 0 1 8 0 v3" {...s} />
          <circle cx="12" cy="15" r="1.3" fill="#D9A441" />
        </>
      )}
      {kind === "code" && (
        <>
          <path d="M8.5 7 L4 12 L8.5 17" {...s} />
          <path d="M15.5 7 L20 12 L15.5 17" {...s} />
        </>
      )}
      {kind === "free" && (
        <>
          <circle cx="12" cy="12" r="8.5" {...s} />
          <path d="M15.5 8.5 L8.5 15.5" {...s} />
        </>
      )}
      {kind === "spaces" && (
        <>
          <circle cx="8.5" cy="9" r="3.2" {...s} />
          <circle cx="15.5" cy="9" r="3.2" {...s} />
          <circle cx="12" cy="15.5" r="3.2" {...s} />
        </>
      )}
      {kind === "home" && (
        <>
          <path d="M4.5 11 L12 4.5 L19.5 11" {...s} />
          <path d="M6.5 10 V19 h11 V10" {...s} />
        </>
      )}
      {kind === "nophone" && (
        <>
          <rect x="7.5" y="4" width="9" height="16" rx="2" {...s} />
          <path d="M4.5 4.5 L19.5 19.5" {...s} />
        </>
      )}
    </svg>
  );
}

function Feature({
  icon,
  title,
  say,
  emote,
  children,
}: {
  icon: string;
  title: string;
  /** what the pal says when the card is hovered */
  say: string;
  emote: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-xl border border-line bg-surface p-6 transition-colors hover:border-brass/40"
      data-pal-say={say}
      data-pal-emote={emote}
    >
      <FeatureIcon kind={icon} />
      <h3 className="font-display mt-4 text-lg font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{children}</p>
    </div>
  );
}

/* A Gem-type paperclip — the everyday kind — drawn as one continuous wire.
   The proportions are what sell it: the outer arm runs down the side into a
   wide bottom U, back up, then a *tighter* top loop that folds inward and
   ends in a short free arm down the middle. Equal loops read as a bracket
   instead of a clip. */
function Paperclip({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 92"
      aria-hidden="true"
      className={`pointer-events-none absolute drop-shadow-[0_2px_3px_rgba(0,0,0,0.55)] ${className}`}
      fill="none"
    >
      <path
        d="M4 24 V70 A12 12 0 0 0 28 70 V18 A6 6 0 0 0 16 18 V58"
        stroke="#D9A441"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Clipping({
  href,
  source,
  title,
  tiltDeg,
  say,
  emote,
}: {
  href: string;
  source: string;
  title: React.ReactNode;
  /** Card tilt. Positive rotates clockwise, which lifts the left edge. */
  tiltDeg: number;
  /** what the pal says when the clipping is hovered */
  say: string;
  emote: string;
}) {
  // A single clip goes on whichever corner the tilt has raised — a clip on the
  // low side would read as sliding off. Deriving it from the angle keeps the
  // two from drifting apart when a tilt is tweaked.
  const higherSide = tiltDeg > 0 ? "left" : "right";

  // Pivot the card about the point the clip grips, so hovering swings the card
  // straight while the clip itself stays put — the way a clipped note behaves.
  // The clip is h-12 (3rem) tall and the artwork is 32:92, so it is ~1.04rem
  // wide; half of that past its left-3/right-3 inset puts its centre at
  // ~1.27rem, and it grips just inside the top edge.
  const pivotX = higherSide === "left" ? "1.27rem" : "calc(100% - 1.27rem)";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      /* The tilt rides on a custom property rather than an inline transform,
         so the hover class can still flatten the card — an inline style would
         always win over it. */
      style={
        {
          "--tilt": `${tiltDeg}deg`,
          transformOrigin: `${pivotX} 0.25rem`,
        } as React.CSSProperties
      }
      /* pt only has to clear the part of the clip that overlaps the card */
      className="relative block rounded-lg border border-line bg-surface-2 px-5 pb-4 pt-6 shadow-lg transition-all [rotate:var(--tilt)] hover:border-brass/40 hover:[rotate:0deg]"
      data-pal-say={say}
      data-pal-emote={emote}
    >
      {/* Roughly half the clip sits above the edge and half grips the card —
          hang it higher and it stops looking attached to anything. */}
      <Paperclip
        className={
          higherSide === "left"
            ? "-top-7 left-3 h-12 -scale-x-100"
            : "-top-7 right-3 h-12"
        }
      />
      <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
        {source}
      </p>
      <p className="font-display mt-1 font-bold leading-snug">{title}</p>
    </a>
  );
}

/* One row in the build list. Real files, real links — nothing here is a
   placeholder while the beta is public. */
function BuildLink({
  href,
  label,
  note,
}: {
  href: string;
  label: string;
  note: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start justify-between gap-4 rounded-lg border border-line bg-bg px-4 py-3.5 transition-colors hover:border-brass/40"
    >
      <span className="min-w-0">
        <span className="font-display block text-sm font-bold text-cream transition-colors group-hover:text-brass">
          {label}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted">
          {note}
        </span>
      </span>
      <span aria-hidden className="text-brass">↗</span>
    </a>
  );
}

/* ---------- page ---------- */

export default function Home() {
  return (
    <main className="flex-1">
      {/* What the page means, in the form crawlers parse. Not visible, and
          deliberately says only what the copy below already says. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* nav */}
      <header className="mx-auto flex content-col items-center justify-between px-6 py-5">
        <Logo size={34} textClass="text-xl" />
        <nav className="hidden items-center gap-6 text-sm text-muted md:flex lg:gap-8">
          <a href="#features" className="transition-colors hover:text-cream">Features</a>
          <a href="#why" className="transition-colors hover:text-cream">Why</a>
          <a href="#opensource" className="transition-colors hover:text-cream">Source</a>
          <a href="#builds" className="transition-colors hover:text-cream">Builds</a>
          <a href="#feedback" className="transition-colors hover:text-cream">Feedback</a>
          <a
            href="https://www.npmjs.com/package/clip-pal"
            rel="noopener noreferrer"
            className="transition-colors hover:text-cream"
            data-pal-say="that's my page. i'm on npm. i have a version number and everything."
            data-pal-emote="bow"
          >
            clip-pal ↗
          </a>
        </nav>
        <a
          href="https://github.com/clipspace/clipspace-web"
          className="rounded-full border border-line px-4 py-2 text-sm text-cream transition-colors hover:border-brass hover:text-brass"
          data-pal-say="go on, star it. i count them."
          data-pal-emote="wave"
        >
          GitHub ↗
        </a>
      </header>

      {/* hero */}
      <section id="hero">
        <div className="mx-auto grid content-col items-center gap-14 px-6 pb-24 pt-14 md:grid-cols-2 md:pt-20">
          <div data-reveal className="min-w-0">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-brass">
              open beta · shipping as ppipac
            </p>
            <h1 className="font-display mt-6 text-5xl font-bold leading-[1.05] md:text-6xl">
              Your space.
              <br />
              Your people.
              <br />
              <span id="pal-hero-anchor" className="text-brass">Your keys.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
              ClipSpace is a social network that belongs to the people on it.
              The first build ships as{" "}
              <a
                href="https://github.com/clipspace/ppipac"
                rel="noopener noreferrer"
                className="text-cream underline decoration-brass/50 underline-offset-4 hover:text-brass"
              >
                ppipac
              </a>
              : free, source-available, self-hosted, and encrypted at rest with a
              key derived from your password. End-to-end encryption between
              people is planned, not shipped.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#builds"
                className="font-display rounded-full bg-brass px-6 py-3 font-bold text-bg transition-colors hover:bg-brass-soft"
              >
                Get the beta
              </a>
              <a
                href="#features"
                className="font-display rounded-full border border-line px-6 py-3 font-bold text-cream transition-colors hover:border-brass hover:text-brass"
              >
                See how it works
              </a>
            </div>
            <p className="mt-6 text-xs text-muted">
              held together by a paperclip, not a corporation 🖇️
            </p>
          </div>

          {/* mock chat card */}
          <div data-reveal className="min-w-0">
            <div
              className="animate-float rounded-2xl border border-line bg-surface p-5"
              data-pal-say="that's bro. nice guy. i can't read what he's saying either."
              data-pal-emote="look"
            >
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div className="flex items-center gap-3">
                  <div className="font-display flex h-8 w-8 items-center justify-center rounded-full border border-brass/40 bg-brass/15 text-sm font-bold text-brass">
                    b
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold">bro</p>
                    <p className="text-xs text-muted">online · encrypted at rest</p>
                  </div>
                </div>
                <span className="rounded-full border border-brass/40 px-2.5 py-1 text-xs font-medium text-brass">
                  ppipac beta
                </span>
              </div>
              <ChatDemo />
            </div>
          </div>
        </div>
      </section>

      {/* features */}
      <section id="features" className="mx-auto content-col px-6 py-20">
        <h2 className="font-display text-center text-3xl font-bold md:text-4xl" data-reveal>
          <span id="pal-features-anchor">
            Everything a social network should be.
            <br />
            <span className="text-muted">Nothing it shouldn&apos;t.</span>
          </span>
        </h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-reveal-stagger>
          <Feature icon="lock" title="Encrypted at rest" say="encrypted at rest. e2ee is the goal, not the claim. i don't lie about locks." emote="key">
            Your vault is encrypted with a key derived from your password. The
            server can read messages while the vault is unlocked; end-to-end
            encryption between people is planned, not shipped.
          </Feature>
          <Feature icon="code" title="Source-available" say="every line is public. even the embarrassing ones." emote="unbend">
            All of it: clients, server, crypto. You don&apos;t have to trust
            us. Read the code, or find someone who did.
          </Feature>
          <Feature icon="free" title="Free forever" say="free. as in no card, no tier, no catch." emote="nod">
            No ads, no premium tiers for privacy, no selling your attention.
            Privacy is the default, not a subscription.
          </Feature>
          <Feature icon="spaces" title="Spaces &amp; a lobby" say="one lobby, everyone on the box. and 1:1 by username." emote="heart">
            Small circles of real people instead of an algorithmic firehose. The
            shipping build has a server-local ppipac lobby, and you can open a
            private 1:1 room with anyone by username.
          </Feature>
          <Feature icon="home" title="Self-hostable" say="run it on your own box. i'll move in." emote="hop">
            Run your own server for your friends, family or community, or
            just join one you trust. Your data lives where you say.
          </Feature>
          <Feature icon="nophone" title="No phone number" say="no number, no real name. be whoever." emote="question">
            Sign up without a phone number or real name. Who you are on
            ClipSpace is up to you.
          </Feature>
        </div>
      </section>

      {/* why */}
      <section id="why" className="border-y border-line bg-surface">
        <div className="mx-auto grid content-col items-center gap-10 px-6 py-20 md:grid-cols-[auto_1fr] min-[1600px]:grid-cols-2 min-[1600px]:gap-16">
          {/* the clip pal keeps you company here up to 1600px; on wide
              desktops the walking guide passes through instead */}
          <div className="mx-auto md:mx-0 min-[1600px]:hidden" data-reveal>
            <PalCompanion width={90} lines={PAL_LINES} watchLines={WATCH_LINES} />
          </div>
          <div data-reveal>
            <h2 id="pal-why-anchor" className="font-display text-3xl font-bold md:text-4xl">
              Remember when software was on <em>your</em> side?
            </h2>
            <p className="mt-5 max-w-2xl leading-relaxed text-muted">
              Somewhere along the way, social networks stopped working{" "}
              <em>for</em> the people on them and started working{" "}
              <em>on</em> the people on them. Feeds got angrier, ads got
              creepier, and everything you typed became someone else&apos;s
              asset.
            </p>
            <p className="mt-4 max-w-2xl leading-relaxed text-muted">
              ClipSpace is our way back: the earnest, slightly dorky
              helpfulness of 90s software with the cryptography of 2026. It
              looks like you&apos;re trying to talk to your friends in
              private. We can help with that.
            </p>
          </div>
          {/* wide screens only: a stack of real press clippings — other
              people saying the same thing, held together by the clip */}
          {/* capped: on a very wide column the corner clips end up stranded
              at opposite ends of a card that no longer looks like a clipping */}
          <div className="hidden max-w-sm min-[1600px]:block" data-reveal>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              don&apos;t just take our word for it
            </p>
            {/* extra top gap so the first clip has air to hang in */}
            <div className="mt-8 space-y-6">
              <Clipping
                href="https://jacobin.com/2025/10/internet-enshittification-antitrust-tech-doctorow"
                source="Jacobin"
                tiltDeg={-1}
                say="enshittification. their word, not mine. accurate though."
                emote="shake"
                title={<>How to save the internet from &ldquo;enshittification&rdquo;</>}
              />
              <Clipping
                href="https://www.vice.com/en/article/targeted-advertising-is-ruining-the-internet-and-breaking-the-world/"
                source="VICE"
                tiltDeg={1.2}
                say="targeted ads. they target. we don't. that's the whole difference."
                emote="look"
                title="Targeted advertising is ruining the internet and breaking the world"
              />
              <Clipping
                href="https://privacyinternational.org/long-read/2967/ad-supported-internet-broken-inefficient-and-privacy-nightmare-lets-fix-it"
                source="Privacy International"
                tiltDeg={-0.6}
                say="i hold these up so you don't have to take our word for it."
                emote="lean"
                title="The ad-supported internet is broken, inefficient and a privacy nightmare"
              />
            </div>
          </div>
        </div>
      </section>

      {/* source-available */}
      <section id="opensource" className="mx-auto content-col px-6 py-20">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div data-reveal>
            <h2 className="font-display text-3xl font-bold md:text-4xl">
              Built in the open.
            </h2>
            <p className="mt-5 leading-relaxed text-muted">
              ClipSpace is the public promise. The build that ships it,{" "}
              <a
                href="https://github.com/clipspace/ppipac"
                rel="noopener noreferrer"
                className="text-cream underline decoration-brass/50 underline-offset-4 hover:text-brass"
              >
                ppipac
              </a>
              , is developed in the open too: a Rust server, Next.js web app,
              iced desktop client, Android app, an early iOS client and bridges
              for eight networks. It is source-available under FSL-1.1-Apache-2.0
              (each release becomes Apache-2.0 two years later), except the
              WhatsApp bridge under AGPL-3.0-or-later. Read the code, open issues,
              send patches, or use it under the licence terms.
            </p>
            <a
              href="https://github.com/clipspace/ppipac"
              className="font-display mt-8 inline-block rounded-full border border-line px-6 py-3 font-bold transition-colors hover:border-brass hover:text-brass"
              data-pal-say="stars keep the lights on. metaphorically. we have no lights."
              data-pal-emote="bow"
            >
              Star ppipac on GitHub ↗
            </a>
            {/* the mascot is a package of his own — still the friendliest
                thing from this project to put on your site */}
            <div
              className="mt-10 rounded-xl border border-line bg-surface p-5"
              data-pal-say="that's me. i'm on npm. very portable, very bendy."
              data-pal-emote="backflip"
            >
              <p className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-brass">
                take clip pal with you
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                The paperclip walking around this page is an open-source React
                component. He&apos;s not the only thing you can install from
                this project anymore — but he&apos;s the friendliest. Drop him
                on your own site: every emote, the speech bubble, the
                scroll-along walk.
              </p>
              <p className="mt-3 font-mono text-sm">
                <span className="text-brass">$</span> npm i clip-pal
              </p>
              <p className="mt-3 text-xs text-muted">
                <a
                  href="https://www.npmjs.com/package/clip-pal"
                  rel="noopener noreferrer"
                  className="hover:text-brass hover:underline"
                >
                  npm ↗
                </a>
                {" · "}
                <a
                  href="https://github.com/clipspace/clip-pal"
                  rel="noopener noreferrer"
                  className="hover:text-brass hover:underline"
                >
                  GitHub ↗
                </a>
                {" · "}MIT
              </p>
            </div>
          </div>
          <div
            id="pal-open-anchor"
            className="rounded-xl border border-line bg-surface p-6 font-mono text-sm leading-relaxed"
            data-reveal
            data-pal-say="cargo and npm. odd couple. works, though."
            data-pal-emote="spin"
          >
            <p className="text-muted"># the build that ships today</p>
            <p className="mt-2">
              <span className="text-brass">$</span> git clone
              github.com/clipspace/ppipac
            </p>
            <p>
              <span className="text-brass">$</span> cd ppipac
            </p>
            <p>
              <span className="text-brass">$</span> npm install &amp;&amp; npm run
              build
            </p>
            <p>
              <span className="text-brass">$</span> cargo run -p ppipac-server
            </p>
            <p className="mt-2 text-muted">
              # first run asks for a domain, an owner
              <br />
              # and a user limit. then you&apos;re up. 🖇️
            </p>
            <p className="mt-3 text-xs">
              <a
                href="https://github.com/clipspace/ppipac/blob/beta/docs/API.md"
                rel="noopener noreferrer"
                className="text-brass hover:underline"
              >
                API &amp; self-hosting docs ↗
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* builds & updates — the honest bridge from the promise to the
          installable beta */}
      <section id="builds" className="border-t border-line bg-surface">
        <div className="mx-auto content-col px-6 py-20">
          <div className="grid gap-12 md:grid-cols-[1.1fr_1fr] md:items-start">
            <div data-reveal>
              <p className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-brass">
                ppipac open beta · FSL-1.1-Apache-2.0
              </p>
              <h2 className="font-display mt-4 text-3xl font-bold md:text-4xl">
                <span id="pal-builds-anchor">Get the beta.</span>
              </h2>
              <p className="mt-5 max-w-xl leading-relaxed text-muted">
                ClipSpace is the promise; ppipac is what you can install
                today. One self-hosted Rust server; web, desktop, Android and
                an early iOS client; and bridges to WhatsApp, Telegram,
                Discord, Slack, Matrix, Instagram and Facebook, plus SMS
                through an Android phone. No ads, no tracking, no phone number
                required.
              </p>

              <InstallCommand />

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="https://ppipac.solta.tech/downloads/ppipac-mobile-latest.apk"
                  className="font-display rounded-full bg-brass px-6 py-3 font-bold text-bg transition-colors hover:bg-brass-soft"
                  data-pal-say="android first. download me a phone to put it on."
                  data-pal-emote="hop"
                >
                  Download for Android
                </a>
                <a
                  href="https://ppipac.solta.tech"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-display rounded-full border border-line px-6 py-3 font-bold text-cream transition-colors hover:border-brass hover:text-brass"
                >
                  Open the web app ↗
                </a>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-muted">
                Install the APK once — the Android app checks the update
                manifest and updates itself from then on.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <BuildLink
                  href="https://ppipac.solta.tech/downloads/latest.json"
                  label="Update manifest"
                  note="latest.json — what the Android app polls"
                />
                <BuildLink
                  href="https://github.com/clipspace/ppipac/releases"
                  label="GitHub releases"
                  note="Versioned builds and notes"
                />
                <BuildLink
                  href="https://github.com/clipspace/ppipac"
                  label="Source code"
                  note="Server, clients and bridges"
                />
                <BuildLink
                  href="https://github.com/clipspace/ppipac/blob/beta/docs/API.md"
                  label="API & self-hosting docs"
                  note="Run it on your own hardware"
                />
              </div>

              <p className="mt-8 max-w-xl text-xs leading-relaxed text-muted">
                Beta network note: the current host is reachable over IPv6 from
                outside; IPv4 is behind CGNAT. On an IPv4-only connection the
                web app and APK links may not load.
              </p>
            </div>

            <div
              className="rounded-xl border border-line bg-bg p-6 font-mono text-sm leading-relaxed"
              data-reveal
              data-pal-say="one server, eight networks, one inbox. i counted."
              data-pal-emote="look"
            >
              <p className="text-muted"># ppipac --version</p>
              <p className="mt-1 text-cream">beta (rolling)</p>
              <p className="mt-4 text-muted"># one server, every client</p>
              <p>server&nbsp;&nbsp; rust · axum · sqlite</p>
              <p>web&nbsp;&nbsp;&nbsp;&nbsp; next.js</p>
              <p>android expo · self-update</p>
              <p>desktop iced · no webview</p>
              <p>ios&nbsp;&nbsp;&nbsp;&nbsp; swiftui · early</p>
              <p className="mt-4 text-muted"># the local room</p>
              <p>ppipac lobby — everyone on</p>
              <p>the instance, no bridge needed</p>
              <p className="mt-4 text-muted"># at rest</p>
              <p>vault key derived from your</p>
              <p>password. e2ee is the goal.</p>
              <p className="mt-4 text-muted"># licence</p>
              <p className="text-brass">FSL-1.1-Apache-2.0</p>
              <p>bridge: AGPL-3.0-or-later</p>
            </div>
          </div>
        </div>
      </section>

      {/* what's new */}
      <section id="news" className="bg-surface">
        <div className="mx-auto content-col px-6 py-20">
          <h2 className="font-display text-3xl font-bold md:text-4xl" data-reveal>
            <span id="pal-news-anchor">What&apos;s shipping?</span>
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted" data-reveal>
            The status of the build behind the promise — no roadmap dressed up
            as a release.
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-2" data-reveal-stagger>
            <div
              className="rounded-xl border border-line bg-bg p-6"
              data-pal-say="most of this is out. i checked the manifest myself."
              data-pal-emote="nod"
            >
              <span className="rounded-full border border-brass/40 bg-brass/10 px-2.5 py-1 text-xs font-medium text-brass">
                shipping now · beta
              </span>
              <h3 className="font-display mt-4 text-lg font-bold">
                What&apos;s already out
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted">
                <li className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                  <span>
                    <strong className="font-medium text-cream">Rust server</strong>{" "}
                    — Axum + SQLite, encrypted per-user storage, bridges and
                    the SMS gateway.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                  <span>
                    <strong className="font-medium text-cream">Web, desktop and Android</strong>{" "}
                    — Next.js, pure-Rust iced, and Expo with self-update. An
                    early iOS build lives in the repo without a release.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                  <span>
                    <strong className="font-medium text-cream">Eight networks</strong>{" "}
                    — WhatsApp, Telegram, Discord, Slack, Matrix, Instagram,
                    Facebook, and SMS through an Android phone (text only).
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                  <span>
                    <strong className="font-medium text-cream">You, not a bot</strong>{" "}
                    — sign in with your own account on Telegram, Discord,
                    Slack, Matrix and Instagram, or connect a bot instead.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                  <span>
                    <strong className="font-medium text-cream">ppipac lobby and 1:1 rooms</strong>{" "}
                    — the shared lobby is text-only; private rooms open by
                    username and carry media and typing.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                  <span>
                    <strong className="font-medium text-cream">Messenger basics</strong>{" "}
                    — polls, threads, mentions, labels, reactions, search,
                    scheduled messages, reminders and rules.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                  <span>
                    <strong className="font-medium text-cream">Profiles and photos</strong>{" "}
                    — avatars, profile pictures, and initials when there is no
                    photo.
                  </span>
                </li>
              </ul>
            </div>
            <div
              className="rounded-xl border border-line bg-bg p-6"
              data-pal-say="the rest comes later. one thing at a time, we're a small wire."
              data-pal-emote="look"
            >
              <span className="rounded-full border border-line px-2.5 py-1 text-xs font-medium text-muted">
                in progress
              </span>
              <h3 className="font-display mt-4 text-lg font-bold">
                What&apos;s next
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted">
                <li className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full border border-muted" />
                  <span>
                    <strong className="font-medium text-cream">iOS client</strong>{" "}
                    — an early build in the repo, not released yet.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full border border-muted" />
                  <span>
                    <strong className="font-medium text-cream">Attachments in the lobby</strong>{" "}
                    — the shared lobby is text-only; 1:1 rooms carry media.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full border border-muted" />
                  <span>
                    <strong className="font-medium text-cream">End-to-end encryption</strong>{" "}
                    — between people, not just at rest.
                  </span>
                </li>
              </ul>
              <p className="mt-5 border-l-2 border-brass/50 pl-4 text-xs leading-relaxed text-muted">
                <strong className="font-medium text-brass">The goal:</strong>{" "}
                end-to-end encryption between people, so not even the server
                operator can read your messages. It is not shipped, and we
                won&apos;t call it shipped until it is.
              </p>
            </div>
          </div>
          <p className="mt-8 max-w-2xl text-xs leading-relaxed text-muted">
            Beta network note: the current host is reachable over IPv6 from
            outside; IPv4 is behind CGNAT. That is a hosting limit, not a
            design choice.
          </p>
        </div>
      </section>

      {/* feedback */}
      <section id="feedback" className="mx-auto content-col px-6 py-20">
        <div className="grid items-start gap-12 md:grid-cols-[1fr_1.4fr]">
          <div data-reveal>
            <h2 className="font-display text-3xl font-bold md:text-4xl">
              <span id="pal-feedback-anchor">Tell us what you think.</span>
            </h2>
            <p className="mt-5 leading-relaxed text-muted">
              Found a bug on this page? Have an opinion about how a social
              network should work? Want to tell us the paperclip is creepy?
              Type it in. It lands in a mailbox, a person reads it, and if
              you leave an address, that person replies.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              No account needed. Nothing is stored beyond the email itself.
            </p>
          </div>
          <div
            data-reveal
            data-pal-say="type in there. i'll carry it over. carefully."
            data-pal-emote="lean"
          >
            <FeedbackForm />
          </div>
        </div>
      </section>

      {/* footer */}
      <footer id="contact" className="border-t border-line">
        <div className="mx-auto flex content-col flex-col items-center gap-4 px-6 py-10 text-center">
          <Logo size={28} textClass="text-lg" />
          <p className="max-w-md text-sm text-muted">
            Free. Source-available. Encrypted. Yours.
          </p>
          <p className="text-xs text-muted">
            © 2026 ClipSpace · made with 🖇️ and stubbornness
          </p>
          <p className="text-xs text-muted">
            <Link href="/privacy" className="hover:text-brass hover:underline">Privacy</Link>
            {" · "}
            <a href="https://github.com/clipspace/clipspace-web" className="hover:text-brass hover:underline">GitHub</a>
            {" · "}
            <a href="https://www.npmjs.com/package/clip-pal" rel="noopener noreferrer" className="hover:text-brass hover:underline">clip-pal</a>
            {" · "}
            <a
              href="https://jachym.djt-group.com"
              rel="noopener noreferrer"
              className="hover:text-brass hover:underline"
            >
              Portfolio
            </a>
            {" · "}
            <a href="mailto:jachym@djt-group.com" className="hover:text-brass hover:underline">Contact</a>
          </p>
        </div>
      </footer>

      <ScrollPal stops={STOPS} idleLines={IDLE_LINES} edge={30} watchLines={WATCH_LINES} />
    </main>
  );
}
