import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, numberAttribute } from '@angular/core';
import { Router } from '@angular/router';
import { TuiButton } from '@taiga-ui/core';
import { ListSkeletonComponent } from '../../shared/list-skeleton';
import { ResourceStateComponent } from '../../shared/resource-state';
import { ExerciseCardComponent } from '../exercise-card';
import { ExercisesService } from '../exercises.service';

@Component({
  selector: 'app-exercise-details',
  imports: [ExerciseCardComponent, ListSkeletonComponent, ResourceStateComponent, TuiButton],
  templateUrl: './exercise-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ExerciseDetailsComponent {
  readonly id = input.required({ transform: numberAttribute });

  private readonly location = inject(Location);
  private readonly router = inject(Router);

  protected readonly exercise = inject(ExercisesService).getDetails(this.id);

  protected back(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    const openedInApp = (state?.navigationId ?? 1) > 1;
    if (openedInApp) {
      this.location.back();
      return;
    }

    void this.router.navigateByUrl('/exercises');
  }
}
