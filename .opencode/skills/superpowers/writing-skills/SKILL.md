---
name: writing-skills
description: "Use when creating new skills, editing existing skills, or verifying skills work before deployment"
---

# Writing Skills

**Writing skills IS Test-Driven Development applied to process documentation.**

**Core principle:** If you didn't watch an agent fail without the skill, you don't know if the skill teaches the right thing.

## SKILL.md Structure

```markdown
---
name: "skill-name-with-hyphens"
description: "Use when [specific triggering conditions and symptoms]"
---

# Skill Name

## Overview
What is this? Core principle in 1-2 sentences.

## When to Use
Bullet list with SYMPTOMS and use cases

## Core Pattern
Before/after code comparison

## Quick Reference
Table or bullets for scanning

## Common Mistakes
What goes wrong + fixes
```

## Key Rules

- **Description starts with "Use when..."** - triggering conditions only, NO workflow summary
- **Description in third person** - injected into system prompt
- **Keywords throughout** for search (errors, symptoms, tools)
- **One excellent example** beats many mediocre ones
- **Supporting files only** for tools or heavy reference

## The Iron Law

```
NO SKILL WITHOUT A FAILING TEST FIRST
```

- Run baseline scenario WITHOUT skill - document failures
- Write skill addressing those specific failures
- Run scenarios WITH skill - verify agents now comply
- Close loopholes, re-test until bulletproof
