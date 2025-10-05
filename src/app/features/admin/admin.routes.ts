import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin.component').then(m => m.AdminComponent),
    children: [
      { path: '', redirectTo: 'users', pathMatch: 'full' },
      { path: 'users', loadComponent: () => import('./components/users/users.component').then(m => m.UsersComponent) },
      { path: 'seasons', loadComponent: () => import('./components/seasons/seasons.component').then(m => m.SeasonsComponent) },
      { path: 'teams', loadComponent: () => import('./components/teams/teams.component').then(m => m.TeamsComponent) },
      { path: 'players', loadComponent: () => import('./components/players/players.component').then(m => m.PlayersComponent) },
      { path: 'matches', loadComponent: () => import('./components/matches/matches.component').then(m => m.MatchesComponent) },
      { path: 'lineups', loadComponent: () => import('./components/lineups/lineups.component').then(m => m.LineupsComponent) },
      { path: 'player-stats', loadComponent: () => import('./components/player-stats/player-stats.component').then(m => m.PlayerStatsComponent) },
      { path: 'team-stats', loadComponent: () => import('./components/team-stats/team-stats.component').then(m => m.TeamStatsComponent) },
      { path: 'player-teams', loadComponent: () => import('./components/player-teams/player-teams.component').then(m => m.PlayerTeamsComponent) },
      { path: 'articles', loadComponent: () => import('./components/articles/articles.component').then(m => m.ArticlesComponent) }
    ]
  }
];
