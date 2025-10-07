/**
 * Player-specific modal interfaces
 */
import { PlayerResponse, UpdatePlayerRequest } from './player.model';
import { 
  AdminDeleteDialogData, 
  AdminDeleteDialogResult
} from '../../shared/components/admin-delete-dialog/admin-delete-dialog.component';
import { 
  AdminEditModalData, 
  AdminEditModalResult 
} from '../../shared/components/admin-edit-modal/admin-edit-modal.component';

export interface EditPlayerModalData extends AdminEditModalData<PlayerResponse> {
  // Inherits entity: PlayerResponse from AdminEditModalData
  // Additional player-specific properties can be added here if needed
}

export interface EditPlayerModalResult extends AdminEditModalResult<UpdatePlayerRequest> {
  // Inherits action: 'save' | 'cancel' and data?: UpdatePlayerRequest from AdminEditModalResult
  playerData?: UpdatePlayerRequest; // Legacy support for backward compatibility
}

export interface DeletePlayerDialogData extends AdminDeleteDialogData<PlayerResponse> {
  // Inherits entity: PlayerResponse from AdminDeleteDialogData
  // Additional player-specific properties can be added here if needed
}

export interface DeletePlayerDialogResult extends AdminDeleteDialogResult {
  // Inherits action: 'delete' | 'cancel' from AdminDeleteDialogResult
}

export interface PlayerLoadingState {
  isLoading: boolean;
  message?: string;
}