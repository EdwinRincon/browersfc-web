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
import { PlayerResponse } from '../../../../../core/models';

@Component({
  selector: 'app-delete-player-dialog',
  template: `
    <admin-delete-dialog
      (deleteConfirmed)="onDeleteConfirmed()"
      (cancelled)="onCancelled()">
      
      <!-- Player-specific details content -->
      <div class="space-y-2 text-sm">
        <div class="flex justify-between">
          <span class="text-steel-grey">Nick Name:</span>
          <span class="text-black font-medium">{{ data.entity.nick_name }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-steel-grey">Squad Number:</span>
          <span class="text-black font-medium">#{{ data.entity.squad_number }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-steel-grey">Position:</span>
          <span class="text-black font-medium">{{ data.entity.position | uppercase }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-steel-grey">Age:</span>
          <span class="text-black font-medium">{{ data.entity.age }} years</span>
        </div>
        <div class="flex justify-between">
          <span class="text-steel-grey">Country:</span>
          <span class="text-black font-medium">{{ data.entity.country }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-steel-grey">Player ID:</span>
          <span class="text-black font-mono">#{{ data.entity.id }}</span>
        </div>
      </div>
      
      <!-- Player-specific warnings -->
      @if (data.entity.injured) {
        <div slot="warnings" class="bg-orange-50 border border-orange-200 rounded-lg p-3">
          <div class="flex items-center gap-2">
            <mat-icon class="text-orange-600 text-lg" aria-hidden="true">local_hospital</mat-icon>
            <p class="text-sm text-orange-800">
              <strong>Note:</strong> This player is currently marked as injured.
            </p>
          </div>
        </div>
      }
      
      @if (data.entity.matches > 0) {
        <div slot="warnings" class="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div class="flex items-center gap-2">
            <mat-icon class="text-blue-600 text-lg" aria-hidden="true">sports_soccer</mat-icon>
            <p class="text-sm text-blue-800">
              <strong>Warning:</strong> This player has played {{ data.entity.matches }} matches. 
              Deleting will affect match history and statistics.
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
  styleUrls: ['./delete-player-dialog.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DeletePlayerDialogComponent {
  protected readonly data = inject<AdminDeleteDialogData<PlayerResponse>>(MAT_DIALOG_DATA);

  protected onDeleteConfirmed(): void {
    // Dialog will be closed automatically by the AdminDeleteDialogComponent
  }

  protected onCancelled(): void {
    // Dialog will be closed automatically by the AdminDeleteDialogComponent
  }
}