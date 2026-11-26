# Rose Studio visual design

Rose Studio is the visual direction for Claude Exam Practice. Apply it across
the site. Blush surfaces and plum controls give the study experience a calm
base. Persimmon adds warmth and makes the Claude Code connection visible in
the header and terminal. Fine pixel-art characters and small terminal
details give the game a retro/modern feel.

This guide covers the visual identity. Page layout and screen structure are
open design decisions.

## Color palette

| Role | Color | Use |
| --- | --- | --- |
| Blush background | `#F8F3F4` | Default page background |
| Warm white | `#FFFCFB` | Cards and panels, text on plum buttons |
| Dark plum ink | `#322633` | Headings and body text |
| Muted plum ink | `#655462` | Secondary copy and metadata |
| Soft mauve border | `#E8DBE4` | Panel edges and dividers |
| Plum | `#78465D` | Primary actions, links, and focus outlines |
| Plum tint | `#EFE0EB` | Selected controls and inline code backgrounds |
| Persimmon | `#E7713F` | Header rule, active navigation underline, and evidence accent |
| Deep persimmon | `#9A3918` | Brand mark background and orange text on light surfaces |
| Peach tint | `#FBE2D5` | Context labels, unread badges, and evidence backgrounds |
| Peach glow | `#F5BFA6` | Soft halo around decorative terminal art, fading into the peach tint |
| Light persimmon | `#FCA16D` | Command prompt and cursor on the dark terminal |
| Progress orange | `#C1542B` | Practice progress fill against the plum tint |
| Success green | `#3B654F` | Supporting color for success feedback |

The dark terminal uses `#392F40` for the surface, `#F7EDF5` for primary text,
`#CDBBD0` for secondary text, `#FFB49E` for secondary highlights, and
`#66546D` for panel edges.

Use plum for the main action. Repeat persimmon in small visible details
throughout the page. Use the deeper shade for orange text on light tints.
Define shared colors as CSS custom properties and use labels or icons alongside
color for feedback and status.

## Typography

| Use | CSS font stack | Treatment |
| --- | --- | --- |
| Headings, body, navigation, and controls | `"Segoe UI", system-ui, sans-serif` | Semibold or bold headings and actions, regular-weight reading text |
| Code, file paths, terminal prompts, and short technical labels | `Consolas, "Liberation Mono", monospace` | Monospace for technical details and compact labels |

### Header wordmark

Use the [approved Adventure wordmark](../site/assets/wordmark-adventure-blink.svg)
for “Claude Exam Practice.” Its custom, regular-weight pixel lettering has
fine stepped curves and open counters. Use the artwork directly to preserve
the letterforms and spacing. “Claude” is orange, “Exam Practice” is dark plum
(`#322633`), and the plum underscore (`#78465D`) blinks on a 1.4-second
cycle. It stays visible when reduced motion is enabled.

Pair it with the [retro PC logo](../site/assets/retro-pc-icons/retro-pc.png).
The transparent artwork combines a peach monitor and keyboard, a checked quiz
answer, and short blue and pink scanlines. Display it at its natural aspect
ratio, 72 px tall on desktop and 48 px on mobile.

## Components and artwork

Use the [retro icon guide](retro-icons.md) for icon shapes, color roles,
small-size exports, and animated feedback.

- Use rounded panels, pill-shaped primary buttons, fine borders, and light
  shadows. Keep question text, answer choices, and explanations easy to scan.
- Use the `>_` mark, subtle grid lines, and terminal-style labels as recurring
  retro details. Show recognizable Claude Code artifacts such as `CLAUDE.md`
  and `.claude/rules/` when they support the content.
- Draw characters as fine pixel-art adventure-game portraits, with expressive
  features, crisp pixel detail, a restrained palette, and carefully controlled
  shading. Combine retro character art with the modern Rose Studio interface.
  Check that faces read clearly at inbox avatar size. Use the
  [approved base portraits](../site/assets/characters/README.md) as identity
  references for future variants. This direction was confirmed on 24 November
  2026 and supersedes the earlier smooth-contour portrait guidance.
- Use visible keyboard focus and respect reduced-motion preferences for any
  animation.

[Rose Studio and Persimmon reference mockup](https://chatgpt.com/library?file_id=libfile_b97a2887272c8191811fb8f90a15f132&account_id=personal)
