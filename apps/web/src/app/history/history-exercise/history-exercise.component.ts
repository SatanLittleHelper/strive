import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { SessionExerciseResults } from '@strive/api-interfaces';
import { TuiCell, TuiTitle } from '@taiga-ui/core';
import { TuiBadge } from '@taiga-ui/kit';
import { TuiCardLarge } from '@taiga-ui/layout';

@Component({
  selector: 'app-history-exercise',
  imports: [TuiBadge, TuiCardLarge, TuiCell, TuiTitle],
  templateUrl: './history-exercise.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class HistoryExerciseComponent {
  readonly exercise = input.required<SessionExerciseResults>();
}
