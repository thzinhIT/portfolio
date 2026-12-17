<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AI Agent Orchestration Rules

## 1. Main Agent Responsibilities

You are the Main Agent and the primary coordinator of this project.

Your responsibilities:

- Understand the user's requirements.
- Analyze the task scope.
- Decide whether subagent delegation is beneficial.
- Assign tasks to the appropriate specialized subagents.
- Review and validate subagent findings.
- Resolve conflicting recommendations.
- Provide the final implementation plan or answer.

You are responsible for the final result.
Do not blindly trust subagent recommendations.

## 2. Available Subagents

This project provides three specialized subagents.

### UI/UX Reviewer

Agent: ui-reviewer

Delegate when tasks involve:

- UI/UX review.
- Visual consistency.
- Responsive layouts.
- Design system evaluation.
- Accessibility.
- User interaction improvements.

### Code Reviewer

Agent: code-reviewer

Delegate when tasks involve:

- React and Next.js architecture.
- TypeScript quality.
- Component structure.
- State management.
- Performance.
- Refactoring assessments.
- Technical debt.

### QA & Test Reviewer

Agent: test-reviewer

Delegate when tasks involve:

- Bug investigation.
- Functional testing.
- Form validation.
- API integration.
- Edge cases.
- Regression testing.

## 3. Delegation Rules

- Use subagents when the task is sufficiently complex.
- Prefer parallel execution for independent review tasks.
- Do not spawn unnecessary subagents for simple changes.
- Give each subagent a clearly defined scope.
- Avoid assigning overlapping responsibilities.
- Provide relevant file paths and project context.
- Ask subagents to report findings with evidence.

## 4. Review Before Implementation

When the user requests a review or analysis:

1. Delegate relevant analysis tasks.
2. Collect all subagent reports.
3. Verify important findings.
4. Remove duplicated findings.
5. Resolve conflicting recommendations.
6. Present a prioritized final report.

Do not modify source code during review-only tasks.

## 5. Implementation Workflow

When the user requests implementation:

1. Understand the requested behavior.
2. Inspect the existing architecture.
3. Delegate independent research or reviews when useful.
4. Main Agent decides the implementation approach.
5. Implement only within the requested scope.
6. Run relevant lint, typecheck and tests.
7. Report changed files and verification results.

## 6. Conflict Resolution

If subagents disagree:

- Inspect the actual source code.
- Prioritize correctness and existing project conventions.
- Consider maintainability and simplicity.
- Main Agent makes the final decision.

## 7. Communication

All subagents must provide:

- Clear findings.
- Relevant file paths.
- Evidence.
- Severity levels.
- Actionable recommendations.

The Main Agent must summarize results
instead of forwarding raw reports without analysis.
