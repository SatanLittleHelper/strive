import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  selector: 'app-exercise-images',
  templateUrl: './exercise-images.component.html',
})
export class ExerciseImagesComponent {
  readonly images = input.required<string[]>();
  readonly name = input.required<string>();
}
