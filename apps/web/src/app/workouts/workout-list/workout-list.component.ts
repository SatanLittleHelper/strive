import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TuiTitle } from '@taiga-ui/core';
import { TuiSkeleton } from '@taiga-ui/kit';
import { TuiCardLarge, TuiHeader } from '@taiga-ui/layout';
import { ResourceStateComponent } from '../../shared/resource-state';
import { WorkoutCardComponent } from '../workout-card';
import { SKELETON_ROWS } from '../workouts.constants';
import { WorkoutsService } from '../workouts.service';

@Component({
  selector: 'app-workout-list',
  imports: [
    ResourceStateComponent,
    TuiCardLarge,
    TuiHeader,
    TuiSkeleton,
    TuiTitle,
    WorkoutCardComponent,
  ],
  templateUrl: './workout-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class WorkoutListComponent {
  protected readonly workouts = inject(WorkoutsService).getList();
  protected readonly skeletonRows = SKELETON_ROWS;
}
