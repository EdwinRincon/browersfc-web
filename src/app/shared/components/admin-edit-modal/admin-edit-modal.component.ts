import { 
  Component, 
  ChangeDetectionStrategy, 
  inject,
  input,
  output,
  computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MaterialModule } from '../../../material/material.module';
import { BaseEntityFormService } from '../../../core/form';

/**
 * Generic admin edit modal data interface
 */
export interface AdminEditModalData<T> {
  entity: T;
  title?: string;
}

/**
 * Generic admin edit modal result interface
 */
export interface AdminEditModalResult<R = any> {
  action: 'save' | 'cancel';
  data?: R;
}

@Component({
  selector: 'admin-edit-modal',
  template: `
    <!-- Header -->
    <div class="border-b border-light-grey px-6 py-4 flex justify-between items-center">
      <h2 class="text-xl font-semibold" [id]="modalTitleId()">{{ modalTitle() }}</h2>
      <button mat-icon-button (click)="onCancel()">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <!-- Content -->
    <main class="px-6 py-6 max-h-[60vh] overflow-y-auto">
      <ng-content></ng-content>
    </main>

    <!-- Footer -->
    <div class="border-t border-light-grey px-6 py-4 flex justify-end gap-3">
      <button mat-stroked-button (click)="onCancel()">
        {{ cancelButtonText() }}
      </button>
      <button 
        mat-flat-button 
        color="primary"
        (click)="onSave()"
        [disabled]="!saveEnabled()">
        {{ saveButtonText() }}
      </button>
    </div>
  `,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminEditModalComponent<T extends Record<string, any>, R = T> {
  // Inputs
  readonly title = input<string>();
  readonly saveButtonText = input<string>('Save Changes');
  readonly cancelButtonText = input<string>('Cancel');
  readonly entityType = input.required<string>();
  readonly formService = input.required<BaseEntityFormService<T>>();
  readonly saveEnabled = input<boolean>(false);

  // Outputs
  readonly saveClicked = output<void>();
  readonly cancelClicked = output<void>();

  // Injected dependencies
  private readonly dialogRef = inject(MatDialogRef<AdminEditModalComponent<T, R>, AdminEditModalResult<R>>);
  private readonly data = inject<AdminEditModalData<T>>(MAT_DIALOG_DATA);

  // Computed properties
  readonly modalTitle = computed(() => this.title() || this.data?.title || `Edit ${this.entityType()}`);
  readonly modalTitleId = computed(() => `edit-${this.entityType()}-title`);
  readonly form = computed(() => this.formService().form());

  protected onSave(): void {
    if (!this.saveEnabled()) return;
    this.saveClicked.emit();
  }

  protected onCancel(): void {
    this.cancelClicked.emit();
    this.dialogRef.close({ action: 'cancel' });
  }

  public closeSave(data?: R): void {
    this.dialogRef.close({ action: 'save', data });
  }
}