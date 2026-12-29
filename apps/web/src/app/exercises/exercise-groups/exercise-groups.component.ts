import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { TuiTitle } from '@taiga-ui/core';
import { toSearchQuery } from '../exercise-query';
import { ExerciseResultsComponent } from '../exercise-results';
import { ExerciseSearchFieldComponent } from '../exercise-search-field';
import { ExercisesService } from '../exercises.service';
import { MuscleGroupListComponent } from '../muscle-group-list';

@Component({
  selector: 'app-exercise-groups',
  imports: [ExerciseResultsComponent, ExerciseSearchFieldComponent, MuscleGroupListComponent, TuiTitle],
  templateUrl: './exercise-groups.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ExerciseGroupsComponent {
  readonly q = input<string>();

  private readonly router = inject(Router);

  protected readonly query = computed(() => toSearchQuery(this.q()));
  protected readonly results = inject(ExercisesService).search(() => {
    const q = this.query();

    return q ? { q } : undefined;
  });

  protected search(q: string): void {
    void this.router.navigate([], { queryParams: { q: q || null }, replaceUrl: true });
  }
}
