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
<div class="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 border-b border-gray-200">
  <div class="flex-shrink-0">
    <mat-icon class="text-red-600 text-3xl sm:text-4xl" aria-hidden="true">warning</mat-icon>
  </div>
  
  <div class="flex-1">
    <h2 class="text-lg sm:text-xl font-semibold text-gray-900 mb-1 sm:mb-2" [id]="dialogTitleId()">
      Delete {{ displayName() }}
    </h2>
    <p class="text-gray-600 text-sm sm:text-base">This action cannot be undone</p>
  </div>

  <button
    type="button"
    mat-icon-button
    (click)="onCancel()"
    [attr.aria-label]="closeAriaLabel()"
    class="text-gray-400 hover:text-gray-600 transition-colors">
    <mat-icon>close</mat-icon>
  </button>
</div>

<!-- Dialog Content -->
<main class="p-6 space-y-6" [attr.aria-labelledby]="dialogTitleId()">
  
  <!-- Warning Message -->
  <div class="bg-red-50 border border-red-200 rounded-lg p-4 sm:p-5">
    <div class="flex items-start gap-3 sm:gap-4">
      <mat-icon class="text-red-600 text-xl sm:text-2xl flex-shrink-0 mt-0.5" aria-hidden="true">
        error_outline
      </mat-icon>
      <div class="text-sm sm:text-base">
        <p class="font-semibold text-red-800 mb-1">
          Are you sure you want to delete this {{ entityType() }}?
        </p>
        <p class="text-red-700 leading-relaxed">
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

  <!-- Entity Details Section -->
  <div class="bg-gray-100 rounded-lg p-4 sm:p-5">
    <h3 class="text-sm sm:text-base font-medium text-gray-700 mb-3">{{ displayName() }} Details:</h3>
    <ng-content></ng-content>
  </div>

  <!-- Additional Warnings Section -->
  <ng-content select="[slot=warnings]"></ng-content>
  
</main>

<!-- Dialog Footer -->
<div class="border-t border-gray-200 p-6">
  <div class="flex flex-col sm:flex-row gap-4 sm:gap-3 justify-end">
    
    <!-- Cancel Button -->
    <button
      type="button"
      mat-stroked-button
      (click)="onCancel()"
      class="w-full sm:w-auto min-h-[48px] sm:min-h-[40px] text-base sm:text-sm order-2 sm:order-1"
      [attr.aria-label]="cancelAriaLabel()">
      Cancel
    </button>

    <!-- Delete Button -->
    <button
      type="button"
      mat-flat-button
      color="warn"
      (click)="onDelete()"
      class="w-full sm:w-auto min-h-[48px] sm:min-h-[40px] text-base sm:text-sm font-medium bg-red-600 hover:bg-red-700 text-white order-1 sm:order-2 flex items-center justify-center"
      [attr.aria-label]="deleteAriaLabel()">
      <mat-icon class="mr-2 text-white">delete</mat-icon>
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