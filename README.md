# DB Hair Salon

Luxury editorial marketing website for **DB Hair Salon** in Tampa, Florida, built with Next.js App Router, React, TypeScript, and CSS Modules.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI:** React 19 + TypeScript 5
- **Styling:** Vanilla CSS + CSS Modules with centralized design tokens (`src/app/globals.css`)
- **Typography:** Cormorant Garamond (display) & Jost (body) via `next/font/google`
- **Booking & Inquiries:** WhatsApp-based direct booking and service inquiry flow (`wa.me/19412502208`)

## Project Structure

```text
src/
├── app/
│   ├── globals.css        # Design tokens, focus states, reduced-motion & spacing
│   ├── layout.tsx         # Spanish root layout, Google Fonts, OG/Twitter & HairSalon JSON-LD
│   ├── page.tsx           # Single-page landing layout (<Header>, <main>, <Footer>)
│   ├── robots.ts          # Robots metadata route
│   └── sitemap.ts         # XML sitemap route
├── data/
│   └── salon.ts           # Centralized business info, services, gallery, testimonials & WhatsApp helpers
└── components/
    ├── Header/            # Compact fixed header + accessible mobile navigation drawer
    ├── Hero/              # Full-viewport hero with next/image background and conversion CTAs
    ├── About/             # Brand story, metrics, and portrait with blush accent frame
    ├── Services/          # Interactive 6-service grid with WhatsApp pre-filled inquiries & mobile carousel dots
    ├── Gallery/           # Asymmetric editorial portfolio with keyboard-accessible lightbox modal
    ├── Testimonials/      # Client reviews with mobile carousel indicators
    ├── Contact/           # Click-to-call phone, hours, accessible form with WhatsApp redirect & feedback
    ├── Footer/            # Navigation, social links, and copyright
    └── Button/            # Shared primary/outline/ghost button & anchor component
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start development server |
| `npm run build` | Create optimized production build |
| `npm run start` | Serve production build |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Run TypeScript type check |

## Optional Environment Variables

| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Canonical production URL (e.g. `https://example.com`) used for `metadataBase`, `sitemap.xml`, `robots.txt`, and JSON-LD `url` when configured |
