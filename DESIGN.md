# Design Brief — Bear Open World Roleplay

## Direction
Emergency dispatch control center aesthetic. Dark forest environment with gold accents for authority and precision. Minimal, high information density. Authoritative tone for admin/owner interfaces.

## Palette
| Color | OKLCH | Purpose |
|-------|-------|---------|
| Background | 0.13 0.018 160 | Primary surface, dark forest |
| Foreground | 0.96 0.004 100 | Text, near-white |
| Primary/Gold | 0.7 0.115 75 | CTAs, highlights, dispatch urgency |
| Secondary/Moss | 0.3 0.055 155 | Secondary UI, role badges |
| Card | 0.16 0.02 155 | Elevated surfaces, content containers |
| Destructive | 0.577 0.245 27 | Alerts, violations, rejections |
| Success | 0.6 0.12 141 | Approvals, safe actions |
| Warning | 0.77 0.15 67 | Cautions, access attempts |
| Info | 0.62 0.15 260 | Informational, Discord integration |

## Typography
| Level | Font | Scale |
|-------|------|-------|
| Display | Bricolage Grotesque | 28–32px, 700–800 weight |
| Body | Plus Jakarta Sans | 14–16px, 400–600 weight |
| Mono | Geist Mono | 12–14px, code & access logs |

## Structural Zones
| Zone | BG | Border | Elevation |
|------|----|---------|----|
| Header/Nav | nav-bg 0.82 opacity | 1px border-border | Subtle |
| Content Panels | card elevated | 1px border-border | Raised |
| Admin Forms | input 0.22 0.02 155 | Focus: gold ring | Inline |
| Access Log | muted/20 | destructive for violations | Table density |

## Component Patterns
- Discord button: gold bg, dark text, full-width in login forms
- Role badges: semantic colors (moss for member, gold for admin, destructive for violation)
- Access violation alert: destructive border-left, alert shadow, monospace timestamp
- Password form: secondary styling, geist mono for code input
- Owner panel cards: card bg with gold-lg shadow on hover, elevated hierarchy

## Motion
- Smooth transitions: 0.3s cubic-bezier(0.4, 0, 0.2, 1)
- Gold glow on interactive elements
- Alert pulse for violation notifications
- Form focus: ring expansion with gold accent

## Constraints
- No default Tailwind colors
- All interactive elements must show gold accent on interaction
- Admin panels require clear zone separation
- Monospace for timestamps, IDs, access logs
- Maintain ≥7:1 contrast on critical paths

## Differentiation
Emergency dispatch visual language applied to game admin — conveying authority, precision, and real-time control through color, typography scale, and layout density.
