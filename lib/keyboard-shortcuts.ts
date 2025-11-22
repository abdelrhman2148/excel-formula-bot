/**
 * Keyboard shortcuts utility
 * Handles global keyboard shortcuts for the application
 */

export type KeyboardShortcut = {
  key: string
  ctrl?: boolean
  meta?: boolean
  shift?: boolean
  alt?: boolean
  handler: () => void
  description: string
}

/**
 * Register keyboard shortcuts
 */
export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[]) {
  if (typeof window === 'undefined') return

  const handleKeyDown = (event: KeyboardEvent) => {
    for (const shortcut of shortcuts) {
      const ctrlMatch = shortcut.ctrl ? event.ctrlKey : !event.ctrlKey
      const metaMatch = shortcut.meta ? event.metaKey : !event.metaKey
      const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey
      const altMatch = shortcut.alt ? event.altKey : !event.altKey
      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase()

      if (ctrlMatch && metaMatch && shiftMatch && altMatch && keyMatch) {
        // Don't trigger if user is typing in input/textarea
        const target = event.target as HTMLElement
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
          // Allow Ctrl/Cmd shortcuts in inputs
          if (shortcut.ctrl || shortcut.meta) {
            event.preventDefault()
            shortcut.handler()
          }
        } else {
          event.preventDefault()
          shortcut.handler()
        }
        break
      }
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }
}

/**
 * Common keyboard shortcuts
 */
export const COMMON_SHORTCUTS = {
  GENERATE: {
    key: 'Enter',
    ctrl: true,
    description: 'Generate formula',
  },
  COPY: {
    key: 'c',
    ctrl: true,
    description: 'Copy formula',
  },
  FOCUS_INPUT: {
    key: '/',
    description: 'Focus input',
  },
} as const


