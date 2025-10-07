import { FormControl } from '@angular/forms';

/**
 * Form interface for team editing with proper typing
 */
export interface TeamEditForm {
  full_name: FormControl<string>;
  short_name: FormControl<string>;
  primary_color: FormControl<string>;
  secondary_color: FormControl<string>;
  shield: FormControl<string>;
  next_match_id: FormControl<number | null>;
}

/**
 * Type for the raw form values
 */
export type TeamFormValue = {
  full_name: string;
  short_name: string;
  primary_color: string;
  secondary_color: string;
  shield: string;
  next_match_id: number | null;
};