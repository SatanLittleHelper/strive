import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TuiButton, TuiNotification } from '@taiga-ui/core';
import type { PendingAdvance } from '..';

@Component({
  selector: 'app-advance-notice',
  imports: [TuiButton, TuiNotification],
  templateUrl: './advance-notice.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class AdvanceNoticeComponent {
  readonly pending = input.required<PendingAdvance | null>();
  readonly name = input.required<string>();
  readonly totalSeconds = input.required<number>();
  readonly cancelled = output<void>();
}
