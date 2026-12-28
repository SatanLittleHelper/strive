import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuiLink, TuiTitle } from '@taiga-ui/core';
import { TuiBadge } from '@taiga-ui/kit';
import { TuiHeader } from '@taiga-ui/layout';
import { SessionsService } from '../../sessions';
import { ResourceStateComponent } from '../../shared/resource-state';
import { formatDuration, formatVolume } from '../format-session-summary';
import { HistoryExerciseComponent } from '../history-exercise';
import { SESSION_DATE_FORMAT } from '../history.constants';
import { ListSkeletonComponent } from '../../shared/list-skeleton';

@Component({
  selector: 'app-history-details',
  imports: [
    ListSkeletonComponent,
    ResourceStateComponent,
    HistoryExerciseComponent,
    DatePipe,
    RouterLink,
    TuiBadge,
    TuiHeader,
    TuiLink,
    TuiTitle,
  ],
  templateUrl: './history-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class HistoryDetailsComponent {
  readonly id = input.required<string>();

  // отсутствие/незавершённая/чужая сводка — 200 data:null → пустая ветка; 400 — ошибка с повтором
  protected readonly summary = inject(SessionsService).getSummary(this.id);
  protected readonly dateFormat = SESSION_DATE_FORMAT;
  protected readonly formatDuration = formatDuration;
  protected readonly formatVolume = formatVolume;
}
