# TAYA-STEPS accessibility and interaction specification

The application is designed toward WCAG 2.2 AA evaluation and follows Health Design System and GOLD interaction conventions.

## Implemented foundations

- semantic headings and landmarks
- skip link to main content
- native buttons, radios, checkboxes and selects
- visible keyboard focus
- dedicated short-message live region rather than making the full application a live region
- error summary focus for required feedback items
- reduced-motion support
- responsive layouts down to narrow mobile widths
- contained horizontal scrolling for comparison tables when required
- plain-language service-feature explanations before choice tasks
- explicit distinction between indifference and uncertainty
- confirmation before a preference response updates the model
- Quick Exit with Escape-key support, DOM clearing and replacement navigation

## Manual evaluation required before live use

1. keyboard-only navigation
2. VoiceOver with Safari
3. NVDA with Chrome or Firefox
4. 200% zoom
5. 400% zoom
6. mobile portrait and landscape
7. colour-contrast audit against the final production palette
8. touch-target review
9. focus-order and focus-not-obscured review
10. form error recovery
11. reduced-motion behaviour
12. cognitive and usability testing with adolescents aged 12 to 15

The repository does not claim formal WCAG conformance until these checks are completed on the final live build.
