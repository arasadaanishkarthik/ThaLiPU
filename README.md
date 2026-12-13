# ThaLiPU — LPU Hostel Mess Menu

Your LPU hostel menu, every meal. An editorial mess-menu website built with Next.js (App Router), React, Tailwind CSS, and Framer Motion.

## Setup

Requires Node.js 18.18+ (20 LTS recommended).

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # Vitest: checks menu data and timing logic
npm run build && npm start   # production
```

## Where things live

| What | File |
| --- | --- |
| Menu schedule for all 10 hostels | `public/data/menu.json` |
| Hostel names & IDs | `src/config/hostels.ts` |
| Reusable ThaLiPU logo & thali icon | `src/components/Logo.tsx` |
| Live IST clock & meal countdown helpers | `src/lib/messMenu.ts`, `src/lib/date.ts` |
| Rotating cycle menu engine (legacy BH1 sheet) | `src/lib/menuEngine.ts`, `src/data/hostels/bh1.json` |
| Tests | `src/lib/messMenu.test.ts`, `src/lib/menuEngine.test.ts` |

## Updating menus

Edit `public/data/menu.json` (served at `/data/menu.json`). Each hostel is keyed by `id` (`h1`–`h10`) with `YYYY-MM-DD` date entries containing `breakfast`, `lunch`, `snacks`, and `dinner` arrays. Display names are configured in `src/config/hostels.ts`.
