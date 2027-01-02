# UI icons

Own line icons used by the accepted mocks (24x24 grid, `currentColor`, stroke 1.9, round caps). Extracted from the inline SVGs of `01-bottom-nav` and `02-top-bar`; these are the source of truth for the app, copy them instead of redrawing.

| File | Use |
|---|---|
| `calendar.svg` | Calendar tab (bottom nav) |
| `league.svg` | League tab (bottom nav): chequered flag |
| `trophy.svg` | Trophies tab (bottom nav) |
| `burger.svg` | Menu button (top bar, opens side drawer) |
| `back.svg` | Back button (top bar) |
| `user.svg` | User / profile (top bar) |
| `more-vertical.svg` | Overflow menu (top bar) |

Rules:
- Colour comes from CSS (`color`), never hard-coded in the file.
- New icons: same grid, stroke width and round caps; add them here and to this table.
- Third-party icons seen in the Ludoya / aftergame captures are references only (not copied). The HEAT icons in `docs/design reference/heat-manuals/assets/icons/` are rulebook art for local reference, not UI icons.
