import type { NavItem } from './bottom-nav.types';

export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Главная', icon: '@tui.house', exact: true },
  { path: '/workouts', label: 'Тренировки', icon: '@tui.dumbbell' },
  { path: '/exercises', label: 'Упражнения', icon: '@tui.book-open' },
  { path: '/history', label: 'История', icon: '@tui.history' },
];
