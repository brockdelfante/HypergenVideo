import { describe, it, expect } from 'vitest'
import { validateProjectInput } from './validate'

describe('validateProjectInput', () => {
  it('should return error if name is empty', () => {
    const errors = validateProjectInput('social-square', {}, '')
    expect(errors).toContainEqual({ field: 'name', message: 'Project name is required' })
  })

  it('should return error if templateId is unknown', () => {
    const errors = validateProjectInput('unknown-template', {}, 'My Project')
    expect(errors).toContainEqual({ field: 'templateId', message: 'Unknown template: unknown-template' })
  })

  it('should return errors if required fields are missing', () => {
    const errors = validateProjectInput('social-square', {}, 'My Project')
    expect(errors.length).toBeGreaterThan(0)
    expect(errors).toContainEqual({ field: 'headline', message: 'Headline is required' })
  })

  it('should return error if field exceeds maxLength', () => {
    const longHeadline = 'a'.repeat(61)
    const errors = validateProjectInput('social-square', { headline: longHeadline }, 'My Project')
    expect(errors).toContainEqual({ field: 'headline', message: 'Headline must be 60 characters or fewer' })
  })

  it('should return no errors for valid input', () => {
    const fields = {
      headline: 'Hello World',
      subtext: 'This is a test',
      bgColor: '#ffffff',
      accentColor: '#000000',
      textColor: '#000000',
      ctaText: 'Click Me'
    }
    const errors = validateProjectInput('social-square', fields, 'My Project')
    expect(errors.length).toBe(0)
  })
})
