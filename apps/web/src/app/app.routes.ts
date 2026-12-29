import type { Routes } from '@angular/router';
import { AppShellComponent } from './layout';

export const appRoutes: Routes = [
  {
    path: 's/:token',
    loadComponent: () => import('./shared-session').then((module) => module.SharedSessionComponent),
  },
  {
    path: '',
    component: AppShellComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./home/home.component').then((module) => module.HomeComponent),
      },
      {
        path: 'workouts',
        loadComponent: () => import('./workouts/workout-list').then((module) => module.WorkoutListComponent),
      },
      {
        path: 'workouts/session',
        loadComponent: () => import('./sessions/active-session').then((module) => module.ActiveSessionComponent),
      },
      {
        path: 'workouts/:id',
        loadComponent: () => import('./workouts/workout-details').then((module) => module.WorkoutDetailsComponent),
      },
      {
        path: 'exercises',
        loadComponent: () => import('./exercises/exercise-groups').then((module) => module.ExerciseGroupsComponent),
      },
      {
        path: 'exercises/group/:group',
        loadComponent: () => import('./exercises/group-exercises').then((module) => module.GroupExercisesComponent),
      },
      {
        path: 'exercises/:id',
        loadComponent: () => import('./exercises/exercise-details').then((module) => module.ExerciseDetailsComponent),
      },
      {
        path: 'history',
        loadComponent: () => import('./history/history-list').then((module) => module.HistoryListComponent),
      },
      {
        path: 'history/:id',
        loadComponent: () => import('./history/history-details').then((module) => module.HistoryDetailsComponent),
      },
      { path: '**', redirectTo: '' },
    ],
  },
];
