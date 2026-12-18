# MARGO UI design system

**Status:** Initial visual system for the synthetic attendance experience. It is a working design direction, not a frozen brand specification.

## Intent

MARGO should feel like a thoughtful academic space: clear and dependable for institutional work, warm and energizing for students. The supplied references inform the visual language through confident editorial type, generous pacing, focused product scenes, and smooth transitions. They are inspiration, not templates.

## Foundations

- **Color:** deep forest for trust and focus; warm paper for long reading; lime as a precise highlight; muted green-gray for supporting text. Reserve red and amber for meaningful status.
- **Type:** Plus Jakarta Sans for interface and reading; Newsreader italic for a small number of expressive phrases; JetBrains Mono only for technical identifiers and challenge details.
- **Layout:** clear reading order, generous gutters, a strong primary action, and cards only when they group a real task or record. Keep wide dashboards bounded and phone workflows single-column.
- **Shape and depth:** 14–24 px functional radii, fine green-tinted rules, restrained layered shadows. Avoid decorative gradients without a content purpose.
- **Motion:** short entrance and state transitions with a calm ease curve; small hover lift for interactive cards; slow illustration drift only when motion is allowed. Honor `prefers-reduced-motion` and never make motion necessary to understand status.
- **Accessibility:** semantic headings and controls, visible keyboard focus, adequate contrast, touch-friendly controls, understandable status text, and reduced-motion support.

## Core screen patterns

- **Landing:** editorial statement, product-in-context attendance walkthrough, then explicit student, lecturer, and administrator entry points. Clearly label synthetic examples and future capabilities.
- **Sign-in:** role-specific, calm form with a visible path between entry points. Inputs remain readable and keyboard accessible; account permissions are server determined.
- **Student attendance:** welcome and academic context, a clear scan action, an explicit review/confirmation step, then a durable receipt and recent session history. A client challenge or animation never claims more evidence than the server has recorded.
- **Lecturer and administrator:** the same type, spacing, controls, and status language; prioritize the class register and account-management tasks respectively.

## Implementation notes

Current tokens and shared workspace/auth refinements live in `apps/attendance/app/design-system.css`; the existing landing page styles remain in `home.css`, and base controls remain in `style.css`. Extend these sources rather than introducing parallel component styling. Revisit color, typography, and motion with real users during pilot validation.
