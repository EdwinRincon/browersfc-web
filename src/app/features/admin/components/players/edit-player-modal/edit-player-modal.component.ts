import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  ViewChild,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MaterialModule } from '../../../../../material/material.module';
import {
  AdminEditModalComponent,
  AdminEditModalData,
} from '../../../../../shared/components/admin-edit-modal/admin-edit-modal.component';
import {
  PlayerResponse,
  UpdatePlayerRequest,
} from '../../../../../core/models';
import { PlayerFormService } from '../forms/player-form.service';
import { PlayerFormValue } from '../forms/player-form.model';

@Component({
  selector: 'app-edit-player-modal',
  templateUrl: './edit-player-modal.component.html',
  styleUrls: ['./edit-player-modal.component.css'],
  imports: [CommonModule, ReactiveFormsModule, MaterialModule, AdminEditModalComponent, MatSelectModule, MatOptionModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditPlayerModalComponent implements OnInit {
  @ViewChild(AdminEditModalComponent)
  modalComponent!: AdminEditModalComponent<PlayerResponse, UpdatePlayerRequest>;

  protected readonly data = inject<AdminEditModalData<PlayerResponse>>(MAT_DIALOG_DATA);
  readonly playerFormService = inject(PlayerFormService);

  // Computed accessors for form controls with proper typing
  readonly controls = computed(() => {
    const form = this.playerFormService.form();
    return form?.controls ?? {};
  });

  // Reactive save enabled state - use the built-in signal from PlayerFormService
  readonly saveEnabled = computed(() => this.playerFormService.isSaveEnabled());

  ngOnInit(): void {
    this.playerFormService.initializeWithPlayer(this.data.entity);
  }

  protected onSave(): void {
    if (!this.saveEnabled()) {
      this.playerFormService.markAllAsTouched();
      return;
    }
    this.modalComponent.closeSave(this.playerFormService.toUpdateRequest());
  }

  protected onCancel(): void {
    // Optional: add cleanup logic here
  }

  protected getFieldErrorMessage(field: keyof PlayerFormValue): string {
    return this.playerFormService.getFieldError(field) || '';
  }

  /**
   * Helper to check if a field has errors and is touched (for template use)
   */
  protected hasFieldError(field: keyof PlayerFormValue): boolean {
    const control = this.controls()[field];
    return !!(control?.invalid && control?.touched);
  }

  /**
   * Helper to build aria-describedby attribute for form fields
   */
  protected getAriaDescribedBy(field: keyof PlayerFormValue, errorId: string): string | null {
    return this.hasFieldError(field) ? errorId : null;
  }

  /**
   * Get position label from value
   */
  protected getPositionLabel(value: string): string {
    const option = this.playerFormService.positionOptions.find((opt: any) => opt.value === value);
    return option?.label || value;
  }

  /**
   * Get foot label from value
   */
  protected getFootLabel(value: string): string {
    const option = this.playerFormService.footOptions.find((opt: any) => opt.value === value);
    return option?.label || value;
  }
}