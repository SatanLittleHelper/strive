import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { Equipment } from '@strive/api-interfaces';
import { TuiLink, TuiTitle } from '@taiga-ui/core';
import { resourceValue } from '../../shared/resource-state';
import { EquipmentFilterComponent } from '../equipment-filter';
import { toSearchQuery } from '../exercise-query';
import { ExerciseResultsComponent } from '../exercise-results';
import { ExerciseSearchFieldComponent } from '../exercise-search-field';
import { ExercisesService } from '../exercises.service';

@Component({
  selector: 'app-group-exercises',
  imports: [
    EquipmentFilterComponent,
    ExerciseResultsComponent,
    ExerciseSearchFieldComponent,
    RouterLink,
    TuiLink,
    TuiTitle,
  ],
  templateUrl: './group-exercises.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class GroupExercisesComponent {
  readonly group = input.required<string>();
  readonly q = input<string>();
  readonly equipment = input<Equipment>();

  private readonly router = inject(Router);
  private readonly exercises = inject(ExercisesService);
  private readonly groups = this.exercises.getGroups();

  protected readonly title = computed(
    () => resourceValue(this.groups)?.find((item) => item.key === this.group())?.label ?? '',
  );
  protected readonly results = this.exercises.search(() => ({
    group: this.group(),
    q: toSearchQuery(this.q()),
    equipment: this.equipment(),
  }));
  protected readonly options = linkedSignal<Equipment[] | undefined, Equipment[]>({
    source: () => resourceValue(this.results)?.equipment,
    computation: (equipment, previous) => equipment ?? previous?.value ?? [],
  });

  protected search(q: string): void {
    this.setQueryParams({ q: q || null });
  }

  protected filter(equipment: Equipment | ''): void {
    this.setQueryParams({ equipment: equipment || null });
  }

  private setQueryParams(queryParams: Record<string, string | null>): void {
    void this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
