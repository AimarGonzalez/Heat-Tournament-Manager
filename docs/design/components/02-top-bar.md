# Top bar

Status: decided (owner approved the accepted image, 2027-01-02; `../02-top-bar/accepted/02-top-bar-full.png`, overview `../02-top-bar/02-top-bar-accepted.png`, source `../02-top-bar/accepted/02-top-bar-accepted.html`). Proposals A-D and the colour options are kept in `../02-top-bar/proposed/`.

## Style
- Colour: pure white (`#FFFFFF`), same as the bottom nav and the side drawer. No texture, no hairline borders.
- Elevation: the bars sit above the body, shown with a shadow instead of a line. Top bar: `0 3px 10px rgba(0,0,0,.14)` (down). Bottom nav: `0 -3px 10px rgba(0,0,0,.14)` (up).
- With a sub-header, the shadow moves to the sub-header (solid white, no border) and the top bar has none.
- The side drawer and its scrim sit above both bars (the scrim darkens the top and bottom bars too).
- Title: left-aligned, bold italic display font.
- Avatar without photo: apple-green fill, dark grey outline, initials.
- Height and spacing: see the accepted page; the gap before the burger is constant.

## Content shown (left to right)
- Title (page title; "HEAT" on Inicio).
- User area: avatar for a signed-in user; `LOGIN` button for anónimo.
- Burger on the right of the avatar; opens the side drawer from the right.
- Admin: same avatar plus a red `ADM` tag with white text.
- Detail pages: back arrow on the left of the title; long titles are truncated with an ellipsis.
- No notifications bell.
- Sub-header (pattern D): back arrow, two-line title, overflow menu. Accepted as an available pattern, no use assigned yet.

## States
- Anónimo: `LOGIN` button, no avatar. It must not overlap the burger.
- Jugador: avatar.
- Admin: avatar + `ADM` tag.
- Long title: truncated.
- Drawer open: drawer above the bars, scrim over the rest.

## References
- Ludoya top bar (burger left, title, overflow menu), aftergame top bar (burger, search, notifications): see `docs/design reference/README.md`.
- Icons: `../assets/icons/` (`burger`, `back`, `user`, `more-vertical`).

## Data requirements
None new. Initials come from the player name; the role decides the `ADM` tag (see `../DATA_REQUIREMENTS.md` for the existing DR-ids).

## Open questions
- Where the sub-header is used (none assigned yet).
- Notifications bell: decided no (2027-01-02); revisit only if notifications are added.
