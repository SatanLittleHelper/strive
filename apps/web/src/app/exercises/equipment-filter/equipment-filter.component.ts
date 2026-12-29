import { ChangeDetectionStrategy, Component, computed, effect, input, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import type { Equipment } from '@strive/api-interfaces';
import { TuiDropdown, TuiTextfield } from '@taiga-ui/core';
import { TuiChevron, TuiDataListWrapper, TuiSelect } from '@taiga-ui/kit';
import { equipmentLabel } from '../exercise-labels';
import type { EquipmentOption } from './equipment-filter.types';

const ALL_EQUIPMENT = '';

@Component({
  selector: 'app-equipment-filter',
  imports: [ReactiveFormsModule, TuiChevron, TuiDataListWrapper, TuiDropdown, TuiSelect, TuiTextfield],
  templateUrl: './equipment-filter.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class EquipmentFilterComponent {
  readonly options = input.required<Equipment[]>();
  readonly value = input<EquipmentOption>(ALL_EQUIPMENT);
  readonly valueChange = output<EquipmentOption>();

  protected readonly items = computed(() => [ALL_EQUIPMENT, ...this.options()]);
  protected readonly control = new FormControl<EquipmentOption>(ALL_EQUIPMENT, { nonNullable: true });
  protected readonly stringify = (value: EquipmentOption): string =>
    value ? equipmentLabel(value) : 'Всё оборудование';

  constructor() {
    effect(() => this.control.setValue(this.value(), { emitEvent: false }));
    this.control.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => this.valueChange.emit(value ?? ''));
  }
}
