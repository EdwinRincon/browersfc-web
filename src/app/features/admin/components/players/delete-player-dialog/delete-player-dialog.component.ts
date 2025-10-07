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
  <div class="space-y-3 text-sm sm:text-base max-w-md mx-auto">
    <div class="flex justify-between px-2">
      <span class="text-gray-500">Nick Name:</span>
      <span class="text-gray-900 font-medium">{{ data.entity.nick_name }}</span>
    </div>
    <div class="flex justify-between px-2">
      <span class="text-gray-500">Squad Number:</span>
      <span class="text-gray-900 font-medium">#{{ data.entity.squad_number }}</span>
    </div>
    <div class="flex justify-between px-2">
      <span class="text-gray-500">Position:</span>
      <span class="text-gray-900 font-medium">{{ data.entity.position | uppercase }}</span>
    </div>
    <div class="flex justify-between px-2">
      <span class="text-gray-500">Age:</span>
      <span class="text-gray-900 font-medium">{{ data.entity.age }} years</span>
    </div>
    <div class="flex justify-between px-2">
      <span class="text-gray-500">Country:</span>
      <span class="text-gray-900 font-medium">{{ data.entity.country_iso2 }}</span>
    </div>
    <div class="flex justify-between px-2">
      <span class="text-gray-500">Player ID:</span>
      <span class="text-gray-900 font-mono">#{{ data.entity.id }}</span>
    </div>
  </div>

  <!-- Player-specific warnings -->
  @if (data.entity.injured) {
    <div class="bg-orange-50 border border-orange-200 rounded-lg p-3 my-4 max-w-md mx-auto">
      <div class="flex items-center gap-2">
        <mat-icon class="text-orange-600 text-xl" aria-hidden="true">local_hospital</mat-icon>
        <p class="text-sm sm:text-base text-orange-800">
          <strong>Note:</strong> This player is currently marked as injured.
        </p>
      </div>
    </div>
  }

  @if (data.entity.matches > 0) {
    <div class="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-xl border border-blue-300 bg-blue-50 p-4 shadow-sm transition-all hover:shadow-md max-w-md mx-auto">
      <mat-icon
        class="text-blue-600 text-2xl sm:text-3xl shrink-0"
        aria-hidden="true">
        sports_soccer
      </mat-icon>

      <p class="text-sm sm:text-base text-blue-900 leading-relaxed">
        <strong class="font-semibold">Warning:</strong>
        This player has played {{ data.entity.matches }} matches.
        Deleting will affect <span class="font-medium">match history</span> and <span class="font-medium">statistics</span>.
      </p>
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