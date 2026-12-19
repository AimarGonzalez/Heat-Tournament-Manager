---
name: heat-code-style
description: "Before writing, changing, refactoring, testing or reviewing code in Heat-Tournament-Manager, read CODE_STYLE.md at the repo root and follow it: task workflow, tests, logic/data separation, functional style. Triggers: any programming task, 'implement', 'add feature', 'fix bug', 'write tests', 'refactor', 'review the code', 'implementa', 'programa', 'arregla', 'escribe tests', 'revisa el código', and when briefing a subagent that will write or review code."
---

# Heat code style

## Overview

This project keeps its coding rules in `CODE_STYLE.md` at the repo root. This skill makes sure those rules are read and applied every time code is written or reviewed, by me or by a subagent.

## Steps

1. Find the repo root (`git rev-parse --show-toplevel`) and check for `CODE_STYLE.md`.
   - Missing → this skill does not apply; continue normally.
2. Read the whole `CODE_STYLE.md` before planning or editing code (re-read it in a new session; it changes).
3. Apply it to the task. In Heat-Tournament-Manager it currently requires:
   - Plan written in `USER_STORIES.md` before coding; implementation and review by separate subagents.
   - Tests for every task; full suite (`npm test`) green; a failing regression test before each bug fix.
   - Logic separated from data: pure rules in `shared/domain`, data access without rules, services orchestrate.
   - Functional style: pure functions, immutability, effects at the edges, no classes unless unavoidable.
   (This list is a reminder only — the file is the source of truth.)
4. When delegating to a subagent (implementer or reviewer), tell it explicitly in the brief: "Read `CODE_STYLE.md` at the repo root first and follow it." Subagents do not inherit this skill.
5. Reviewers check the change against `CODE_STYLE.md` and report each violation with file:line.
6. Before calling the task done, confirm: tests added, suite passes, no rule of `CODE_STYLE.md` broken.
