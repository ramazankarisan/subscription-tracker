---
name: SubTrack
description: A phone-first PWA that shows what is due next. Dates lead every row; colour appears only when something needs you.
colors:
  bg: '#ffffff'
  surface-2: '#f3f3f1'
  text: '#17181a'
  text-muted: '#5d5f65'
  line: '#e3e3e1'
  edge: '#c4c4c1'
  field: '#85878d'
  due: '#ffd84a'
  late: '#c9301c'
  late-text: '#bd2a17'
  backdrop: 'rgba(23, 24, 26, 0.5)'
  bg-dark: '#1b1c1e'
  surface-2-dark: '#28292c'
  text-dark: '#f3f3f1'
  text-muted-dark: '#a8aab0'
  line-dark: '#37393d'
  edge-dark: '#505359'
  field-dark: '#7b7e85'
  late-dark: '#f0634e'
  late-text-dark: '#ff806c'
  backdrop-dark: 'rgba(0, 0, 0, 0.6)'
typography:
  brand:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '40px'
    fontWeight: 700
    letterSpacing: '-0.03em'
  title:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '28px'
    fontWeight: 700
    letterSpacing: '-0.02em'
  date:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '27px'
    fontWeight: 700
    letterSpacing: '-0.03em'
  sheet-title:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '22px'
    fontWeight: 700
  headline:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '19px'
    fontWeight: 700
  item:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '17px'
    fontWeight: 600
  body:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.4
  control:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '15px'
    fontWeight: 600
  label:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '14px'
    fontWeight: 500
  small:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '13px'
    fontWeight: 500
  code:
    fontFamily: 'ui-monospace, Menlo, Consolas, monospace'
    fontSize: '0.85em'
rounded:
  mark: '2px'
  base: '6px'
  sheet: '12px'
spacing:
  xs: '4px'
  sm: '8px'
  md: '12px'
  lg: '16px'
  xl: '20px'
  2xl: '28px'
---

# Design System: SubTrack

## 1. Overview

**North star: "Day by day".** The app reads like a wall calendar. Each row opens
with its due date as a block (weekday, day, month), then the name and the amount.
Ink on white, one outlined box per item. When nothing is due the screen has
no colour at all, so yellow or red always means something.

The app is opened for seconds, often from a home-screen icon. Home answers "what's
next?" in its title ("Due by 2 January") and its list; totals come after.

## 2. Colors

Tokens live in `src/index.css`. Light and dark are peers, driven by
`prefers-color-scheme`.

- **Ink** (`--text`) on **white** (`--bg`): text, primary buttons, the active
  tab, active chips, payment boxes, the undo notice. Ink is the accent.
- **Muted** (`--text-muted`): secondary text. Never below 4.5:1.
- **Line** (`--line`): 1px rules between sections.
- **Edge** (`--edge`): the outline of a list item. Stronger than Line, so items read
  as separate at a glance.
- **Field** (`--field`): input and chip edges, held to 3:1.
- **Due yellow** (`--due`): fill of a date block due inside the reminder window.
  Always with `--on-due` ink text, in both themes. Also text selection.
- **Late red** (`--late`, as text `--late-text`): overdue date blocks, errors,
  and the confirm button of a destructive dialog.

**The Colour Means Something Rule.** Yellow is due soon. Red is overdue, failed or
destructive. Nothing else gets a hue: no brand colour, no success green, no tints.

**The Say It Too Rule.** A coloured block always has the words beside it ("In 2 days", "3 days late"). Colour is never the only signal.

## 3. Typography

One family, **Schibsted Grotesk**, self-hosted from `src/assets/fonts` (SIL OFL)
and precached, so it works offline. Weights 400 to 700. Sizes are fixed, in the
frontmatter. Hierarchy comes from size and weight, never from capitals or colour.

The day number in a date block is the loudest thing in a row. Names and amounts
share the next step (17px, 600). Everything else is 14px.

## 4. Elevation

None. No shadows, no blur, no raised surfaces. Items are separated by an outline and
a 12px gap, sections by Line. A sheet covers the page over a plain backdrop; the undo notice is a solid
ink bar.

## 5. Components

- **Item row** (`ItemRow`): 1.5px Edge outline, 6px radius, no fill. 54px date column, then name and amount on one line,
  when and cycle on the next, then notes, progress and actions. Used by Home and
  both lists. A paid-off plan shows "Paid" in place of the date.
- **Payment progress** (`PaymentProgress`): one box per payment, filled when paid.
  Above 12 payments it becomes one solid bar. The row states the count in words.
- **Buttons** (`.button`): 1.5px ink outline, 6px radius, 44px high. `-primary` is
  filled ink, one per screen. `-danger` is filled red, in confirm dialogs only.
- **Text buttons** (`.text-button`): underlined words for row actions (Mark paid,
  Edit, Delete). The tap area is 44px high, and Delete
  sits apart at the right edge.
- **Chips** (`.chip`): square-cornered toggles; filled ink when on.
- **Fields**: label above, 1.5px edge, full ink ring on focus.
- **Tab bar**: icon over a word. The active tab is bold ink with a 3px rule on top.
- **Empty state**: one plain sentence in a dashed box.
- **Sheet** (`Modal`): bottom sheet on phones, centred from 560px up.
- **Icons**: one line-drawn set (`icons.tsx`), used for the tabs, Add, the test
  email and close. Row actions stay words.

Layout is one column, 560px at most, edge to edge with a 20px gutter. From 640px
wide the column gets a hairline on each side.

## 6. Motion

State feedback only: 150ms on hover and focus, 200ms when a payment box fills.
Nothing moves on load. `prefers-reduced-motion` turns all of it off.

## 7. Wording

Say the fact, then stop. "Nothing due in the next 7 days." Buttons name the action
("Add a plan", "Send a test email"). No emoji, no exclamation marks, no praise, no
em dashes.

## 8. Don'ts

- Don't give an item box a shadow or a fill, nest boxes, or put totals in tiles.
- Don't add an accent colour, a gradient, a shadow or a status pill.
- Don't add an icon without its word (the close cross is the one exception).
- Don't use yellow or red as decoration.
