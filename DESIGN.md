---
name: SubTrack
description: A phone-first PWA that shows what is due next. Every subscription and plan has its own colour; the app around them is plain ink.
colors:
  bg: '#ffffff'
  surface-1: '#f5f6f8'
  surface-2: '#e7e9ee'
  text: '#14161a'
  text-muted: '#5a5f69'
  line: '#dfe2e8'
  field: '#82878f'
  on-ink: '#ffffff'
  item-0: '#2f56d9'
  item-1: '#0a7f71'
  item-2: '#ab2a86'
  item-3: '#1c7c36'
  item-4: '#b05800'
  item-5: '#0a72b0'
  item-6: '#7d45b8'
  item-done: '#666c78'
  on-item: '#ffffff'
  late: '#c4201d'
  late-text: '#b81c19'
  backdrop: 'rgba(20, 22, 26, 0.5)'
  bg-dark: '#111317'
  surface-1-dark: '#1a1d22'
  surface-2-dark: '#2a2e36'
  text-dark: '#f2f4f7'
  text-muted-dark: '#a2a8b3'
  line-dark: '#2e323a'
  field-dark: '#747a86'
  late-dark: '#ff8a80'
  on-late-dark: '#2a0503'
  backdrop-dark: 'rgba(0, 0, 0, 0.6)'
typography:
  brand:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: '2.5rem'
    fontWeight: 700
    letterSpacing: '-0.03em'
  title:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: '1.75rem'
    fontWeight: 700
    letterSpacing: '-0.03em'
  sheet-title:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: '1.375rem'
    fontWeight: 700
    letterSpacing: '-0.02em'
  tile:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: '21px'
    fontWeight: 700
  headline:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: '1.0625rem'
    fontWeight: 700
    letterSpacing: '-0.02em'
  item:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: '1.0625rem'
    fontWeight: 600
    letterSpacing: '-0.015em'
  body:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: '1rem'
    fontWeight: 400
  control:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: '0.9375rem'
    fontWeight: 600
  label:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: '0.875rem'
    fontWeight: 500
  small:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: '0.8125rem'
    fontWeight: 500
  code:
    fontFamily: 'ui-monospace, Menlo, Consolas, monospace'
    fontSize: '0.85em'
rounded:
  pip: '4px'
  label: '6px'
  base: '12px'
  box: '14px'
  sheet: '20px'
spacing:
  xs: '4px'
  sm: '8px'
  md: '12px'
  lg: '16px'
  xl: '20px'
  2xl: '28px'
components:
  button:
    backgroundColor: '{colors.surface-2}'
    textColor: '{colors.text}'
    typography: '{typography.control}'
    rounded: '{rounded.base}'
    padding: '9px 16px'
    height: '44px'
  button-primary:
    backgroundColor: '{colors.text}'
    textColor: '{colors.on-ink}'
  button-danger:
    backgroundColor: '{colors.late}'
    textColor: '#ffffff'
  chip-active:
    backgroundColor: '{colors.text}'
    textColor: '{colors.on-ink}'
    rounded: '{rounded.base}'
  item-tile:
    textColor: '{colors.on-item}'
    typography: '{typography.tile}'
    rounded: '{rounded.base}'
    size: '46px'
---

# Design System: SubTrack

## Overview

**Creative North Star: "Own colours".** Each subscription and plan is a box in a
colour of its own, the same on Home and in the lists, so you know Netflix before you read it.
Everything around the boxes is ink on white and stays quiet.

The app is opened for seconds, often from a home-screen icon. Home answers "how
much, and by when?" in its first two lines ("Due by 2 January", "3 payments,
€148.81 together"). Totals come after the list.

## Colors

Tokens live in `src/index.css`. Light and dark are peers, driven by
`prefers-color-scheme`.

- **Ink** (`--text`) on `--bg`: text, primary buttons, active chips, the active tab,
  focus rings, the undo notice.
- **Item colours** (`--item-0` to `--item-6`): the only hues. `lib/itemColors.ts`
  picks one from the item's name. An item uses it three ways: solid for the initial
  and a due button, as a 14% tint for the box (36% in dark), and mixed into its muted
  text. All hold 4.5:1 with white.
- **Done grey** (`--item-done`): a plan that is paid off gives its colour back.
- **Late red** (`--late`, as text `--late-text`): overdue labels, errors, and the
  confirm button of a destructive dialog. No item colour comes near it.
- **Surfaces**: `--surface-1` for quiet panels (Settings, totals on wide windows),
  `--surface-2` for the default button.
- **Muted** (`--text-muted`): secondary text, never below 4.5:1. **Field**
  (`--field`): input and chip edges, held to 3:1.

**The Colour Is a Name Rule.** An item colour says which item, never how urgent.
Urgency is the solid button (due inside the window) and the red label (late).

**The Say It Too Rule.** Colour is never the only signal: every row says "In 2 days",
"3 days late" or "Paid off".

Known limit: colours are worked out, not stored. Adding, renaming, deleting or paying
off an item can recolour one that shares its pick.

## Typography

One family, **Onest**, self-hosted from `src/assets/fonts` (SIL OFL) and precached,
so it works offline. Weights 400 to 700. Sizes are in rem and follow the reader's
text size; the tab labels stop growing at 17px so four still fit. Hierarchy comes
from size and weight, never from capitals. Amounts keep
proportional figures: Onest's tabular 1 leaves a gap.

## Layout

One column up to 560px, with a 12px gutter for boxes and 20px for text. From 56.25em
(900px) the navigation becomes a side menu, the lists take two columns, and Home puts
the totals beside what is due. The limit is in em, so large text keeps the phone
layout. The navigation comes before the content in reading and focus order.

Spacing uses the scale above: 12px between boxes, 16px when they sit side by side.
Rows wrap before they squeeze: at 200% text the price drops below the name.

## Elevation & Depth

None. No shadows, no blur. Boxes separate by fill and a gap. A sheet covers the page
over a plain backdrop; the undo notice is solid ink.

## Shapes

Boxes 14px, controls and tiles 12px, sheets 20px, the late label 6px, payment pips
4px. Edges are drawn only on fields, chips and empty states (dashed), and on every
box, button and sheet in Windows high contrast mode.

## Components

- **Item row** (`ItemRow`): 14px radius box in the item's tint. Initial, name, when,
  amount; then progress and notes; then the actions as a strip along the bottom,
  parted by thin gaps in the page colour. Mark paid or Mark renewed fills the strip's
  free space: solid when the item is due, plain when it is not. Undo, edit and delete
  are icons, always visible. The cancel link also has a word, except when the box is
  under 340px wide.
- **Payment progress** (`PaymentProgress`): one pip per payment, up to 12. Above that
  one solid bar. The row states the count in words.
- **Buttons** (`.button`): filled with `--surface-2`, 12px radius, 44px high.
  `-primary` is ink, one per screen. `-danger` is red, in confirm dialogs only. Most
  carry an icon beside the words.
- **Icon buttons** (`.icon-button`): 44px, no fill, for close, dismiss and remove.
- **Text buttons** (`.text-button`): underlined words, for undo in the notice and
  going back on the sign-in screen.
- **Chips** (`.chip`): toggles with a field edge; filled with ink when on.
- **Fields**: label above, 1.5px edge, full ink ring on focus.
- **Navigation** (`TabBar`): icon over a word along the bottom. The active tab is
  bold ink with its icon filled in.
- **Empty state**: a plain sentence or two in a dashed box. On Home it names the next
  charge.
- **Sheet** (`Modal`): bottom sheet on phones, centred from 560px up. Its buttons
  stay in view while a long form scrolls.
- **App mark** (`public/favicon.svg`): three item boxes on ink, one ticked.

## Motion

State feedback only: 150ms on hover and focus, 200ms when a pip fills. Nothing moves
on load. `prefers-reduced-motion` turns all of it off.

## Wording

Say the fact, then stop. "Nothing due in the next 7 days." Buttons name the action
("Add a plan", "Send a test email"). No emoji, no exclamation marks, no praise, no
em dashes.

## Do's and Don'ts

### Do:

- **Do** give every new kind of item the same box, tile and strip.
- **Do** keep icons beside the words on buttons.
- **Do** put a word next to every colour that means something.

### Don't:

- **Don't** use an item colour outside its item, or red for anything but late, failed
  or destructive.
- **Don't** add an accent colour to the shell, a gradient or a shadow.
- **Don't** nest boxes, or put totals in tiles.
- **Don't** rely on an icon alone outside an item's own tools and the close cross.
