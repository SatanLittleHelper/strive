import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TuiInput, TuiTextfield } from '@taiga-ui/core';
import { debounceTime } from 'rxjs';

const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-exercise-search-field',
  imports: [ReactiveFormsModule, TuiInput, TuiTextfield],
  templateUrl: './exercise-search-field.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ExerciseSearchFieldComponent {
  readonly label = input.required<string>();
  readonly value = input('');
  readonly valueChange = output<string>();

  protected readonly control = new FormControl('', { nonNullable: true });

  constructor() {
    effect(() => {
      if (this.control.value !== this.value()) this.control.setValue(this.value(), { emitEvent: false });
    });
    this.control.valueChanges
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), takeUntilDestroyed())
      .subscribe((value) => this.valueChange.emit(value ?? ''));
  }
}
