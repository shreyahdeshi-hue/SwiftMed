---
name: "SwiftMed Design System"
description: "A calm, trustworthy, accessible healthcare design system built for rural and urban patients, doctors, and hospital administrators."
---

## Overview

SwiftMed is a smart healthcare and medical emergency management platform designed to bridge the gap between rural/remote communities and quality medical care. The interface embodies **calm authority, clarity, and warmth** — pairing clinical precision with human accessibility so users with limited technical experience can navigate appointments, records, and emergency help without hesitation.

The design style follows a **Clean Modern Healthcare** aesthetic: crisp white canvases (`#FFFFFF`), soothing light-blue secondary surfaces (`#F0F7FF`), rounded cards with subtle ambient elevation, generous whitespace, and clear visual hierarchy anchored by Medical Blue (`#1976D2`) and Teal (`#14B8A6`).

## Colors

The palette preserves SwiftMed's exact brand colors while providing high-contrast companion containers and accessible foregrounds (all foreground/background pairs meet WCAG AA 4.5:1+):

- **Medical Blue (`primary`)**: `#1976D2` — Primary brand actions, active navigation, and trust anchors.
- **Teal (`secondary`)**: `#14B8A6` — Supporting healthcare highlights, AI assistant accents, and department badges.
- **Soft Green (`accent`)**: `#22C55E` — Availability indicators, confirmed bookings, and positive health status.
- **Emergency Red (`emergency`)**: `#DC2626` — Reserved strictly for emergency assistance, ambulance dispatch, and critical alerts.
- **Surfaces & Text**: Pure White (`#FFFFFF`) primary background, Light Blue (`#F0F7FF`) secondary background, and Dark Navy (`#172B4D`) primary text for effortless readability.

```yaml
colors:
  primary: "#1976D2"
  on-primary: "#FFFFFF"
  primary-container: "#EBF1FF"
  on-primary-container: "#00315F"
  primary-hover: "#005FAF"
  secondary: "#14B8A6"
  on-secondary: "#00201C"
  secondary-container: "#E6FAF7"
  on-secondary-container: "#003731"
  accent: "#22C55E"
  on-accent: "#002109"
  accent-container: "#E8F9EE"
  on-accent-container: "#003915"
  emergency: "#DC2626"
  on-emergency: "#FFFFFF"
  emergency-container: "#FFEDEA"
  on-emergency-container: "#690005"
  warning: "#D97706"
  on-warning: "#2A2A2A"
  warning-container: "#FEF3C7"
  on-warning-container: "#512400"
  surface: "#FFFFFF"
  on-surface: "#172B4D"
  surface-secondary: "#F0F7FF"
  surface-container-low: "#F8FAFC"
  surface-container: "#EFF4FB"
  surface-container-high: "#E2ECF8"
  on-surface-variant: "#414E66"
  outline: "#717E95"
  outline-variant: "#DDE5F0"
```

## Typography

SwiftMed uses **Poppins** for display and section headings to project approachable, modern warmth, paired with **Inter** for all body copy, forms, tables, and UI labels for maximum legibility at every size. **Source Code Pro** is used for medical IDs, timestamps, fees, and tabular metrics.

```yaml
typography:
  display-lg:
    fontFamily: "Poppins"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 58px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Poppins"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Poppins"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Poppins"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Poppins"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Poppins"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Poppins"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

The public website uses a **12-column max-width container (1280px)** with generous horizontal padding (`24px`–`32px`) and clear vertical section rhythm (`64px`–`80px` between major landing sections). Portal dashboards use a persistent `260px` left sidebar paired with a fluid main content area.

All spacing follows a strict **4px/8px grid**. Card interiors use `20px`–`24px` padding, while grids use `24px` gutters (`gap-6`).

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  section: 80px
```

## Elevation & Depth

SwiftMed uses **subtle ambient shadows paired with crisp, low-contrast `1px` borders** (`outline-variant`) on white cards sitting over `surface-secondary` (`#F0F7FF`) or `surface-container-low` (`#F8FAFC`) backgrounds. Heavy drop shadows and neon glows are avoided. Interactive cards gently lift on hover with a soft blue-tinted shadow.

## Shapes

Rounded corners communicate approachability and safety. Buttons and inputs use `10px`–`12px` (`md`), cards and containers use `16px` (`lg`), hero containers and modals use `24px` (`xl`), and status pills/avatars use `full`.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, responsive, and purposeful. Hover states and button presses settle in `150ms`, while drawers, modals, and the AI chatbot widget enter smoothly in `250ms` with deceleration easing. Emergency pulse indicators are reserved strictly for active emergency status badges.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice**: Warm, reassuring, clear, and jargon-free. Write for patients in rural and remote areas who may be using a healthcare platform for the first time.
- **Capitalisation**: Sentence case for body copy and descriptions; Title Case for navigation links, department names, and primary action buttons.
- **Button labels**: Action-oriented verb phrases (`Find a Doctor`, `Book Appointment`, `Request Ambulance`, `Call 112 Now`).
- **Numbers & dates**: Use `tabular-nums` for fees (e.g., `₹500`), phone numbers, appointment times (`10:30 AM`), and distances (`3.2 km`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
