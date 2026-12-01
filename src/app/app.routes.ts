import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./shared/components/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'workspace',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/base/base.component').then(m => m.BaseComponent),
    children: [
      { path: '', redirectTo: 'housekeeper-dashboard', pathMatch: 'full' },

      {
        path: 'housekeeper-dashboard',
        loadComponent: () => import('./modules/housekeeping/housekeeping-dashbaord/housekeeping-dashbaord.component').then(m => m.HousekeepingDashbaordComponent)
      },
      {
        path: 'request-form',
        loadComponent: () =>
          import('./modules/housekeeping/housekeeping-dashbaord/components/request-form/request-form.component')
            .then(m => m.RequestFormComponent)
      },
      {
        path: 'leader-dashboard',
        loadComponent: () => import('./modules/teamleader/team-leader-dash-board/team-leader-dash-board.component').then(m => m.TeamLeaderDashBoardComponent)
      },
      {
        path: 'requests-list',
        loadComponent: () => import('./modules/housekeeping/housekeeping-dashbaord/components/request-list/request-list.component').then(m => m.RequestListComponent)
      },
      {
        path: 'extra-work-requests',
        loadComponent: () => import('./shared/components/Extra Requests/extra-work-request-list/extra-work-request-list.component').then(m => m.ExtraWorkRequestListComponent)
      },
      {
        path: 'requests-component/:id',
        loadComponent: () => import('./shared/components/request-detail/request-detail.component').then(m => m.RequestDetailComponent)
      },
      {
        path: 'extra-work-request-form',
        loadComponent: () => import('./modules/teamleader/components/extra-work-request-form/extra-work-request-form.component').then(m => m.ExtraWorkRequestFormComponent)
      },
       {
        path: 'extra-work-request-detail/:id',
        loadComponent: () => import('./shared/components/Extra Requests/extra-request-detail/extra-request-detail.component').then(m => m.ExtraRequestDetailComponent)
      },
      {
        path: 'extra-dirty-rooms',
        loadComponent: () => import('./shared/components/Extra Dirty Rooms/extra-dirty-room-list/extra-dirty-room-list.component').then(m => m.ExtraDirtyRoomListComponent)
      },
       {
        path: 'extra-dirty-room-form',
        loadComponent: () => import('./modules/housekeeping/housekeeping-dashbaord/components/extra-dirty-room-form/extra-dirty-room-form.component').then(m => m.ExtraDirtyRoomFormComponent )
      },
      {
        path: 'form-configurator',
        loadComponent: () => import('./modules/teamleader/components/formConfig/form-configurator/form-configurator.component').then(m => m.FormConfiguratorComponent)
      },
      {
        path: 'shift-log-entry',
        loadComponent: () => import('./modules/teamleader/components/formConfig/shift-log-entry/shift-log-entry.component').then(m => m.ShiftLogEntryComponent)
      },
    ]
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];