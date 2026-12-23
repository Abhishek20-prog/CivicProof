// Global test setup for Vitest (jsdom environment)
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

// Import i18n to initialize it before tests run
import '../i18n'
export {}
