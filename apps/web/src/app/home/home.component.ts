import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TuiTitle } from '@taiga-ui/core';
import { TuiSkeleton } from '@taiga-ui/kit';
import { TuiCardLarge, TuiHeader } from '@taiga-ui/layout';
import type { HomeResponse } from '@strive/api-interfaces';
import { ContinueBannerComponent } from '../sessions/continue-banner';
import { ResourceStateComponent } from '../shared/resource-state';
import { HomeApiService } from './home.api.service';
import { NextWorkoutComponent } from './next-workout';

@Component({
  selector: 'app-home',
  imports: [
    ContinueBannerComponent,
    NextWorkoutComponent,
    ResourceStateComponent,
    TuiCardLarge,
    TuiHeader,
    TuiSkeleton,
    TuiTitle,
  ],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class HomeComponent {
  protected readonly home = inject(HomeApiService).getHome();

  // ответ главной — размеченное union-значение, пустота здесь это kind === 'empty'
  protected readonly isHomeEmpty = (value: HomeResponse | undefined): boolean =>
    !value || value.kind === 'empty';
}
