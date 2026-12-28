import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TuiCell, TuiTitle } from '@taiga-ui/core';
import { TuiBadge } from '@taiga-ui/kit';
import type { SharedExerciseStatus, SharedExerciseView } from '../shared-session.types';

@Component({
  selector: 'li[app-shared-exercise]',
  imports: [TuiBadge, TuiCell, TuiTitle],
  templateUrl: './shared-exercise.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid' },
})
export class SharedExerciseComponent {
  readonly item = input.required<SharedExerciseView>();

  protected readonly statusLabel: Record<SharedExerciseStatus, string> = {
    done: 'Завершено',
    current: 'Сейчас',
    todo: 'Не начато',
    skipped: 'Пропущено',
  };
  protected readonly statusAppearance: Record<SharedExerciseStatus, string> = {
    done: 'positive',
    current: 'info',
    todo: 'neutral',
    skipped: 'neutral',
  };
}
