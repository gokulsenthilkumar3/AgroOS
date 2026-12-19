---
name: AgroOS Human Farm Workspace
version: 1.0
status: active
product_type: operational-web-application
fonts:
  ui: Instrument Sans Variable
  editorial: Newsreader Variable
colors:
  canvas: "#F6F4EE"
  surface: "#FFFDF8"
  ink: "#18251E"
  moss: "#2F6E4F"
  harvest: "#B7791F"
---

# AgroOS design direction

AgroOS should feel like a calm farm office at the start of a working day: clear priorities, familiar language, and enough context to make a decision without hunting through dashboards. It is an operational product, not a collection of promotional cards.

## Experience principles

1. **Work before decoration.** Lead with today’s tasks, exceptions, and next actions. Visual effects never compete with the farm record.
2. **One workspace, many enterprises.** Farms, crops, animals, commerce, and services share navigation and context while retaining domain-specific workflows.
3. **Readable in the field.** Body copy starts at 16 px, metadata at 13–14 px, controls are at least 44 px, and layouts remain usable in sunlight, at 200% zoom, and on a phone.
4. **Confidence through provenance.** Live, sandbox, stale, and advisory data are labelled. Risk and AI output always include an explanation and timestamp.
5. **Calm feedback.** Success, empty, loading, offline, and error states explain what happened and what the user can do next.

## Typography

- **Application UI:** Instrument Sans Variable, self-hosted through the application bundle.
- **Knowledge and news:** Newsreader Variable for article titles and long-form reading only.
- **Fallback:** Segoe UI and system sans-serif when a font asset has not loaded.
- **Body:** 16 px minimum, line-height 1.6.
- **Metadata:** 13–14 px, sentence case, never low-contrast uppercase microcopy.
- **Headings:** compact hierarchy with restrained letter spacing. Use weight and spacing before increasing size.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| Canvas | `#F6F4EE` | Page background |
| Surface | `#FFFDF8` | Primary work surfaces |
| Ink | `#18251E` | Main text and high-emphasis icons |
| Moss | `#2F6E4F` | Primary action and healthy status |
| Harvest | `#B7791F` | Attention, due work, commerce accent |

Status colours must combine colour with text or an icon. Authenticated pages use opaque surfaces and quiet borders; translucent glass, decorative gradients, and glow effects are not part of the core interface.

## Spacing and shape

- Base spacing unit: 4 px, with common steps at 8, 12, 16, 20, 24, 32, 40, and 48 px.
- Controls: 44 px minimum height.
- Work panels: 12–16 px radius. Pills are reserved for filters, states, and compact tags.
- Shadows are rare and shallow. Borders and spacing provide most hierarchy.
- Cards represent independent objects only. Operational content uses lists, tables, timelines, split panes, and grouped sections.

## Navigation and context

The primary information architecture is:

```text
Today
├── Work: Farms, Crops, Animals, Tasks, Sensors
├── Sell: Products, Orders, Co-op, Storage, Logistics
├── Insights: Analytics, Weather, Prices, News, Advisor
└── Manage: Team, Billing, Integrations, Administration
```

Customers use a separate vocabulary: Home, Shop, Orders, Services, Notifications, and Account. Desktop uses a restrained left rail. Mobile uses a five-item bottom bar and a full-screen “More” drawer. Organisation and farm context stay visible and every switch is validated by the server before data is loaded.

## Interaction

- Focus rings are visible on every keyboard-operable control.
- Hover is never the only way to reveal an action.
- Motion is limited to state changes, drawer entry, and progress feedback. Reduced-motion preferences remove non-essential transitions.
- Destructive actions require explicit confirmation and explain scope.
- Forms preserve recoverable drafts and show validation beside the field in plain language.

## Responsive behaviour

- **Phone:** five-item bottom navigation, single-column work areas, full-width forms and drawers.
- **Tablet:** compact rail or two-column layouts where reading order remains clear.
- **Desktop:** 248 px navigation rail and contextual work area with a readable maximum width.
- **Wide dashboard:** additional space improves comparison; it does not stretch prose or create decorative columns.

## Accessibility acceptance

- WCAG 2.2 AA contrast for text and controls.
- 44 × 44 px pointer targets wherever practical.
- Logical heading order, landmarks, current-page state, useful labels, and status announcements.
- Complete keyboard operation, including drawers and command search.
- Usable at 200% zoom without horizontal page scrolling.
- `prefers-reduced-motion` disables non-essential animation and smooth scrolling.

