# Falcro website: colour and UI library plan

10 Dec 2026 · Plan only. No packages installed yet.

## 1. Colour: from Leroy's 10 premium palettes

The guide's rule is **60 · 30 · 10**: one ground colour, one text colour, one accent used only where you want a click. A 5% support colour covers cards and lines.

**Pick: 04 Navy & Champagne, tuned to the Falcro logo.**
- The guide lists it for "consultancies, B2B services" and describes it as "trustworthy, established, refined". That matches an IT services firm.
- Champagne sits next to the bronze ring in the logo, and slate blue matches the logo's steel tail.
- It is a light palette, which follows your "no dark colours" instruction.

| Share | Role | Guide colour | Falcro token |
|---|---|---|---|
| 60% | Page background | Pearl `#F7F5F0` | `falcro-bg` |
| 25% | Text and headings | Deep Navy `#0E1A2B` | `falcro-text` |
| 10% | Buttons, links, key marks | Champagne `#B8955E` (or keep the logo bronze `#C88D44`) | `falcro-primary` |
| 5% | Secondary text, lines | Slate Blue `#5B6B82` | `falcro-secondary` |
| support | Cards, alternate sections | `#EFEBE3` (a step down from Pearl) | `falcro-surface` |

Rules to keep:
- Button text is `#111111` on champagne. That is about 6.8:1, which passes WCAG AA.
- Champagne fails as small text on pearl. For links and small bronze text, use a darker shade such as `#8A6A35`.
- The accent stays only on the buttons, links, step numbers and the ring. As the guide says, "too much gold looks cheap fast".
- No pure black anywhere: navy carries the text.

**Runner-up:** 02 Ivory & Espresso (`#FAF7F2` / `#3B2A20` / `#9C7650` / `#E9E1D6`). It is warmer and softer, but the guide aims it at cafés and fashion labels, so it reads less "tech".

## 2. UI libraries

Pick one animation engine and a small set of copy-paste components. Bundle size and accessibility decide what stays out.

| Layer | Library | Why | Use on Falcro |
|---|---|---|---|
| Base components | **shadcn/ui** (Radix underneath) | Accessible primitives you own as code, styled with Tailwind tokens | Mobile nav sheet, quote form (Select, Textarea), Accordion for services on phone, Tooltip |
| Animation engine | **Motion** (`motion`, formerly Framer Motion) | React-native API, reduced-motion support built in, tree-shakes well | Hero entrance, section reveals, hover lifts, number count-ups |
| Smooth scroll | **Lenis** | The soft, weighted scroll that premium sites use | Whole page, switched off for `prefers-reduced-motion` |
| Interactive pieces | **React Bits** (copy-paste, Tailwind variants) | Small, single-purpose animated components | See the section map below |
| Interactive pieces | **Magic UI** (copy-paste, shadcn style) | Clean light-theme effects | Animated Beam, Number Ticker, Border Beam |
| Icons | **Lucide React** | One stroke weight, matches a calm UI | Service icons, steps, contact |
| Form | **react-hook-form + zod**, sending to **Web3Forms** or **Formspree** | Real validation and a real send on a static site | Quote form with the service pre-selected |
| Feedback | **Sonner** | Small, accessible toast | "Your quote request is in" after a real send |

### The "20 tools" list, checked against this site

Our site is a light, text-led page for shop owners and founders, so the test is: does the tool make it clearer or more premium without making it slow?

| Verdict | Tools | Why |
|---|---|---|
| **Use** | Motion, Lenis, shadcn/ui, React Bits, Magic UI | Already the core of this plan: light, React-first, work on a cream page |
| **Use, small** | Lottie (as dotLottie) | Small animated icons for the five services (a phone ringing, a chart rising). A few KB each, and free icon sets exist on LottieFiles |
| **Maybe later** | Rive | An interactive version of the logo: the falcon flying into the ring on load. Looks premium and is light, but someone has to animate it in the Rive editor first |
| **Maybe later** | GSAP | Only if we want the process ring pinned and turning step by step as you scroll. Motion covers everything else |
| **Skip** | Spline | 3D scenes are heavy (the runtime alone is large) and slow on budget phones |
| **Skip** | Three.js, React Three Fiber, WebGL, Shaders, OGL, Babylon.js, PixiJS, p5.js | 3D and canvas engines. Built for dark, technical showpieces, and they would slow the page for no gain to a non-technical buyer |
| **Skip** | Theatre.js | An animation editor for 3D scenes. Not needed without 3D |
| **Skip** | Anime.js | Does the same job as Motion. Two animation libraries means double the code |
| **Skip** | Aceternity UI | Most of its components are dark, glowing effects that fight a light palette. Copy one piece only if it fits |

Left out on purpose:
- **GSAP + ScrollTrigger.** Add it only if we want the process ring pinned and rotating step by step as you scroll. Otherwise it duplicates Motion.
- **Aceternity UI's heavy pieces**, and React Bits' WebGL backgrounds (Aurora, Silk, Orb, Threads). They are built for dark pages, cost a lot on mobile and fight a light palette.
- **Three.js and particle effects.** They would add weight without helping a non-technical buyer.

## 3. Section map: what each section gets

| Section | Interaction | Component |
|---|---|---|
| Nav | Stays on top, its underline follows the hovered link, full-screen sheet on phone | shadcn Sheet + Motion `layoutId` underline |
| Hero | Headline reveals word by word, bronze CTA pulls slightly toward the pointer, faint dot grid behind | React Bits **SplitText** or **BlurText**, React Bits **Magnet**, Magic UI **Dot Pattern** (champagne at 10% opacity) |
| Who we are | Statement lights up word by word as you scroll, figures count up (5+, 4, 5) | React Bits **ScrollReveal**, Magic UI **Number Ticker** |
| Services | Five cards, a soft champagne spotlight follows the cursor, expandable on phone | React Bits **SpotlightCard**, shadcn **Accordion** (mobile) |
| AI for your business (inside Services) | Small live diagram: WhatsApp, forms, bills → AI → answers, data, reports | Magic UI **Animated Beam** |
| How we work | The 6-step ring draws itself, the active step glows, the list highlights in sync | Motion `pathLength` on the SVG ring (our own; no library needed) |
| Why us | Four tiles fade up in a short stagger, once; a thin champagne border runs round a tile on hover | Motion `whileInView`, Magic UI **Border Beam** (hover only) |

No projects section for now. The team will say which projects to show later; it slots in between How we work and Why us.
| Quote form | Inline validation, real send, toast | react-hook-form + zod + Sonner |
| Floating WhatsApp | Gentle scale on hover, label slides out | Motion |

## 4. Guardrails, so "interactive" stays "premium"

- Every effect respects `prefers-reduced-motion`. Text is never hidden waiting for an animation.
- At most one moving thing per screen. Effects run once, not on a loop.
- Mobile gets lighter versions: no magnet, no spotlight, no Lenis on low-end devices.
- Budget: under 120 KB of extra JS (gzip) above Next.js and React. WebGL components load lazily or not at all.
- Lighthouse targets: Performance 90+ and Accessibility 100 on mobile.

## 5. One decision to make before building

The current build uses the design-skill kit (`public/assets/system.css`, `motion.js`). React Bits, Magic UI and shadcn are all Tailwind-first. Running both would mean two systems fighting.

**Recommendation:** move the page to Tailwind + shadcn with the palette above as the theme. Then retire the kit layer, keeping its layout ideas: one section per screen, equal edges and the 6-step ring.

## 6. Work packages, once approved

These are ordered and can run in parallel after step 1.

1. Theme: Tailwind tokens for the palette, shadcn init, fonts (Outfit + Inter).
2. Layout port: nav, hero, sections and footer rebuilt in Tailwind, kit removed.
3. Motion layer: Lenis, Motion reveals, hero SplitText, Magnet CTA.
4. Interactive sections: SpotlightCard services, Lottie service icons, Animated Beam AI diagram, ring draw, Number Ticker.
5. Form: react-hook-form + zod + Web3Forms + Sonner.
6. QA: reduced motion, mobile at 390 and 768, Lighthouse, contrast check.
