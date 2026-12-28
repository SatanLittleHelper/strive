import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  input,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TuiLoader } from '@taiga-ui/core';
import { getResourceViewState } from '../../api/resource-view-state';
import { EmptyStateComponent } from '../empty-state';
import { ErrorStateComponent } from '../error-state';
import type { ResourceLike } from './resource-state.types';

const DEFAULT_EMPTY_MESSAGE = 'Нет данных';
const DEFAULT_LOADING_LABEL = 'Загрузка';
const DEFAULT_ERROR_MESSAGE = 'Не удалось загрузить данные';

function isValueEmpty(value: unknown): boolean {
  return Array.isArray(value) ? value.length === 0 : value == null;
}

@Component({
  selector: 'app-resource-state',
  imports: [EmptyStateComponent, ErrorStateComponent, NgTemplateOutlet, TuiLoader],
  templateUrl: './resource-state.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ResourceStateComponent<T> {
  readonly resource = input.required<ResourceLike<T>>();
  readonly emptyMessage = input(DEFAULT_EMPTY_MESSAGE);
  readonly loadingLabel = input(DEFAULT_LOADING_LABEL);
  readonly errorMessage = input(DEFAULT_ERROR_MESSAGE);
  readonly hideEmpty = input(false, { transform: booleanAttribute });
  readonly isEmpty = input<(value: T | undefined) => boolean>(isValueEmpty);

  // query by template reference name: безымянные implicit-шаблоны контролов (@for/@if) в контенте
  // тоже дают TemplateRef, и первый попавшийся окажется скелетоном, а не списком
  protected readonly content = contentChild('readyContent', { read: TemplateRef });

  protected readonly viewState = computed(() => {
    // все статусы ресурса (idle/loading/reloading/resolved/local/error) сводим к четырём состояниям
    // страницы; пустоту проверяем только когда значение есть: value() бросает в состоянии ошибки.
    // hasValue() тут не замена isEmpty: он true и для разрешённого [] / {sessions: []},
    // а это по-прежнему пустое состояние (H2-E4), и только !hasValue() guard'ит value() от броска
    const state = getResourceViewState({
      status: this.resource().status(),
      isEmpty: !this.resource().hasValue() || this.isEmpty()(this.resource().value()),
    });

    return state === 'empty' && this.hideEmpty() ? 'hidden' : state;
  });

  protected readonly data = computed(() => (this.viewState() === 'ready' ? this.resource().value() : undefined));

  protected retry(): void {
    this.resource().reload();
  }
}
