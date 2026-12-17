import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { TuiButton, TuiCell, TuiLink, TuiNotification, TuiTitle } from '@taiga-ui/core';
import { TuiSkeleton } from '@taiga-ui/kit';
import { TuiCardLarge, TuiHeader } from '@taiga-ui/layout';
import { finalize } from 'rxjs';
import { SESSION_CONFLICT_STATUS, SessionsService } from '../../sessions';
import { ResourceStateComponent, resourceValue } from '../../shared/resource-state';
import { formatPlan } from '../format-plan';
import { groupSupersets } from '../superset-groups';
import { SKELETON_ROWS } from '../workouts.constants';
import { WorkoutsService } from '../workouts.service';

@Component({
  selector: 'app-workout-details',
  imports: [
    ResourceStateComponent,
    RouterLink,
    TuiButton,
    TuiCardLarge,
    TuiCell,
    TuiHeader,
    TuiLink,
    TuiNotification,
    TuiSkeleton,
    TuiTitle,
  ],
  templateUrl: './workout-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class WorkoutDetailsComponent {
  readonly id = input.required<string>();

  private readonly sessions = inject(SessionsService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly starting = signal(false);
  protected readonly startError = signal('');

  // отсутствие тренировки — 200 data:null → пустая ветка; 400 (невалидный id) — ошибка с повтором
  protected readonly workout = inject(WorkoutsService).getDetails(this.id);
  protected readonly skeletonRows = SKELETON_ROWS;
  protected readonly formatPlan = formatPlan;
  private readonly workoutValue = computed(() => resourceValue(this.workout));
  protected readonly rows = computed(() => groupSupersets(this.workoutValue()?.exercises ?? []));

  protected start(): void {
    const workout = this.workoutValue();
    if (!workout || this.starting()) return;

    this.starting.set(true);
    this.startError.set('');

    this.sessions
      .start(workout.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.starting.set(false)),
      )
      .subscribe({
        next: () => {
          void this.router.navigateByUrl('/workouts/session');
        },
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === SESSION_CONFLICT_STATUS) {
            void this.router.navigateByUrl('/workouts/session');
            return;
          }

          this.startError.set('Не удалось начать тренировку. Попробуйте ещё раз.');
        },
      });
  }
}
