/**
 * Unit tests for validation schemas
 */

import {
  validateGenerateInput,
  generateFormulaSchema,
} from '@/lib/validation/schemas'

describe('Validation Schemas', () => {
  describe('validateGenerateInput', () => {
    it('should validate correct input', () => {
      const result = validateGenerateInput({
        input: 'How to sum column A?',
        platform: 'excel',
      })

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      if (result.success && result.data) {
        expect(result.data.input).toBe('How to sum column A?')
        expect(result.data.platform).toBe('excel')
      }
    })

    it('should reject empty input', () => {
      const result = validateGenerateInput({
        input: '',
        platform: 'excel',
      })

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toBeDefined()
      }
    })

    it('should reject whitespace-only input', () => {
      const result = validateGenerateInput({
        input: '   ',
        platform: 'excel',
      })

      expect(result.success).toBe(false)
    })

    it('should reject invalid platform', () => {
      const result = validateGenerateInput({
        input: 'How to sum?',
        platform: 'invalid',
      })

      expect(result.success).toBe(false)
    })

    it('should accept both excel and google-sheets platforms', () => {
      const excelResult = validateGenerateInput({
        input: 'How to sum?',
        platform: 'excel',
      })
      expect(excelResult.success).toBe(true)

      const sheetsResult = validateGenerateInput({
        input: 'How to sum?',
        platform: 'google-sheets',
      })
      expect(sheetsResult.success).toBe(true)
    })

    it('should trim input whitespace', () => {
      const result = validateGenerateInput({
        input: '  How to sum?  ',
        platform: 'excel',
      })

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      if (result.success && result.data) {
        expect(result.data.input).toBe('How to sum?')
      }
    })

    it('should reject input that is too long', () => {
      const longInput = 'a'.repeat(2001) // Over 2000 char limit
      const result = validateGenerateInput({
        input: longInput,
        platform: 'excel',
      })

      expect(result.success).toBe(false)
    })

    it('should accept input at max length', () => {
      const maxInput = 'a'.repeat(2000) // Exactly 2000 chars
      const result = validateGenerateInput({
        input: maxInput,
        platform: 'excel',
      })

      expect(result.success).toBe(true)
    })
  })

  describe('generateFormulaSchema', () => {
    it('should parse valid schema', () => {
      const result = generateFormulaSchema.safeParse({
        input: 'How to sum?',
        platform: 'excel',
      })

      expect(result.success).toBe(true)
    })

    it('should use default platform when missing', () => {
      const result = generateFormulaSchema.safeParse({
        input: 'How to sum?',
        // platform missing - should default to 'excel'
      })

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.platform).toBe('excel')
      }
    })
  })
})

