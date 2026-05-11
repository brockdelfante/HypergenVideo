import { getTemplate } from './templates'

export interface ValidationError {
  field: string
  message: string
}

export function validateProjectInput(
  templateId: string,
  fields: Record<string, string>,
  name: string,
): ValidationError[] {
  const errors: ValidationError[] = []

  if (!name || name.trim().length === 0) {
    errors.push({ field: 'name', message: 'Project name is required' })
  }

  const template = getTemplate(templateId)
  if (!template) {
    errors.push({ field: 'templateId', message: `Unknown template: ${templateId}` })
    return errors
  }

  for (const fieldDef of template.fields) {
    const value = fields[fieldDef.key] ?? ''
    if (!value || value.trim().length === 0) {
      errors.push({ field: fieldDef.key, message: `${fieldDef.label} is required` })
    } else if (fieldDef.maxLength && value.length > fieldDef.maxLength) {
      errors.push({
        field: fieldDef.key,
        message: `${fieldDef.label} must be ${fieldDef.maxLength} characters or fewer`,
      })
    }
  }

  return errors
}
