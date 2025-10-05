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
      <div class="space-y-2 text-sm">
        <div class="flex justify-between">
          <span class="text-steel-grey">Full Name:</span>
          <span class="text-black font-medium">{{ data.entity.full_name }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-steel-grey">Short Name:</span>
          <span class="text-black font-medium">{{ data.entity.short_name }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-steel-grey">Team ID:</span>
          <span class="text-black font-mono">#{{ data.entity.id }}</span>
        </div>
        @if (data.entity.next_match) {
          <div class="flex justify-between">
            <span class="text-steel-grey">Next Match:</span>
            <span class="text-orange-600 font-medium">Has upcoming match</span>
          </div>
        }
      </div>
      
      <!-- Team-specific warnings -->
      @if (data.entity.next_match) {
        <div slot="warnings" class="bg-orange-50 border border-orange-200 rounded-lg p-3">
          <div class="flex items-center gap-2">
            <mat-icon class="text-orange-600 text-lg" aria-hidden="true">schedule</mat-icon>
            <p class="text-sm text-orange-800">
              <strong>Warning:</strong> This team has an upcoming match scheduled. 
              Deleting may affect match data.
            </p>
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