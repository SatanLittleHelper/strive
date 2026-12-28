import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TuiTitle } from '@taiga-ui/core';
import { TuiBadge } from '@taiga-ui/kit';
import { TuiHeader } from '@taiga-ui/layout';
import { formatDuration, formatVolume } from '../../history/format-session-summary';
import { SessionProgressComponent } from '../../sessions/session-progress';
import { SharedPlanComponent } from '../shared-plan';
import type { SharedView } from '../shared-session.types';

@Component({
  selector: 'app-shared-content',
  imports: [SessionProgressComponent, SharedPlanComponent, TuiBadge, TuiHeader, TuiTitle],
  templateUrl: './shared-content.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid gap-4' },
})
export class SharedContentComponent {
  readonly view = input.required<SharedView | null>();

  protected readonly formatDuration = formatDuration;
  protected readonly formatVolume = formatVolume;
}
