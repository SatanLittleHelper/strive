import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { InstructionsLanguage } from '@strive/api-interfaces';
import type { ExerciseStep } from '../exercise-card.helpers';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  selector: 'app-exercise-instructions',
  templateUrl: './exercise-instructions.component.html',
})
export class ExerciseInstructionsComponent {
  readonly steps = input.required<ExerciseStep[]>();
  readonly language = input.required<InstructionsLanguage | null>();
}
