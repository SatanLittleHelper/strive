import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TuiTitle } from '@taiga-ui/core';
import { ResourceStateComponent } from '../../shared/resource-state';
import { WorkoutCardComponent } from '../workout-card';
import { WorkoutsService } from '../workouts.service';
import { ListSkeletonComponent } from '../../shared/list-skeleton';

@Component({
  selector: 'app-workout-list',
  imports: [ListSkeletonComponent, ResourceStateComponent, TuiTitle, WorkoutCardComponent],
  templateUrl: './workout-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class WorkoutListComponent {
  protected readonly workouts = inject(WorkoutsService).getList();
}
