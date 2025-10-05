import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { 
  TeamResponse, 
  PaginationParams, 
  EditTeamModalData, 
  EditTeamModalResult,
  DeleteTeamDialogData,
  DeleteTeamDialogResult,
  UpdateTeamRequest
} from '../../../../core/models';
import { MaterialModule } from '../../../../material/material.module';
import { TeamService } from '../../../teams/services/team/team.service';
import { EditTeamModalComponent } from './edit-team-modal/edit-team-modal.component';
import { DeleteTeamDialogComponent } from './delete-team-dialog/delete-team-dialog.component';

@Component({
  selector: 'app-teams',
  imports: [
    CommonModule,
    MaterialModule,
  ],
  templateUrl: './teams.component.html',
  styleUrls: ['./teams.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TeamsComponent {
  private readonly teamService = inject(TeamService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly isLoading = signal(false);

  protected readonly isMobile = signal(window.innerWidth < 768);
  protected readonly pageSizeOptions = [5, 10, 25, 50];
  protected readonly displayedColumns = ['id', 'full_name', 'short_name', 'primary_color', 'secondary_color', 'shield', 'next_match', 'created_at', 'updated_at', 'actions'];

  protected readonly paginationParams = signal<PaginationParams>({
    page: 0,
    pageSize: 10,
    sort: 'id',
    order: 'desc'
  });

  // Signal-powered resource for paginated teams
  protected readonly paginatedTeams = this.teamService.getTeamsResource(this.paginationParams);

  constructor() {
    window.addEventListener('resize', () => this.isMobile.set(window.innerWidth < 768));
  }

  protected onPageChange(event: PageEvent): void {
    this.paginationParams.update(params => ({
      ...params,
      page: event.pageIndex,
      pageSize: event.pageSize
    }));
  }

  protected onSortChange(sort: Sort): void {
    if (sort.direction) {
      this.paginationParams.update(params => ({
        ...params,
        sort: sort.active,
        order: sort.direction as 'asc' | 'desc'
      }));
    } else {
      this.paginationParams.update(params => ({
        ...params,
        sort: 'full_name',
        order: 'asc'
      }));
    }
  }

  protected openEditDialog(team: TeamResponse): void {
    const dialogRef = this.dialog.open<EditTeamModalComponent, EditTeamModalData, EditTeamModalResult>(
      EditTeamModalComponent,
      {
        data: { entity: team },
        width: '100%',
        maxWidth: '600px',
        maxHeight: '90vh',
        disableClose: true,
        autoFocus: true,
        restoreFocus: true
      }
    );

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === 'save' && result.data) {
        this.updateTeam(team.id, result.data);
      }
    });
  }

  protected openDeleteDialog(team: TeamResponse): void {
    const dialogRef = this.dialog.open<DeleteTeamDialogComponent, DeleteTeamDialogData, DeleteTeamDialogResult>(
      DeleteTeamDialogComponent,
      {
        data: { 
          entity: team,
          entityType: 'team',
          entityDisplayName: team.full_name
        },
        width: '100%',
        maxWidth: '500px',
        maxHeight: '90vh',
        disableClose: true,
        autoFocus: true,
        restoreFocus: true
      }
    );

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === 'delete') {
        this.deleteTeam(team.id);
      }
    });
  }

  private updateTeam(teamId: number, teamData: UpdateTeamRequest): void {
    this.isLoading.set(true);
    
    this.teamService.updateTeam(teamId, teamData).subscribe({
      next: (updatedTeam) => {
        this.isLoading.set(false);
        // Refresh the data by updating pagination params to trigger resource reload
        this.paginationParams.update(params => ({ ...params }));
        
        this.snackBar.open(
          `Team "${updatedTeam.full_name}" updated successfully`,
          'Close',
          {
            duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          }
        );
      },
      error: (error) => {
        this.isLoading.set(false);
        console.error('Error updating team:', error);
        this.snackBar.open(
          'Failed to update team. Please try again.',
          'Close',
          {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          }
        );
      }
    });
  }

  private deleteTeam(teamId: number): void {
    this.isLoading.set(true);
    
    this.teamService.deleteTeam(teamId).subscribe({
      next: () => {
        this.isLoading.set(false);
        // Refresh the data by updating pagination params to trigger resource reload
        this.paginationParams.update(params => ({ ...params }));
        
        this.snackBar.open(
          'Team deleted successfully',
          'Close',
          {
            duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          }
        );
      },
      error: (error) => {
        this.isLoading.set(false);
        console.error('Error deleting team:', error);
        this.snackBar.open(
          'Failed to delete team. Please try again.',
          'Close',
          {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          }
        );
      }
    });
  }

  /**
   * Format date for display
   */
  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  getNextMatchDisplay(team: TeamResponse): string {
    if (team.next_match) {
      const kickoffDate = new Date(team.next_match.kickoff);
      const location = team.next_match.location || `Match #${team.next_match.id}`;
      return `${location} (${kickoffDate.toLocaleDateString()})`;
    }
    return 'No upcoming match';
  }

  hasNextMatch(team: TeamResponse): boolean {
    return !!team.next_match;
  }

  hasNoNextMatch(team: TeamResponse): boolean {
    return !team.next_match;
  }
}