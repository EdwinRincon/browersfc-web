import { FormControl } from '@angular/forms';
import { PlayerPosition, PlayerFoot } from '../../../../../core/models';

/**
 * Form interface for player editing
 */
export interface PlayerEditForm {
  nick_name: FormControl<string>;
  height: FormControl<number>;
  country_iso2: FormControl<string>;
  secondary_country_iso2: FormControl<string>;
  foot: FormControl<PlayerFoot>;
  age: FormControl<number>;
  squad_number: FormControl<number>;
  position: FormControl<PlayerPosition>;
  career_summary: FormControl<string>;
  user_id: FormControl<string>;
}

/**
 * Type for the raw form values
 */
export type PlayerFormValue = {
  nick_name: string;
  height: number;
  country_iso2: string;
  secondary_country_iso2: string;
  foot: PlayerFoot;
  age: number;
  squad_number: number;
  position: PlayerPosition;
  career_summary: string;
  user_id: string;
};