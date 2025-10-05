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
    { value: 'por', label: 'Goalkeeper (POR)' },
    { value: 'ceni', label: 'Center Back Left (CBI)' },
    { value: 'cend', label: 'Center Back Right (CBD)' },
    { value: 'lati', label: 'Left Back (LI)' },
    { value: 'latd', label: 'Right Back (LD)' },
    { value: 'med', label: 'Midfielder (MED)' },
    { value: 'del', label: 'Forward (DEL)' },
    { value: 'deli', label: 'Left Forward (DELI)' },
    { value: 'deld', label: 'Right Forward (DELD)' }
  ];

  // Foot options for dropdown
  readonly footOptions: { value: PlayerFoot; label: string }[] = [
    { value: 'L', label: 'Left' },
    { value: 'R', label: 'Right' }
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
          Validators.maxLength(30)
        ]
      }),
      height: this.fb.control(player?.height ?? 170, {
        validators: [
          Validators.required,
          rangeValidator(150, 220)
        ]
      }),
      country: this.fb.control(player?.country ?? '', {
        validators: [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50)
        ]
      }),
      country2: this.fb.control(player?.country2 ?? '', {
        validators: [
          Validators.maxLength(50)
        ]
      }),
      foot: this.fb.control(player?.foot ?? 'R', {
        validators: [
          Validators.required
        ]
      }),
      age: this.fb.control(player?.age ?? 18, {
        validators: [
          Validators.required,
          rangeValidator(16, 45)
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
          Validators.maxLength(500)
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
      country: player.country,
      country2: player.country2,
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
      country: player.country,
      country2: player.country2,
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
      country: formValue.country,
      country2: formValue.country2 || undefined,
      foot: formValue.foot,
      age: formValue.age,
      squad_number: formValue.squad_number,
      position: formValue.position,
      career_summary: formValue.career_summary || undefined,
      user_id: formValue.user_id || undefined
    };
  }

  /**
   * Get individual form controls for template access
   */
  getControls() {
    const form = this.formSignal() as FormGroup<PlayerEditForm>;
    if (!form) {
      throw new Error('Form not initialized. Call initializeWithPlayer() first.');
    }
    
    return {
      nickName: form.controls.nick_name,
      height: form.controls.height,
      country: form.controls.country,
      country2: form.controls.country2,
      foot: form.controls.foot,
      age: form.controls.age,
      squadNumber: form.controls.squad_number,
      position: form.controls.position,
      careerSummary: form.controls.career_summary,
      userId: form.controls.user_id
    };
  }

  /**
   * Player-specific error message handling
   */
  protected getErrorMessage(fieldName: keyof PlayerFormValue, errors: any): string {
    const customDisplayNames: Record<keyof PlayerFormValue, string> = {
      nick_name: 'Nick name',
      height: 'Height',
      country: 'Country',
      country2: 'Second country',
      foot: 'Preferred foot',
      age: 'Age',
      squad_number: 'Squad number',
      position: 'Position',
      career_summary: 'Career summary',
      user_id: 'Associated user'
    };

    return getValidationErrorMessage(
      fieldName as string,
      errors,
      customDisplayNames[fieldName]
    );
  }
}