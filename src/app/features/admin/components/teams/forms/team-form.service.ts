import { Injectable, inject } from '@angular/core';
import { NonNullableFormBuilder, Validators, FormGroup } from '@angular/forms';

import { BaseEntityFormService, hexColorValidator, urlValidator, getValidationErrorMessage } from '../../../../../core/form';
import { UpdateTeamRequest, TeamResponse } from '../../../../../core/models';
import { TeamEditForm, TeamFormValue } from './team-form.model';

/**
 * Team-specific form service that extends BaseEntityFormService
 * Handles team form creation, validation, and error messages
 */
@Injectable({ providedIn: 'root' })
export class TeamFormService extends BaseEntityFormService<TeamFormValue> {
  private readonly fb = inject(NonNullableFormBuilder);

  /**
   * Build a reactive form for team editing with validation
   */
  buildForm(team?: Partial<UpdateTeamRequest>): FormGroup<TeamEditForm> {
    return this.fb.group({
      full_name: this.fb.control(team?.full_name ?? '', {
        validators: [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(35)
        ]
      }),
      short_name: this.fb.control(team?.short_name ?? '', {
        validators: [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(5)
        ]
      }),
      primary_color: this.fb.control(team?.primary_color ?? '', {
        validators: [
          Validators.required,
          hexColorValidator()
        ]
      }),
      secondary_color: this.fb.control(team?.secondary_color ?? '', {
        validators: [
          Validators.required,
          hexColorValidator()
        ]
      }),
      shield: this.fb.control(team?.shield ?? '', {
        validators: [
          Validators.required,
          urlValidator()
        ]
      }),
      next_match_id: this.fb.control(team?.next_match_id ?? null, {
        validators: [
          Validators.min(1)
        ]
      })
    });
  }

  /**
   * Initialize form with team data
   */
  initializeWithTeam(team: TeamResponse): FormGroup<TeamEditForm> {
    const form = this.buildForm({
      full_name: team.full_name,
      short_name: team.short_name,
      primary_color: team.primary_color,
      secondary_color: team.secondary_color,
      shield: team.shield,
      next_match_id: team.next_match_id ?? null
    });

    const initialData: TeamFormValue = {
      full_name: team.full_name,
      short_name: team.short_name,
      primary_color: team.primary_color,
      secondary_color: team.secondary_color,
      shield: team.shield,
      next_match_id: team.next_match_id ?? null
    };

    this.initialize(form, initialData);
    return form;
  }

  /**
   * Convert form value to UpdateTeamRequest format
   */
  toUpdateRequest(): UpdateTeamRequest {
    const formValue = this.getValue();
    return {
      full_name: formValue.full_name,
      short_name: formValue.short_name,
      primary_color: formValue.primary_color,
      secondary_color: formValue.secondary_color,
      shield: formValue.shield,
      next_match_id: formValue.next_match_id
    };
  }

  /**
   * Team-specific error message handling
   */
  protected getErrorMessage(fieldName: keyof TeamFormValue, errors: any): string {
    // Custom field display names for better UX
    const customDisplayNames: Record<keyof TeamFormValue, string> = {
      full_name: 'Full team name',
      short_name: 'Short name',
      primary_color: 'Primary color',
      secondary_color: 'Secondary color',
      shield: 'Shield URL',
      next_match_id: 'Next match'
    };

    return getValidationErrorMessage(
      fieldName as string,
      errors,
      customDisplayNames[fieldName]
    );
  }

  /**
   * Get individual form controls for template access
   */
  getControls() {
    const form = this.formSignal() as FormGroup<TeamEditForm>;
    if (!form) {
      throw new Error('Form not initialized. Call initializeWithTeam() first.');
    }
    
    return {
      fullName: form.controls.full_name,
      shortName: form.controls.short_name,
      primaryColor: form.controls.primary_color,
      secondaryColor: form.controls.secondary_color,
      shield: form.controls.shield,
      nextMatchId: form.controls.next_match_id
    };
  }

  /**
   * Convenience method to check if a color field has a valid value for preview
   */
  isValidColor(fieldName: 'primary_color' | 'secondary_color'): boolean {
    const form = this.formSignal() as FormGroup<TeamEditForm>;
    if (!form) return false;
    
    const control = form.controls[fieldName];
    return control.valid && !!control.value;
  }

  /**
   * Get color value for preview (returns fallback if invalid)
   */
  getColorValue(fieldName: 'primary_color' | 'secondary_color', fallback: string = '#f5f5f5'): string {
    const form = this.formSignal() as FormGroup<TeamEditForm>;
    if (!form) return fallback;
    
    const control = form.controls[fieldName];
    // Cache validity check to avoid calling isValidColor which would fetch form again
    const isValid = control.valid && !!control.value;
    return isValid ? control.value : fallback;
  }
}