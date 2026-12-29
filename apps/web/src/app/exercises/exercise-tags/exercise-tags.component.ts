import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TuiBadge } from '@taiga-ui/kit';
import type { ExerciseTag } from '../exercise-card.helpers';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  selector: 'app-exercise-tags',
  imports: [TuiBadge],
  templateUrl: './exercise-tags.component.html',
})
export class ExerciseTagsComponent {
  readonly tags = input.required<ExerciseTag[]>();
}
