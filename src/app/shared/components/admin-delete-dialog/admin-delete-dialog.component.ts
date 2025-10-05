import { 
  Component, 
  ChangeDetectionStrategy, 
  inject,
  output,
  computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { MaterialModule } from '../../../material/material.module';

/**
 * Generic admin delete dialog data interface
 */
export interface AdminDeleteDialogData<T> {
  entity: T;
  entityType: string;
  entityDisplayName?: string;
}

/**
 * Generic admin delete dialog result interface
 */
export interface AdminDeleteDialogResult {
  action: 'delete' | 'cancel';
}

/**
 * Simplified admin delete confirmation dialog
 * Works with any entity using content projection for customization
 */
@Component({
  selector: 'admin-delete-dialog',
  template: `
    <!-- Dialog Header with Warning Icon -->
    <div class="flex items-start gap-4 p-6 border-b border-light-grey">
      <div class="flex-shrink-0">
        <mat-icon class="text-red-600 text-3xl" aria-hidden="true">warning</mat-icon>
      </div>
      <div class="flex-1">
        <h2 class="text-xl font-semibold text-black mb-2" [id]="dialogTitleId()">
          Delete {{ displayName() }}
        </h2>
        <p class="text-steel-grey text-sm">
          This action cannot be undone
        </p>
      </div>
      <button
        type="button"
        mat-icon-button
        (click)="onCancel()"
        [attr.aria-label]="closeAriaLabel()"
        class="text-steel-grey hover:text-dark-grey transition-colors">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <!-- Dialog Content -->
    <main class="p-6" [attr.aria-labelledby]="dialogTitleId()">
      <div class="space-y-4">
        <!-- Warning Message -->
        <div class="bg-red-50 border border-red-200 rounded-lg p-4">
          <div class="flex items-start gap-3">
            <mat-icon class="text-red-600 text-xl flex-shrink-0 mt-0.5" aria-hidden="true">
              error_outline
            </mat-icon>
            <div class="text-sm">
              <p class="font-medium text-red-800 mb-1">
                Are you sure you want to delete this {{ entityType() }}?
              </p>
              <p class="text-red-700">
                This will permanently remove 
                @if (data.entityDisplayName; as name) {
                  <strong>"{{ name }}"</strong>
                } @else {
                  <strong>this {{ entityType() }}</strong>
                }
                and all associated data. This action cannot be undone.
              </p>
            </div>
          </div>
        </div>

        <!-- Entity Details Section - Content Projection -->
        <div class="bg-light-grey rounded-lg p-4">
          <h3 class="text-sm font-medium text-dark-grey mb-3">{{ displayName() }} Details:</h3>
          <ng-content></ng-content>
        </div>

        <!-- Additional Warnings Section - Content Projection -->
        <ng-content select="[slot=warnings]"></ng-content>
      </div>
    </main>

    <!-- Dialog Footer -->
    <div class="border-t border-light-grey p-6">
      <div class="flex flex-col sm:flex-row gap-4 sm:gap-0 sm:justify-end sm:space-x-3">
        <!-- Cancel Button -->
        <button
          type="button"
          mat-stroked-button
          (click)="onCancel()"
          class="order-2 sm:order-1 w-full sm:w-auto min-h-[48px] sm:min-h-[40px] text-base sm:text-sm"
          [attr.aria-label]="cancelAriaLabel()">
          Cancel
        </button>

        <!-- Delete Button -->
        <button
          type="button"
          mat-flat-button
          color="warn"
          (click)="onDelete()"
          class="order-1 sm:order-2 w-full sm:w-auto min-h-[48px] sm:min-h-[40px] text-base sm:text-sm font-medium bg-red-600 hover:bg-red-700 text-white"
          [attr.aria-label]="deleteAriaLabel()">
          <mat-icon class="mr-2">delete</mat-icon>
          Delete {{ displayName() }}
        </button>
      </div>
    </div>
  `,
  imports: [
    CommonModule,
    MaterialModule
  ],
  styleUrls: ['./admin-delete-dialog.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminDeleteDialogComponent<T extends Record<string, any>> {
  // Outputs
  readonly deleteConfirmed = output<T>();
  readonly cancelled = output<void>();

  // Injected dependencies
  protected readonly dialogRef = inject(MatDialogRef<AdminDeleteDialogComponent<T>, AdminDeleteDialogResult>);
  protected readonly data = inject<AdminDeleteDialogData<T>>(MAT_DIALOG_DATA);

  // Computed properties - derive everything from injected data
  readonly entityType = computed(() => this.data.entityType);
  readonly dialogTitleId = computed(() => `delete-${this.entityType()}-dialog-title`);
  readonly displayName = computed(() => {
    return this.data?.entityDisplayName || 
           this.entityType().charAt(0).toUpperCase() + this.entityType().slice(1);
  });
  readonly closeAriaLabel = computed(() => `Close delete ${this.entityType()} confirmation dialog`);
  readonly cancelAriaLabel = computed(() => `Cancel ${this.entityType()} deletion`);
  readonly deleteAriaLabel = computed(() => `Confirm delete ${this.entityType()}`);

  protected onDelete(): void {
    this.deleteConfirmed.emit(this.data.entity);
    this.dialogRef.close({ action: 'delete' });
  }

  protected onCancel(): void {
    this.cancelled.emit();
    this.dialogRef.close({ action: 'cancel' });
  }
}