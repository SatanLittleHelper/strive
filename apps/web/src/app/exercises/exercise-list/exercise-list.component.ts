import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ExerciseListItem } from '@strive/api-interfaces';
import { TuiButton, TuiCell, TuiTitle } from '@taiga-ui/core';
import { equipmentLabel, muscleLabel } from '../exercise-labels';

const PAGE_SIZE = 50;

@Component({
  selector: 'app-exercise-list',
  imports: [RouterLink, TuiButton, TuiCell, TuiTitle],
  templateUrl: './exercise-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ExerciseListComponent {
  readonly exercises = input.required<ExerciseListItem[]>();

  protected readonly limit = linkedSignal({ source: this.exercises, computation: () => PAGE_SIZE });
  protected readonly rows = computed(() =>
    this.exercises()
      .slice(0, this.limit())
      .map(({ id, name, primaryMuscles, equipment }) => ({
        id,
        name,
        subtitle: [...primaryMuscles.map(muscleLabel), ...(equipment === null ? [] : [equipmentLabel(equipment)])].join(
          ' · ',
        ),
      })),
  );
  protected readonly hasMore = computed(() => this.limit() < this.exercises().length);

  protected showMore(): void {
    this.limit.update((limit) => limit + PAGE_SIZE);
  }
}
