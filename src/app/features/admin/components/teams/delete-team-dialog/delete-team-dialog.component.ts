import { 
  Component, 
  ChangeDetectionStrategy, 
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

import { MaterialModule } from '../../../../../material/material.module';
import { 
  AdminDeleteDialogComponent, 
  AdminDeleteDialogData
} from '../../../../../shared/components/admin-delete-dialog/admin-delete-dialog.component';
import { TeamResponse } from '../../../../../core/models';

@Component({
  selector: 'app-delete-team-dialog',
  template: `
<admin-delete-dialog
  (deleteConfirmed)="onDeleteConfirmed()"
  (cancelled)="onCancelled()">

  <!-- Team-specific details content -->
  <div class="space-y-4 text-sm sm:text-base max-w-md mx-auto">
    <div class="flex justify-between px-2">
      <span class="text-gray-500">Full Name:</span>
      <span class="text-gray-900 font-medium">{{ data.entity.full_name }}</span>
    </div>
    <div class="flex justify-between px-2">
      <span class="text-gray-500">Short Name:</span>
      <span class="text-gray-900 font-medium">{{ data.entity.short_name }}</span>
    </div>
    <div class="flex justify-between px-2">
      <span class="text-gray-500">Team ID:</span>
      <span class="text-gray-900 font-mono">#{{ data.entity.id }}</span>
    </div>
    @if (data.entity.next_match) {
      <div class="flex justify-between px-2">
        <span class="text-gray-500">Next Match:</span>
        <span class="text-orange-600 font-semibold">Has upcoming match</span>
      </div>
    }
  </div>

  <!-- Team-specific warnings -->
  @if (data.entity.next_match) {
    <div slot="warnings" class="bg-orange-50 border border-orange-200 rounded-lg p-4 sm:p-5 max-w-md mx-auto mt-4">
      <div class="flex items-start gap-3 sm:gap-4">
        <mat-icon class="text-orange-600 text-xl sm:text-2xl flex-shrink-0 mt-0.5" aria-hidden="true">
          schedule
        </mat-icon>
        <div class="text-sm sm:text-base">
          <p class="font-semibold text-orange-800 mb-1">
            Warning:
          </p>
          <p class="text-orange-700 leading-relaxed">
            This team has an upcoming match scheduled.
            Deleting may affect match data.
          </p>
        </div>
      </div>
    </div>
  }
</admin-delete-dialog>


  `,
  imports: [
    CommonModule,
    MaterialModule,
    AdminDeleteDialogComponent
  ],
  styleUrls: ['./delete-team-dialog.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DeleteTeamDialogComponent {
  protected readonly data = inject<AdminDeleteDialogData<TeamResponse>>(MAT_DIALOG_DATA);

  protected onDeleteConfirmed(): void {
    // Dialog will be closed automatically by the AdminDeleteDialogComponent
  }

  protected onCancelled(): void {
    // Dialog will be closed automatically by the AdminDeleteDialogComponent
  }
}