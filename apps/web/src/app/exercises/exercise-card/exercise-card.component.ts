import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ExerciseDetails } from '@strive/api-interfaces';
import { TuiTitle } from '@taiga-ui/core';
import { toExerciseView } from '../exercise-card.helpers';
import { ExerciseImagesComponent } from '../exercise-images';
import { ExerciseInstructionsComponent } from '../exercise-instructions';
import { ExerciseTagsComponent } from '../exercise-tags';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  selector: 'app-exercise-card',
  imports: [ExerciseImagesComponent, ExerciseInstructionsComponent, ExerciseTagsComponent, TuiTitle],
  templateUrl: './exercise-card.component.html',
})
export class ExerciseCardComponent {
  readonly exercise = input.required<ExerciseDetails>();

  protected readonly view = computed(() => toExerciseView(this.exercise()));
}
