import type { ResourceStatus } from '@angular/core';

// минимальный срез httpResource для рендера состояний страницы;
// value() бросает в состоянии ошибки, поэтому рядом всегда идёт hasValue().
// Собственный тип, а не Angular Resource<T>/HttpResourceRef<T>: у них value/status — Signal
// (callable-объект с equal/destroy) плюс error/snapshot/headers/destroy, и shim виджета
// exercise-history (plain-функции из inputs родителя) такой форме не удовлетворяет
export interface ResourceLike<T> {
  status: () => ResourceStatus;
  hasValue: () => boolean;
  value: () => T | undefined;
  reload: () => void;
}
