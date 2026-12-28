import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TuiCell, TuiTitle } from '@taiga-ui/core';
import { TuiSkeleton } from '@taiga-ui/kit';
import { TuiCardLarge, TuiHeader } from '@taiga-ui/layout';

const SKELETON_ROWS = [1, 2, 3];

@Component({
  selector: 'app-list-skeleton',
  imports: [TuiCardLarge, TuiCell, TuiHeader, TuiSkeleton, TuiTitle],
  templateUrl: './list-skeleton.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid gap-3' },
})
export class ListSkeletonComponent {
  readonly variant = input.required<'card' | 'cell'>();

  protected readonly rows = SKELETON_ROWS;
}
