import { Injectable, inject } from '@angular/core';
import { NonNullableFormBuilder, Validators, FormGroup } from '@angular/forms';

import { 
  BaseEntityFormService, 
  rangeValidator,
  getValidationErrorMessage 
} from '../../../../../core/form';
import { PlayerEditForm, PlayerFormValue } from './player-form.model';
import { PlayerResponse, UpdatePlayerRequest, PlayerPosition, PlayerFoot } from '../../../../../core/models';

/**
 * Player form service for admin CRUD operations
 * Handles player form creation, validation, and error messages
 */
@Injectable({ providedIn: 'root' })
export class PlayerFormService extends BaseEntityFormService<PlayerFormValue> {
  private readonly fb = inject(NonNullableFormBuilder);

  // Position options for dropdown
  readonly positionOptions: { value: PlayerPosition; label: string }[] = [
    { value: 'por', label: 'Portero' },
    { value: 'ceni', label: 'Central Izquierdo' },
    { value: 'cend', label: 'Central Derecho' },
    { value: 'lati', label: 'Lateral Izquierdo' },
    { value: 'latd', label: 'Lateral Derecho' },
    { value: 'med', label: 'Centrocampista' },
    { value: 'del', label: 'Delantero' },
    { value: 'deli', label: 'Delantero Izquierdo' },
    { value: 'deld', label: 'Delantero Derecho' }
  ];

  // Foot options for dropdown
  readonly footOptions: { value: PlayerFoot; label: string }[] = [
    { value: 'L', label: 'Izquierdo' },
    { value: 'R', label: 'Derecho' }
  ];

  /**
   * Build a reactive form for player editing with validation
   */
  buildForm(player?: Partial<PlayerFormValue>): FormGroup<PlayerEditForm> {
    return this.fb.group({
      nick_name: this.fb.control(player?.nick_name ?? '', {
        validators: [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(20),
          Validators.pattern(/^[a-zA-Z0-9\s\-'.]+$/) // Allow alphanumeric, spaces, hyphens, apostrophes, dots
        ]
      }),
      height: this.fb.control(player?.height ?? 170, {
        validators: [
          Validators.required,
          rangeValidator(150, 220)
        ]
      }),
      country_iso2: this.fb.control(player?.country_iso2 ?? '', {
        validators: [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(2), // ISO 3166-1 alpha-2 code
          Validators.pattern(/^[a-zA-Z]{2}$/) // Allow only 2 letter country codes
        ]
      }),
      secondary_country_iso2: this.fb.control(player?.secondary_country_iso2 ?? '', {
        validators: [
          Validators.maxLength(2), // ISO 3166-1 alpha-2 code
          Validators.pattern(/^[a-zA-Z]{2}$/) // Allow only 2 letter country codes
        ]
      }),
      foot: this.fb.control(player?.foot ?? 'R', {
        validators: [
          Validators.required,
          Validators.pattern(/^[LR]$/) // Allow only 'L' or 'R'
        ]
      }),
      age: this.fb.control(player?.age ?? 18, {
        validators: [
          Validators.required,
          rangeValidator(16, 50)
        ]
      }),
      squad_number: this.fb.control(player?.squad_number ?? 1, {
        validators: [
          Validators.required,
          rangeValidator(1, 99)
        ]
      }),
      position: this.fb.control(player?.position ?? 'med', {
        validators: [
          Validators.required
        ]
      }),
      career_summary: this.fb.control(player?.career_summary ?? '', {
        validators: [
          Validators.maxLength(1000)
        ]
      }),
      user_id: this.fb.control(player?.user_id ?? '', {
        validators: []
      })
    });
  }

  /**
   * Initialize form with player data
   */
  initializeWithPlayer(player: PlayerResponse): FormGroup<PlayerEditForm> {
    const form = this.buildForm({
      nick_name: player.nick_name,
      height: player.height,
      country_iso2: player.country_iso2,
      secondary_country_iso2: player.secondary_country_iso2,
      foot: player.foot,
      age: player.age,
      squad_number: player.squad_number,
      position: player.position,
      career_summary: player.career_summary,
      user_id: player.user?.id || ''
    });

    const initialData: PlayerFormValue = {
      nick_name: player.nick_name,
      height: player.height,
      country_iso2: player.country_iso2,
      secondary_country_iso2: player.secondary_country_iso2,
      foot: player.foot,
      age: player.age,
      squad_number: player.squad_number,
      position: player.position,
      career_summary: player.career_summary,
      user_id: player.user?.id || ''
    };

    this.initialize(form, initialData);
    return form;
  }

  /**
   * Convert form value to UpdatePlayerRequest format
   */
  toUpdateRequest(): UpdatePlayerRequest {
    const formValue = this.getValue();
    return {
      nick_name: formValue.nick_name,
      height: formValue.height,
      country_iso2: formValue.country_iso2,
      secondary_country_iso2: formValue.secondary_country_iso2 || undefined,
      foot: formValue.foot,
      age: formValue.age,
      squad_number: formValue.squad_number,
      position: formValue.position,
      career_summary: formValue.career_summary || undefined,
      user_id: formValue.user_id || undefined
    };
  }



  /**
   * Player-specific error message handling
   */
  protected getErrorMessage(fieldName: keyof PlayerFormValue, errors: any): string {
    const customDisplayNames: Record<keyof PlayerFormValue, string> = {
      nick_name: 'Nick name',
      height: 'Height',
      country_iso2: 'Country',
      secondary_country_iso2: 'Second country',
      foot: 'Preferred foot',
      age: 'Age',
      squad_number: 'Squad number',
      position: 'Position',
      career_summary: 'Career summary',
      user_id: 'Associated user'
    };    // Handle custom error messages for player-specific validations
    if (errors['pattern']) {
      switch (fieldName) {
        case 'nick_name':
          return 'Nick name can only contain letters, numbers, spaces, hyphens, apostrophes, and dots.';
        case 'country_iso2':
        case 'secondary_country_iso2':
          return 'Country name must be a valid 2-letter ISO code.';
        default:
          break;
      }
    }

    if (errors['range']) {
      switch (fieldName) {
        case 'height':
          return 'Height must be between 150cm and 220cm.';
        case 'age':
          return 'Age must be between 16 and 50 years.';
        case 'squad_number':
          return 'Squad number must be between 1 and 99.';
        default:
          break;
      }
    }

    return getValidationErrorMessage(
      fieldName as string,
      errors,
      customDisplayNames[fieldName]
    );
  }
}