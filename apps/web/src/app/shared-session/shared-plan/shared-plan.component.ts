import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TuiCardLarge } from '@taiga-ui/layout';
import { SharedExerciseComponent } from '../shared-exercise';
import type { SharedRowView } from '../shared-session.types';

@Component({
  selector: 'app-shared-plan',
  imports: [SharedExerciseComponent, TuiCardLarge],
  templateUrl: './shared-plan.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class SharedPlanComponent {
  readonly rows = input.required<SharedRowView[]>();
}
