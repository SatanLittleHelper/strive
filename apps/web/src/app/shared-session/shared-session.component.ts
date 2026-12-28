import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TuiNotification } from '@taiga-ui/core';
import { ListSkeletonComponent } from '../shared/list-skeleton';
import { ResourceStateComponent, type ResourceLike } from '../shared/resource-state';
import { SharedContentComponent } from './shared-content';
import { toSharedView } from './shared-session.helpers';
import type { SharedView } from './shared-session.types';
import { SharedSessionService } from './shared-session.service';

@Component({
  selector: 'app-shared-session',
  imports: [ListSkeletonComponent, ResourceStateComponent, SharedContentComponent, TuiNotification],
  templateUrl: './shared-session.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mx-auto block w-full max-w-180 px-4 py-6' },
})
export class SharedSessionComponent {
  readonly token = input.required<string>();

  private readonly watch = inject(SharedSessionService).watch(this.token);

  protected readonly state = this.watch.status;
  protected readonly offline = this.watch.offline;
  protected readonly view = computed(() => {
    const shared = this.watch.session();

    return shared ? toSharedView(shared) : null;
  });

  // опрос идёт своим потоком, а не httpResource: состояния страницы приводятся к общему компоненту
  protected readonly resource: ResourceLike<SharedView | null> = {
    status: () => (this.state() === 'loading' ? 'loading' : 'resolved'),
    hasValue: () => true,
    value: () => (this.state() === 'ready' ? this.view() : null),
    reload: () => undefined,
  };
}
