# Falcro homepage: interactive redesign

Date: 2026-12-12. Status: design approved in chat; this spec awaits review.

## Goal

Turn the homepage from a well-presented brochure into a page that earns enquiries. Past projects cannot be shown yet, so the page lets visitors try what Falcro builds, using their own business name.

**Audience:** owners of small and medium businesses in India, then founders with an app idea. Falcro is presented as a full-service IT company, as in `docs/services.md`.

**Done means:**

- A visitor can place an example order or booking and see it arrive on the owner's screen.
- A visitor who only scrolls, or has scripts off, still gets the full story and can read every service.
- The quote form opens with the visitor's business name and chosen service, and sends once a Web3Forms key is added.
- The page works at 375, 390, 768, 1024 and 1440px, by keyboard, and with reduced motion.

## Fixed rules

- Keep the cream, ink and bronze look, the current fonts and the hero ring. Light only. No photographs, no 3D additions.
- No past projects, client names, testimonials, counts or invented results.
- No WhatsApp as a way to contact Falcro. It may appear as something Falcro builds for a client.
- No team size, "one team" or "one roof" lines.
- Plain words, no technical terms. Every example is labelled as an example.
- No new packages.

## Page order

| # | Section | Anchor | Change |
| --- | --- | --- | --- |
| 1 | Hero and facts strip | `#top` | New words and second button |
| 2 | Try it with your business | `#try` | New; replaces the bakery story |
| 3 | What we build | `#services` | New, plain list of five services |
| 4 | How we work | `#process` | Same six steps, joined to the ribbon |
| 5 | Why Falcro | `#why` | Four rewritten points |
| 6 | Questions | `#faq` | New |
| 7 | Free quote | `#quote` | Improved form |
| 8 | Footer | | Smaller wordmark |

The top menu becomes: Try it, Services, How we work, Why Falcro. "Call us" and "Get a free quote" stay in the menu and the phone bar. Questions is linked from the footer only.

When projects are approved later, a work section goes between sections 2 and 3.

## 1. Hero

- **Headline:** "Win more customers. Do less paperwork." The last two words are gold.
- **Text:** "We build websites, apps, business software, branding and AI tools for small and medium businesses, and help people find you on search."
- **Main button:** "Get a free quote", to `#quote`.
- **Second button:** "Try it with your business", to `#try`. It replaces "Call us" in the hero.
- The label above the headline, the line of checks and the facts strip stay.
- The page title stays. The share title changes to the new headline. `layout.tsx` points to `/share.jpg`, which does not exist in `public/`, so a 1200 × 630 image is made from the logo and headline.

## 2. Try it with your business

**Heading:** "See it with your own business."
**Text:** "Type your business name and choose what you do. The examples below change to match."

### Controls

- A text field, "Your business name", up to 32 characters. Nothing is required.
- Five choices: Shop, Clinic, Restaurant, School, Factory. They work as one radio group, with arrow keys.
- The section opens on Shop, using the example name "Sunrise Stores". Each type has its own example name. A typed name replaces it and survives a change of type. Clearing the field brings the example name back.

### Stages

**Stage 1, Get found.** "People nearby search. Your business is there."
A local search result with the business name, beside a visiting card and a social post in one matching look. No star ratings. Caption: "Example. Your real position depends on your area and competition."

**Stage 2, Win the customer.** "They open your website and order in one tap."
A small website with the business name, a short line and three items to choose from. One main button sends the order or booking. The address bar shows the business name, never a made-up web address, because that address could belong to someone else.

**Stage 3, Run the business.** "The order is already on your screen."
The owner's list for today, one stock or appointment counter, and a chat assistant with two ready questions to tap.

At 1024px and wider, stage 1 takes a full row and stages 2 and 3 sit side by side, so the order can be seen crossing over. Below that, all three are stacked.

### Sending an order

1. The visitor picks an item (the first is already picked) and presses the button.
2. The button is replaced by a confirmation and two actions: "See it on the owner's screen", which scrolls to stage 3, and "Try again", which resets the order.
3. When stage 3 is at least half visible, a gold dot runs along the ribbon to it in about 900ms. The new row then appears at the top of the list marked "New", and the counter drops by one. On desktop this is immediate. On phones it waits until the visitor arrives.
4. Before any order, stage 3 shows three earlier rows and the line "Send an order in step 2 and watch it arrive here."

Only one order exists at a time, so the counter can never go below zero. The page never scrolls by itself. With reduced motion there is no dot; the row appears at once. The result is announced to screen readers.

### Examples by type

| Type | Example name | Search | Items | Button | Owner's list | Counter |
| --- | --- | --- | --- | --- | --- | --- |
| Shop | Sunrise Stores | gift shop near me | Gift box ₹650, Festival hamper ₹1,200, Greeting card set ₹180 | Place order | Today's orders | Items ready to pack: 12 |
| Clinic | Sunrise Clinic | clinic near me | General visit, Follow-up, Health check | Book visit | Today's appointments | Open slots today: 6 |
| Restaurant | Sunrise Kitchen | dinner near me | Family meal ₹850, Veg thali ₹180, Biryani ₹260 | Place order | Orders in the kitchen | Meals left tonight: 24 |
| School | Sunrise School | schools near me | Campus visit, Kindergarten visit, Meet the principal | Book visit | Visits booked | Visit slots this week: 8 |
| Factory | Sunrise Works | packaging supplier near me | 500 boxes, 1,000 boxes, Custom size | Request order | Orders this week | Production slots free this week: 9 |

Each counter covers the whole business, not the chosen item, so one order always lowers it by one. Each type also has three earlier rows and two questions with written answers. Clinic answers cover opening hours and booking only, never medical advice.

The assistant shows prepared answers. It makes no network calls and has no free-text box. Its label says "Example answers".

### Ending

"What should we help [name] with first?" followed by the five services and "Not sure yet". Pressing one scrolls to the form, selects that service, and fills in the business name if the visitor typed one. The example name is never put in the form.

What visitors type is not stored, put in the web address or sent anywhere unless they submit the form.

## 3. What we build

**Heading:** "What we build"
**Text:** "Choose one, or combine them. Every service starts with a free quote."

Five services with the headline, points and "Good for" lines already in `content.ts`, all visible without opening anything. Websites and Apps and business software come first as two wide panels. Design and branding, AI and SEO follow as three smaller ones. There are no quote links inside them; one "Get a free quote" button follows the group.

Each keeps its `#svc-<id>` anchor, so the existing menu and footer links still work.

## 4. How we work

The steps and words do not change. The gold wave stays and becomes part of the ribbon's route.

## 5. Why Falcro

**Heading:** "What you can count on"

| Point | Text |
| --- | --- |
| Cost in writing first | You agree the scope, timeline and cost before any work begins. |
| See it before we build it | You see the look and layout first, while changes are still easy. |
| Change it yourself | Update prices, photos and offers from an easy control page. |
| Help after launch | We stay available for help and updates once you are live. |

## 6. Questions

**Heading:** "Questions people ask first". Uses the existing accordion.

- **How much does it cost?** It depends on what you need. Tell us about it and we send the scope, features, timeline and cost in writing. The quote is free.
- **How long will it take?** That depends on the size of the work. We agree a timeline with you in the plan, before work begins.
- **Can I update the website myself?** Yes. You get an easy control page to change prices, photos and offers, with no tech skills needed.
- **What happens after launch?** We stay available for help and updates.
- **Can I hire you for just one thing?** Yes. Choose one service, or combine several.

Who owns the code and domain is left out until Falcro confirms the answer.

## 7. Free quote

**Heading:** "Tell us about your business"
**Text:** "A few lines are enough. We will ask about the rest when we talk."

Fields, in order: Name; Phone number; Email (optional); Business name (optional); Service needed; About your project. There is no budget field.

**What happens next**, beside the form:

1. We read your request and reply, usually within a working day.
2. We talk through what you need.
3. You get the scope, timeline and cost in writing. Then you decide.

Below the button: "Free, and you are not committed to anything. We use these details only to reply to you."

- A filled-in email must be valid; an empty one is accepted.
- The demo does not overwrite a business name the visitor has edited in the form.
- `?service=<id>#quote` links keep working.
- The success message says "by phone", or "by phone or email" if an email was given.
- If sending fails, everything typed stays in place and the message offers the phone number.
- With no Web3Forms key, the form still opens the mail app as it does now, with the new fields included.

## 8. Footer

Same links, plus Try it and Questions. The "Falcro" wordmark shrinks to about a third of its present size.

## The ribbon

A thin gold line starts below the facts strip, passes the three stages, joins the process wave, and ends at the quote form (complete in phase 2). It draws itself as the visitor scrolls.

- It is one flat SVG behind the content. It never crosses text: on desktop it runs through the gaps between cards, and below 1024px it runs down the left margin.
- Sections mark the points it should pass through. The line is worked out from those points and again when the layout changes size.
- It stops at the start of the process wave and continues from its end, so the wave looks like part of the same line.
- With reduced motion it is already drawn. With scripts off it is absent, and nothing depends on it.

## Code structure

All in `website/`.

| File | Job |
| --- | --- |
| `lib/content.ts` | All fixed copy: hero, reasons, questions, form text. The `story` and `quoteLabel` fields are removed in phase 2. |
| `lib/demo.ts` | Business types, example content, and the rules for name, type, item, order and question. Plain functions, no React. |
| `lib/ribbon-path.ts` | Turns a list of points into the ribbon's line. Plain function. (`lib/ribbon.ts` belongs to the hero ring and is not touched.) |
| `components/try-it.tsx` | The section: controls, stages and ending. Holds the demo state. |
| `components/try-it/found.tsx`, `website.tsx`, `owner.tsx` | One stage each. They receive values and report taps; they hold no state of their own. |
| `components/ribbon-line.tsx` | Finds the marked points and draws the line. |
| `components/try-it/order-dot.tsx` | Moves the order from the customer's side to the owner's. |
| `components/services.tsx` | What we build, and the menu's "open this service" event now handled by `journey.tsx`. |
| `components/faq.tsx` | Questions. |
| `components/quote-form.tsx` | New fields. Its existing "service chosen" event also carries an optional business name. |

`journey.tsx` and `vignettes.tsx` are deleted in phase 2, once nothing uses them. `page.tsx` only arranges the sections.

Next.js 16.5 differs from older versions, so the guides in `node_modules/next/dist/docs/` are read before coding, as `website/AGENTS.md` asks.

## Build order

**Phase 1: the ribbon and Try it.** Added above the current bakery story, which stays for now so no menu links break. In this phase the ribbon runs through the three stages only, and the ending selects the service in the current form; filling in the business name comes with the new field in phase 2. Then stop and show it to the user. Phase 2 starts only after they agree.

**Phase 2: everything else.** Hero, services, process join, Why Falcro, questions, form, footer, share image. The bakery story is removed here.

## Testing

- **Automatic:** Node's built-in test runner covers `lib/demo.ts` (name fallback, change of type, order, reset, counter) and `lib/ribbon-path.ts` (no points, one point, many points).
- **Build:** type check and `next build` pass.
- **In the browser,** at 375, 390, 768, 1024 and 1440px: no sideways scrolling, no ribbon over text, a 32-character name fits, and the whole demo works by touch and keyboard.
- **Reduced motion and scripts off:** all content is visible.
- **Form:** empty, invalid, valid, and failed sending, against a local stand-in and not the live service. Prefill from the demo and from a `?service=` link.
- **Readability:** text is at least 15px outside the examples and 13px inside them, with 4.5:1 contrast for normal text.
- **Speed:** scrolling stays smooth with the browser's processor slowed four times.

## Not included

Work section, testimonials, founders, prices, visitor tracking, WhatsApp contact, a live AI assistant, and other pages.

## Needed from Falcro before launch

1. A Web3Forms key, so the form sends without opening a mail app.
2. Confirmation of who owns the code and domain, to add that question.
3. The website's domain. Link previews point to a local address until it is set.
