import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TuiNotification } from '@taiga-ui/core';
import type { ShareMessage } from '../share-link.types';

const VIEWS = {
  success: { appearance: 'positive', role: 'status' },
  error: { appearance: 'negative', role: 'alert' },
};

@Component({
  selector: 'app-share-notice',
  imports: [TuiNotification],
  templateUrl: './share-notice.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class ShareNoticeComponent {
  readonly message = input.required<ShareMessage | null>();

  protected readonly view = computed(() => {
    const message = this.message();

    return message ? { text: message.text, ...VIEWS[message.type] } : null;
  });
}
