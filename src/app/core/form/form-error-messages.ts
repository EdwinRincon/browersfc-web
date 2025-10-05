/**
 * Common error messages for form validation
 */
export const FORM_ERROR_MESSAGES = {
  required: (fieldName: string) => `${fieldName} is required`,
  minlength: (fieldName: string, minLength: number) => 
    `${fieldName} must be at least ${minLength} characters`,
  maxlength: (fieldName: string, maxLength: number) => 
    `${fieldName} must be no more than ${maxLength} characters`,
  min: (fieldName: string, min: number) => 
    `${fieldName} must be at least ${min}`,
  max: (fieldName: string, max: number) => 
    `${fieldName} must be no more than ${max}`,
  pattern: (fieldName: string) => 
    `${fieldName} format is invalid`,
  invalidHex: () => 
    'Please enter a valid hex color (e.g., #FF0000)',
  invalidUrl: () => 
    'Please enter a valid URL starting with http:// or https://',
  invalidEmail: () => 
    'Please enter a valid email address',
  invalidPhone: () => 
    'Please enter a valid phone number',
  invalidNumber: (fieldName: string) => 
    `${fieldName} must be a valid number`,
  outOfRange: (fieldName: string, min: number, max: number) => 
    `${fieldName} must be between ${min} and ${max}`,
  invalidAlphanumeric: (fieldName: string) => 
    `${fieldName} can only contain letters, numbers, and spaces`,
  notUnique: (fieldName: string) => 
    `${fieldName} already exists`,
};

/**
 * Helper function to get a user-friendly field name
 */
export function getFieldDisplayName(fieldName: string): string {
  return fieldName
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Helper function to get error message for any validation error
 */
export function getValidationErrorMessage(
  fieldName: string,
  errors: any,
  customDisplayName?: string
): string {
  const displayName = customDisplayName || getFieldDisplayName(fieldName);
  
  if (errors['required']) {
    return FORM_ERROR_MESSAGES.required(displayName);
  }
  
  if (errors['minlength']) {
    return FORM_ERROR_MESSAGES.minlength(displayName, errors['minlength'].requiredLength);
  }
  
  if (errors['maxlength']) {
    return FORM_ERROR_MESSAGES.maxlength(displayName, errors['maxlength'].requiredLength);
  }
  
  if (errors['min']) {
    return FORM_ERROR_MESSAGES.min(displayName, errors['min'].min);
  }
  
  if (errors['max']) {
    return FORM_ERROR_MESSAGES.max(displayName, errors['max'].max);
  }
  
  if (errors['invalidHex']) {
    return FORM_ERROR_MESSAGES.invalidHex();
  }
  
  if (errors['invalidUrl']) {
    return FORM_ERROR_MESSAGES.invalidUrl();
  }
  
  if (errors['invalidEmail']) {
    return FORM_ERROR_MESSAGES.invalidEmail();
  }
  
  if (errors['invalidPhone']) {
    return FORM_ERROR_MESSAGES.invalidPhone();
  }
  
  if (errors['invalidNumber']) {
    return FORM_ERROR_MESSAGES.invalidNumber(displayName);
  }
  
  if (errors['outOfRange']) {
    const { min, max } = errors['outOfRange'];
    return FORM_ERROR_MESSAGES.outOfRange(displayName, min, max);
  }
  
  if (errors['invalidAlphanumeric']) {
    return FORM_ERROR_MESSAGES.invalidAlphanumeric(displayName);
  }
  
  if (errors['notUnique']) {
    return FORM_ERROR_MESSAGES.notUnique(displayName);
  }
  
  if (errors['pattern']) {
    return FORM_ERROR_MESSAGES.pattern(displayName);
  }
  
  return `${displayName} is invalid`;
}