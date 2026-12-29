import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuiCell, TuiTitle } from '@taiga-ui/core';
import { ListSkeletonComponent } from '../../shared/list-skeleton';
import { ResourceStateComponent } from '../../shared/resource-state';
import { ExercisesService } from '../exercises.service';

@Component({
  selector: 'app-muscle-group-list',
  imports: [ListSkeletonComponent, ResourceStateComponent, RouterLink, TuiCell, TuiTitle],
  templateUrl: './muscle-group-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class MuscleGroupListComponent {
  protected readonly groups = inject(ExercisesService).getGroups();
}
