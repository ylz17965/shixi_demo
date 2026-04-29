---
name: using-git-worktrees
description: "Use when starting feature work that needs isolation from current workspace or before executing implementation plans"
---

# Using Git Worktrees

**Core principle:** Systematic directory selection + safety verification = reliable isolation.

## Directory Selection Process

1. Check for existing `.worktrees/` or `worktrees/` directories
2. Check CLAUDE.md for preferences
3. If neither found, ask user preference

## Safety Verification

**MUST verify directory is ignored before creating worktree:**

```bash
git check-ignore -q .worktrees 2>/dev/null
```

If NOT ignored: Add to .gitignore, commit, then proceed.

## Creation Steps

1. Detect project name
2. Create worktree with new branch: `git worktree add "$path" -b "$BRANCH_NAME"`
3. Run project setup (npm install, cargo build, etc.)
4. Verify clean test baseline
5. Report location

## Red Flags

**Never:**
- Create worktree without verifying it's ignored (project-local)
- Skip baseline test verification
- Proceed with failing tests without asking
- Assume directory location when ambiguous
