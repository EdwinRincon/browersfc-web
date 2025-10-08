import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  ViewChild,
  OnInit,
  signal,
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
  MatchResponse,
} from '../../../../../core/models';
import { TeamFormService, TeamFormValue } from '../forms';
import { MatchService } from '../../../../matches/services/match/match.service';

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
  readonly teamFormService = inject(TeamFormService);
  private readonly matchService = inject(MatchService);

  // Available matches for the next match dropdown
  protected readonly availableMatches = signal<MatchResponse[]>([]);

  // Computed accessors for form controls with proper typing
  readonly controls = computed(() => {
    const form = this.teamFormService.form();
    return form?.controls as { [key in keyof TeamFormValue]: FormControl } ?? {};
  });

  // Reactive save enabled state - use the built-in signal from TeamFormService
  readonly saveEnabled = computed(() => this.teamFormService.isSaveEnabled());

  ngOnInit(): void {
    this.teamFormService.initializeWithTeam(this.data.entity);
    this.loadAvailableMatches();
  }

  /**
   * Load matches that can be set as next match
   */
  private loadAvailableMatches(): void {
    this.matchService.getMatches({ page: 0, pageSize: 50, sort: 'kickoff', order: 'asc' }).subscribe({
      next: (response) => {
        // Access items from the unwrapped response structure
        const items = response.items || [];
        
        // Filter for scheduled matches that haven't occurred yet
        let availableMatches = items.filter((match: MatchResponse) => 
          match.status === 'scheduled' && new Date(match.kickoff) > new Date()
        );
        
        // If current team has a next_match_id set, make sure it's included in options
        // even if it's not a future scheduled match (so user can see current selection)
        const currentNextMatchId = this.data.entity.next_match_id;
        if (currentNextMatchId) {
          const currentMatch = items.find((match: MatchResponse) => match.id === currentNextMatchId);
          if (currentMatch && !availableMatches.some(m => m.id === currentNextMatchId)) {
            availableMatches = [currentMatch, ...availableMatches];
          }
        }
        

        
        this.availableMatches.set(availableMatches);
      },
      error: (error) => {
        console.error('Failed to load matches:', error);
        this.availableMatches.set([]);
      }
    });
  }

  /**
   * Format match option for display in dropdown
   */
  protected formatMatchOption(match: MatchResponse): string {
    const date = new Date(match.kickoff).toLocaleDateString();
    const time = new Date(match.kickoff).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const homeTeam = match.home_team?.short_name || 'TBD';
    const awayTeam = match.away_team?.short_name || 'TBD';
    
    // If both teams are TBD, show match ID and location for better identification
    if (homeTeam === 'TBD' && awayTeam === 'TBD') {
      return `Match #${match.id} at ${match.location || 'Unknown'} - ${date} ${time}`;
    }
    
    return `${homeTeam} vs ${awayTeam} - ${date} ${time}`;
  }

  /**
   * Compare function for mat-select to properly match selected values
   */
  protected compareMatches(o1: number | null, o2: number | null): boolean {
    return o1 === o2;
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
