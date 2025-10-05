/**
 * Team-specific modal interfaces
 */
import { TeamResponse, UpdateTeamRequest } from './team.model';
import { 
  AdminDeleteDialogData, 
  AdminDeleteDialogResult
} from '../../shared/components/admin-delete-dialog/admin-delete-dialog.component';
import { 
  AdminEditModalData, 
  AdminEditModalResult 
} from '../../shared/components/admin-edit-modal/admin-edit-modal.component';

export interface EditTeamModalData extends AdminEditModalData<TeamResponse> {
  // Inherits entity: TeamResponse from AdminEditModalData
  // Additional team-specific properties can be added here if needed
}

export interface EditTeamModalResult extends AdminEditModalResult<UpdateTeamRequest> {
  // Inherits action: 'save' | 'cancel' and data?: UpdateTeamRequest from AdminEditModalResult
  teamData?: UpdateTeamRequest; // Legacy support for backward compatibility
}

export interface DeleteTeamDialogData extends AdminDeleteDialogData<TeamResponse> {
  // Inherits entity: TeamResponse from AdminDeleteDialogData
  // Additional team-specific properties can be added here if needed
}

export interface DeleteTeamDialogResult extends AdminDeleteDialogResult {
  // Inherits action: 'delete' | 'cancel' from AdminDeleteDialogResult
}

export interface TeamLoadingState {
  isLoading: boolean;
  message?: string;
}