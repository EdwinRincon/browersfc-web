import { Injectable, signal, computed } from '@angular/core';
import { FormGroup } from '@angular/forms';


@Injectable({ providedIn: 'root' })
export abstract class BaseEntityFormService<T extends Record<string, any>> {
  protected formSignal = signal<FormGroup | null>(null);
  protected initialDataSignal = signal<T | null>(null);
  private readonly formStateSignal = signal<{ valid: boolean; dirty: boolean; value: any } | null>(null);

  // Public computed signals for components to use
  readonly form = computed(() => this.formSignal());
  
  readonly isModified = computed(() => {
    const form = this.formSignal();
    const initial = this.initialDataSignal();
    const formState = this.formStateSignal();
    
    if (!form || !initial || !formState) return false;
    
    return JSON.stringify(formState.value) !== JSON.stringify(initial);
  });

  readonly isValid = computed(() => {
    const formState = this.formStateSignal();
    return formState?.valid ?? false;
  });
  
  readonly isSaveEnabled = computed(() => {
    return this.isValid() && this.isModified();
  });

  /**
   * Initialize the form with data and start tracking changes
   */
  initialize(form: FormGroup, initialData: T): void {
    this.formSignal.set(form);
    this.initialDataSignal.set({ ...initialData });
    
    // Set initial form state
    this.updateFormState(form);
    
    // Subscribe to form changes to update signals reactively
    form.statusChanges.subscribe(() => {
      this.updateFormState(form);
    });
    
    form.valueChanges.subscribe(() => {
      this.updateFormState(form);
    });
  }

  /**
   * Update form state signal when form changes
   */
  private updateFormState(form: FormGroup): void {
    this.formStateSignal.set({
      valid: form.valid,
      dirty: form.dirty,
      value: form.getRawValue()
    });
  }

  /**
   * Get current form value
   */
  getValue(): T {
    const form = this.formSignal();
    return form ? form.getRawValue() as T : {} as T;
  }

  /**
   * Reset form to initial values
   */
  reset(): void {
    const form = this.formSignal();
    const initial = this.initialDataSignal();
    
    if (form && initial) {
      form.reset(initial);
    }
  }

  /**
   * Update the initial data to current form values (useful after successful save)
   */
  updateInitialData(): void {
    const form = this.formSignal();
    if (form) {
      this.initialDataSignal.set(form.getRawValue() as T);
    }
  }

  /**
   * Mark all form fields as touched to show validation errors
   */
  markAllAsTouched(): void {
    const form = this.formSignal();
    if (form) {
      form.markAllAsTouched();
    }
  }

  /**
   * Check if a specific field has an error
   */
  hasFieldError(fieldName: keyof T): boolean {
    const form = this.formSignal();
    if (!form) return false;
    
    const control = form.get(fieldName as string);
    return !!(control && control.invalid && control.touched);
  }

  /**
   * Get error message for a specific field
   */
  getFieldError(fieldName: keyof T): string | null {
    const form = this.formSignal();
    if (!form) return null;
    
    const control = form.get(fieldName as string);
    if (!(control?.errors && control.touched)) {
      return null;
    }

    return this.getErrorMessage(fieldName, control.errors);
  }

  /**
   * Abstract method to be implemented by specific form services
   * for custom error message handling
   */
  protected abstract getErrorMessage(fieldName: keyof T, errors: any): string;
}