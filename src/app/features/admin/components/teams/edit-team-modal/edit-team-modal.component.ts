import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  ViewChild,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MaterialModule } from '../../../../../material/material.module';
import {
  AdminEditModalComponent,
  AdminEditModalData,
} from '../../../../../shared/components/admin-edit-modal/admin-edit-modal.component';
import {
  TeamResponse,
  UpdateTeamRequest,
} from '../../../../../core/models';
import { TeamFormService, TeamFormValue } from '../forms';

@Component({
  selector: 'app-edit-team-modal',
  templateUrl: './edit-team-modal.component.html',
  styleUrls: ['./edit-team-modal.component.css'],
  imports: [CommonModule, ReactiveFormsModule, MaterialModule, AdminEditModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditTeamModalComponent implements OnInit {
  @ViewChild(AdminEditModalComponent)
  modalComponent!: AdminEditModalComponent<TeamResponse, UpdateTeamRequest>;

  protected readonly data = inject<AdminEditModalData<TeamResponse>>(MAT_DIALOG_DATA);
  protected readonly teamFormService = inject(TeamFormService);

  // Computed accessors for form controls with proper typing
  readonly controls = computed(() => {
    const form = this.teamFormService.form();
    return form?.controls as { [key in keyof TeamFormValue]: FormControl } ?? {};
  });

  // Reactive save enabled state - use the built-in signal from TeamFormService
  readonly saveEnabled = computed(() => this.teamFormService.isSaveEnabled());

  ngOnInit(): void {
    this.teamFormService.initializeWithTeam(this.data.entity);
  }

  protected onSave(): void {
    if (!this.saveEnabled()) {
      this.teamFormService.markAllAsTouched();
      return;
    }
    this.modalComponent.closeSave(this.teamFormService.toUpdateRequest());
  }

  protected onCancel(): void {
    // Optional: add cleanup logic here
  }

  protected getFieldErrorMessage(field: keyof TeamFormValue): string {
    return this.teamFormService.getFieldError(field) || '';
  }

  protected getColorPreview(field: 'primary_color' | 'secondary_color'): string {
    return this.teamFormService.getColorValue(field);
  }

  protected isColorValid(field: 'primary_color' | 'secondary_color'): boolean {
    return this.teamFormService.isValidColor(field);
  }

  /**
   * Helper to check if a field has errors and is touched (for template use)
   */
  protected hasFieldError(field: keyof TeamFormValue): boolean {
    const control = this.controls()[field];
    return !!(control?.invalid && control?.touched);
  }

  /**
   * Helper to build aria-describedby attribute for form fields
   */
  protected getAriaDescribedBy(field: keyof TeamFormValue, errorId: string): string | null {
    return this.hasFieldError(field) ? errorId : null;
  }
}
