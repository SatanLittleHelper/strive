import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ExerciseSearchResponse } from '@strive/api-interfaces';
import { TuiTitle } from '@taiga-ui/core';
import { ListSkeletonComponent } from '../../shared/list-skeleton';
import { ResourceStateComponent, type ResourceLike } from '../../shared/resource-state';
import { ExerciseListComponent } from '../exercise-list';

@Component({
  selector: 'app-exercise-results',
  imports: [ExerciseListComponent, ListSkeletonComponent, ResourceStateComponent, TuiTitle],
  templateUrl: './exercise-results.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ExerciseResultsComponent {
  readonly resource = input.required<ResourceLike<ExerciseSearchResponse>>();
  readonly showHeadings = input(false, { transform: booleanAttribute });

  protected readonly isEmpty = (response: ExerciseSearchResponse | undefined): boolean => !response?.sections.length;
}
