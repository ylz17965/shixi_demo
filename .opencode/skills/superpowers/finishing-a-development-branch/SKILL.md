---
name: finishing-a-development-branch
description: "Use when implementation is complete, all tests pass, and you need to decide how to integrate the work"
---

# Finishing a Development Branch

**Core principle:** Verify tests → Present options → Execute choice → Clean up.

## The Process

### Step 1: Verify Tests

Run project's test suite. If tests fail, stop. Don't proceed until tests pass.

### Step 2: Present Options

Present exactly these 4 options:

```
1. Merge back to <base-branch> locally
2. Push and create a Pull Request
3. Keep the branch as-is (I'll handle it later)
4. Discard this work
```

### Step 3: Execute Choice

**Option 1: Merge Locally** - Switch to base, pull, merge, verify tests, delete feature branch

**Option 2: Push and Create PR** - Push branch, create PR with summary and test plan

**Option 3: Keep As-Is** - Report branch name and worktree path. Don't cleanup.

**Option 4: Discard** - Require typed "discard" confirmation. Then delete branch.

### Step 4: Cleanup Worktree

For Options 1, 2, 4: Remove worktree if applicable.
For Option 3: Keep worktree.

## Red Flags

**Never:**
- Proceed with failing tests
- Merge without verifying tests on result
- Delete work without confirmation
- Force-push without explicit request
