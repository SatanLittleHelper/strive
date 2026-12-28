import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TuiCell, TuiTitle } from '@taiga-ui/core';
import { TuiCardLarge } from '@taiga-ui/layout';
import { formatPlan } from '../format-plan';
import type { ExerciseRow } from '../superset-groups';

@Component({
  selector: 'app-workout-plan',
  imports: [TuiCardLarge, TuiCell, TuiTitle],
  templateUrl: './workout-plan.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class WorkoutPlanComponent {
  readonly rows = input.required<ExerciseRow[]>();

  protected readonly formatPlan = formatPlan;
}
