import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TuiButton } from '@taiga-ui/core';
import type { PrimaryAction } from '..';

@Component({
  selector: 'app-session-actions',
  imports: [TuiButton],
  templateUrl: './session-actions.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class SessionActionsComponent {
  readonly action = input.required<PrimaryAction>();
  readonly label = input.required<string>();
  readonly formId = input.required<string>();
  readonly busy = input.required<boolean>();
  readonly isFirst = input.required<boolean>();
  readonly isLast = input.required<boolean>();
  readonly primary = output<void>();
  readonly previous = output<void>();
  readonly next = output<void>();
}
