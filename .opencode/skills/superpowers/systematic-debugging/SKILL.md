---
name: systematic-debugging
description: "Use when encountering any bug, test failure, or unexpected behavior, before proposing fixes"
---

# Systematic Debugging

**Core principle:** ALWAYS find root cause before attempting fixes. Symptom fixes are failure.

## The Iron Law

```
NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST
```

## The Four Phases

### Phase 1: Root Cause Investigation

1. **Read Error Messages Carefully** - Don't skip past errors or warnings
2. **Reproduce Consistently** - Can you trigger it reliably?
3. **Check Recent Changes** - Git diff, recent commits, new dependencies
4. **Gather Evidence in Multi-Component Systems** - Add diagnostic instrumentation at each component boundary
5. **Trace Data Flow** - Where does bad value originate? Trace backward.

### Phase 2: Pattern Analysis

1. Find working examples in same codebase
2. Compare against references completely
3. Identify differences (every one, however small)
4. Understand dependencies

### Phase 3: Hypothesis and Testing

1. Form single hypothesis: "I think X is the root cause because Y"
2. Test minimally - smallest possible change, one variable at a time
3. Verify before continuing - Did it work? If not, form NEW hypothesis
4. When you don't know - Say "I don't understand X", don't pretend

### Phase 4: Implementation

1. Create failing test case (simplest possible reproduction)
2. Implement single fix (ONE change at a time, no "while I'm here" improvements)
3. Verify fix (test passes, no other tests broken)
4. If fix doesn't work: If < 3 attempts, return to Phase 1. If >= 3, STOP and question architecture.

## Red Flags - STOP and Follow Process

- "Quick fix for now, investigate later"
- "Just try changing X and see if it works"
- "Add multiple changes, run tests"
- Proposing solutions before tracing data flow
- "One more fix attempt" (when already tried 2+)

**ALL of these mean: STOP. Return to Phase 1.**
