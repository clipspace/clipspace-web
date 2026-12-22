# clipspace 🖇️

**Your space. Your people. Your keys.**

Clipspace is a free, open-source, self-hosted social network that belongs to
the people on it. No ads, no tracking, no big tech — held together by a
paperclip, not a corporation.

This repository holds the **showcase website**, live at
[clipspace.djt-group.com](https://clipspace.djt-group.com). The network itself
ships as the [ppipac](https://github.com/clipspace/ppipac) beta — star that
repo to follow the build.

## What clipspace stands for

- **Encrypted at rest** — storage is encrypted with a key derived from your password; end-to-end encryption between people is the goal, not shipped
- **100% open source** — clients, server, crypto; read the code, or find someone who did
- **Free forever** — privacy is the default, not a subscription
- **Spaces, not feeds** — small circles of real people instead of an algorithmic firehose
- **Self-hostable** — your data lives where you say
- **No phone number** — who you are on clipspace is up to you

## The site

Built with [Next.js](https://nextjs.org), Tailwind CSS and TypeScript.
Featuring a one-legged paperclip pal who walks along as you scroll and
keeps you company. He means well — and he is a package of his own:
[`clip-pal`](https://www.npmjs.com/package/clip-pal)
([source](https://github.com/clipspace/clip-pal)), so you can put him on
your site too.

The homepage also has a feedback form. It needs `RESEND_API_KEY` (see
`.env.example`); without it the form tells visitors to email instead.

### Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Contact

Jáchym Šolta · [jachym@djt-group.com](mailto:jachym@djt-group.com)

---

*made with 🖇️ and stubbornness*
