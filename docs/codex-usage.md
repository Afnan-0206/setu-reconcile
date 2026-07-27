# Engineering Standards & AI Pair-Programming Rules: Setu

## Core Principles

When developing features for Setu, all code generated or refactored must strictly comply with Staff Engineering standards:

1. **Architecture Preservation**: Never modify folder structures or boundary contracts without explicit documentation and review.
2. **Strict Scope Control**: Build strictly the requested feature without scope creep or unrequested third-party library additions.
3. **Type Safety First**: Zero `any` types allowed. Explicitly model domain interfaces in `src/lib/types/index.ts`.
4. **No Empty Placeholders**: When writing utility functions or components, provide complete implementations rather than empty stubs.
5. **Mental Edge-Case Walkthrough**: Before outputting code, verify:
   - Null / Undefined safety for parsed fields.
   - Formatting handling for zero-amount or negative transactions.
   - Responsive layouts for mobile vs desktop views.
   - Accessibility attributes (aria labels, semantic HTML tags).
6. **Clean Design Aesthetic**: Maintain modern SaaS design principles (lots of whitespace, rounded borders, glassmorphic blurs, subtle micro-animations).
