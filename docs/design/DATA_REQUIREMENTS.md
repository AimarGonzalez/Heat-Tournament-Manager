# Data requirements from the UI design

Requirements only: `docs/DATA_MODEL.md` is NOT modified. Each entry says what the UI needs, where it comes from, and its status.

Statuses: `proposed` (suggested by Claude), `confirmed` (owner agreed), `applied` (already in the data model).

| ID | Requirement | Origin (component) | Status |
|---|---|---|---|
| DR-001 | A way to resolve "the active championship" for the Liga tab (the tab opens its detail page directly). Needs a defined behavior when none is active (e.g. next scheduled one, or last finished). | 01 Bottom navigation | proposed |
| DR-002 | Calendario (monthly view) needs dated items: each race with its date (and possibly championship start/end), queryable by month, past and future. | 01 Bottom navigation | proposed |
