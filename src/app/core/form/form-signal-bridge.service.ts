import { Injectable, signal, computed } from '@angular/core';
import { FormGroup } from '@angular/forms';

/**
 * Service to bridge Angular reactive forms with signals
 * Converts form state (valid, dirty, etc.) into reactive signals
 */
@Injectable({ providedIn: 'root' })
export class FormSignalBridgeService {
  private readonly formStateSignal = signal<{
    valid: boolean;
    dirty: boolean;
  } | null>(null);

  readonly formState = computed(() => this.formStateSignal());

  /**
   * Connect a FormGroup to signals by subscribing to its status changes
   */
  connectForm(form: FormGroup): void {
    // Initial state
    this.updateFormState(form);

    // Subscribe to form changes - both status and value changes can affect valid/dirty
    form.statusChanges.subscribe(() => {
      this.updateFormState(form);
    });

    form.valueChanges.subscribe(() => {
      this.updateFormState(form);
    });
  }

  private updateFormState(form: FormGroup): void {
    this.formStateSignal.set({
      valid: form.valid,
      dirty: form.dirty
    });
  }

  /**
   * Get reactive save enabled state as a computed signal
   */
  readonly saveEnabled = computed(() => {
    const state = this.formState();
    return !!(state?.valid && state?.dirty);
  });
}