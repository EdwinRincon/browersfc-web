import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validates hex color format (#FFFFFF)
 */
export function hexColorValidator(): ValidatorFn {
  const hexColorPattern = /^#[0-9A-Fa-f]{6}$/;
  
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null; // Let required validator handle empty values
    
    return hexColorPattern.test(control.value) 
      ? null 
      : { invalidHex: { value: control.value } };
  };
}

/**
 * Validates URL format (http:// or https://)
 */
export function urlValidator(): ValidatorFn {
  const urlPattern = /^https?:\/\/.+/;
  
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null; // Let required validator handle empty values
    
    return urlPattern.test(control.value) 
      ? null 
      : { invalidUrl: { value: control.value } };
  };
}

/**
 * Validates email format
 */
export function emailValidator(): ValidatorFn {
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    
    return emailPattern.test(control.value) 
      ? null 
      : { invalidEmail: { value: control.value } };
  };
}

/**
 * Validates phone number format (international or local)
 */
export function phoneValidator(): ValidatorFn {
  const phonePattern = /^[+]?[1-9]\d{0,15}$/;
  
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    
    return phonePattern.test(control.value.replace(/[\s-()]/g, '')) 
      ? null 
      : { invalidPhone: { value: control.value } };
  };
}

/**
 * Validates that a number is within a specific range
 */
export function rangeValidator(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    
    const numValue = Number(control.value);
    if (isNaN(numValue)) {
      return { invalidNumber: { value: control.value } };
    }
    
    if (numValue < min || numValue > max) {
      return { outOfRange: { min, max, actual: numValue } };
    }
    
    return null;
  };
}

/**
 * Validates that a string contains only alphanumeric characters and spaces
 */
export function alphanumericValidator(): ValidatorFn {
  const alphanumericPattern = /^[a-zA-Z0-9\s]*$/;
  
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    
    return alphanumericPattern.test(control.value) 
      ? null 
      : { invalidAlphanumeric: { value: control.value } };
  };
}

/**
 * Validates that a value is unique within a provided array
 */
export function uniqueValidator(existingValues: string[], caseSensitive: boolean = false): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    
    const value = caseSensitive ? control.value : control.value.toLowerCase();
    const values = caseSensitive ? existingValues : existingValues.map(v => v.toLowerCase());
    
    return values.includes(value) 
      ? { notUnique: { value: control.value } }
      : null;
  };
}