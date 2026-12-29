import type { Equipment, Muscle } from '@strive/api-interfaces';

const MUSCLE_LABELS: Record<Muscle, string> = {
  abdominals: 'пресс',
  abductors: 'отводящие бедра',
  adductors: 'приводящие бедра',
  biceps: 'бицепс',
  calves: 'икры',
  cardio: 'кардио',
  chest: 'грудь',
  forearms: 'предплечья',
  glutes: 'ягодицы',
  hamstrings: 'задняя поверхность бедра',
  lats: 'широчайшие',
  lower_back: 'поясница',
  middle_back: 'середина спины',
  neck: 'шея',
  quadriceps: 'квадрицепсы',
  shoulders: 'плечи',
  traps: 'трапеции',
  triceps: 'трицепс',
};

const EQUIPMENT_LABELS: Record<Equipment, string> = {
  bands: 'резинки',
  barbell: 'штанга',
  body_only: 'свой вес',
  cable: 'блок',
  dumbbell: 'гантели',
  ez_curl_bar: 'EZ-гриф',
  exercise_ball: 'фитбол',
  foam_roll: 'массажный ролл',
  kettlebells: 'гири',
  machine: 'тренажёр',
  medicine_ball: 'медбол',
  other: 'другое',
};

export function muscleLabel(muscle: Muscle): string {
  return MUSCLE_LABELS[muscle];
}

export function equipmentLabel(equipment: Equipment): string {
  return EQUIPMENT_LABELS[equipment];
}
