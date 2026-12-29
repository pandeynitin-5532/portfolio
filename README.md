# Nitin Pandey — Portfolio

Personal software engineering portfolio for **Nitin Pandey**, a B.Tech Computer Science and Engineering student at VIT Vellore.

Built with React 19, TypeScript, Vite, Three.js (`@react-three/fiber`), GSAP, Lenis smooth scroll, and self-hosted open-source variable fonts (**Geist**, **Fraunces**, and **Geist Mono**).

## Features

- **Interactive 3D Robotic Arm Hero** — Toggle between **NITIN** block letters mode and a playable colorful **Blocks** pick-and-stack animation with a one-click **Restack** control and automatic non-WebGL fallback.
- **Light / Dark Theme Toggle** — Persisted in `localStorage`, respects system preference, zero flash on initial paint, and dynamically updates lighting and surfaces.
- **Refined Human Typography** — Clean **Geist Variable** across headings, labels, navigation, metadata, and body copy, paired with **Fraunces** italic accents and self-hosted locally via `@fontsource-variable/*`.
- **Clean Real Portrait Photo** — Displays Nitin’s real portrait cleanly in the About section with responsive framing.
- **Project Showcase with Real Covers & View Toggle** — Custom editorial cover images for every project, category filter pills, a **Cards / List** layout switcher, inline **How it works** flow toggles, and dedicated case study pages with Previous/Next navigation.
- **Skills, Timeline & LeetCode** — Grouped technical toolkit, chronological education + project timeline, and LeetCode problem-solving summary.
- **Validated Contact Form** — Client-side validation, one-click email copy button, optional `VITE_CONTACT_ENDPOINT` integration, and automatic `mailto:` fallback for zero-config static hosting.

## Local Development

```bash
npm install
npm run dev
```

Build and preview production bundle:

```bash
npm run build
npm run preview
```

## Optional Contact Form Backend

Copy `.env.example` to `.env.local` and set `VITE_CONTACT_ENDPOINT` to any JSON endpoint (e.g., Formspree, Web3Forms, or a Vercel/Netlify serverless function accepting `{ name, email, subject, message }`). Without it, submitting the form validates the message and provides a pre-filled link to open in the visitor’s email client.

## Deploying

This is a static Vite SPA — deploy directly to **Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages**. SPA routing configs are included in `vercel.json` and `public/_redirects`.

## Ownership & Licensing

All application code in this repository is written cleanly for Nitin Pandey’s portfolio, using standard open-source npm packages (MIT / ISC) and SIL Open Font License (OFL) variable fonts.
