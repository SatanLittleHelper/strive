import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuiTitle } from '@taiga-ui/core';
import { TuiBadge } from '@taiga-ui/kit';
import { TuiCardLarge, TuiHeader } from '@taiga-ui/layout';
import type { SessionListResponse } from '@strive/api-interfaces';
import { SessionsService } from '../../sessions';
import { ResourceStateComponent } from '../../shared/resource-state';
import { formatSessionSummary } from '../format-session-summary';
import { SESSION_DATE_FORMAT } from '../history.constants';
import { ListSkeletonComponent } from '../../shared/list-skeleton';

@Component({
  selector: 'app-history-list',
  imports: [
    ListSkeletonComponent,
    DatePipe,
    ResourceStateComponent,
    RouterLink,
    TuiBadge,
    TuiCardLarge,
    TuiHeader,
    TuiTitle,
  ],
  templateUrl: './history-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class HistoryListComponent {
  protected readonly sessions = inject(SessionsService).getFinished();
  protected readonly dateFormat = SESSION_DATE_FORMAT;
  protected readonly formatSessionSummary = formatSessionSummary;

  // ответ — объект { sessions }, а не массив, поэтому предикат пустоты свой
  protected readonly isListEmpty = (value: SessionListResponse | undefined): boolean =>
    (value?.sessions.length ?? 0) === 0;
}
