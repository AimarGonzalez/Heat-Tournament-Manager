# Bottom nav active-tab palette

Owner-picked colour combinations, 24 in total (2027-01-01; the three `*-8` entries are the neutral/black ones) for the active-tab marker (worn tyre track on a flat fill). Reference them by name, e.g. `medium-3`. Source data: `palette.json`; render: `01-bottom-nav/proposed/01-bottom-nav-palette-dither.png`.

Rule: `dark` uses white text/icon, `medium` and `light` use near-black (`#1A1919`). Outline = fill colour (3px). Tread fade: see the dither chosen in `components/01-bottom-nav.md` (tread only).

| Name | Fill | Tread | Text | Hue |
|---|---|---|---|---|
| dark-1 | `#E72323` | `#680808` | `#FFFFFF` | 0° |
| dark-2 | `#E76423` | `#682808` | `#FFFFFF` | 20° |
| dark-3 | `#E9AF01` | `#87680D` | `#FFFFFF` | 45° |
| dark-4 | `#1A9931` | `#0B4616` | `#FFFFFF` | 131° |
| dark-5 | `#2385B3` | `#0D4F6E` | `#FFFFFF` | 199° |
| dark-6 | `#6A80E2` | `#163CE3` | `#FFFFFF` | 229° |
| dark-7 | `#B86AE2` | `#6F12A1` | `#FFFFFF` | 279° |
| dark-8 | `#474747` | `#0F0F0F` | `#FFFFFF` | grey |
| medium-1 | `#FEB9B9` | `#E58080` | `#1A1919` | 0° |
| medium-2 | `#FED8B4` | `#EEA968` | `#1A1919` | 29° |
| medium-3 | `#FEEBB4` | `#EECD68` | `#1A1919` | 45° |
| medium-4 | `#D7F3C4` | `#8BC266` | `#1A1919` | 96° |
| medium-5 | `#D5EBF6` | `#9EC4D6` | `#1A1919` | 200° |
| medium-6 | `#C4CCF3` | `#6677C2` | `#1A1919` | 229° |
| medium-7 | `#EBD5F6` | `#C49ED6` | `#1A1919` | 280° |
| medium-8 | `#C4C4C4` | `#8A8A8A` | `#1A1919` | grey |
| light-1 | `#FFA8A8` | `#FEF6F6` | `#1A1919` | 0° |
| light-2 | `#FFCEA8` | `#FEF9F6` | `#1A1919` | 26° |
| light-3 | `#FFE9A8` | `#FEFCF6` | `#1A1919` | 45° |
| light-4 | `#9EE6A0` | `#F6FEF7` | `#1A1919` | 122° |
| light-5 | `#9EE1E6` | `#F6FDFE` | `#1A1919` | 184° |
| light-6 | `#9EBCE6` | `#F6F9FE` | `#1A1919` | 215° |
| light-7 | `#C49EE6` | `#FAF6FE` | `#1A1919` | 272° |
| light-8 | `#C4C4C4` | `#FAFAFA` | `#1A1919` | grey |

Notes: the `light-*` treads are almost white, so the tread is barely visible on the fill. `dark-3` (yellow) and `dark-6` (periwinkle) have low contrast with white text.
