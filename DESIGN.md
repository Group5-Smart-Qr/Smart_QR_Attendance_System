# Design: Smart QR Attendance System

The locked system. Every Hallmark run reads this first and screens share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Scope: app (6 Expo Router screens)
- Theme: Dose (`deal: manual`)
- Axes: light paper (97.6, hue 88) / grotesk-sans (Schibsted Grotesk) / chromatic-green (hue 160) · posture: committed

## Tokens
`src/constants/theme.ts` and `src/global.css` are the source of truth.
- Paper: `#F8F5EE` (warm morning paper), `#EFF6F1` (tinted well), `#FDFCF9` (crisp register sheet)
- Ink: `#15251E` (green-black ink), `#35493F` (secondary), `#5D7267` (muted), `#D5DFD9` (1px hairline rule)
- Accent: `#1E6F4E` (primary control & present stamp), `#16533A` (moulded lip), `#C6E8D8` (mint checked state)
- Faces (3 weights only — 400, 500, 700):
  - Display: `SchibstedGrotesk_700Bold` (`-0.03em` tracking, sentence case)
  - Body & Labels: `InstrumentSans_400Regular`, `InstrumentSans_500Medium` (sentence case, untracked)
  - Times, IDs, Codes, Dates: `DMMono_400Regular`, `DMMono_500Medium` (tabular numerals)
- Radii: `10px` controls/inputs, `14px` sheets/cards, `6px` small tags, `999px` pill badges only

## Controls
- Primary: `#1E6F4E` fill with `#16533A` 3px bottom lip, `height: 52px`, `borderRadius: 10px`, crisp `#FDFCF9` text
- Secondary: `#FDFCF9` fill, `1px` `#D5DFD9` rule border, `height: 52px`, `borderRadius: 10px`
- One filled primary button per screen or dialog

## Motion
- Calm & crisp: state shifts and subtle arrival settle only; no bouncing, no pulsing status dots, no decorative loops past functional QR scan lines.
