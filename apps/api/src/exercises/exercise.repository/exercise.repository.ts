import { Injectable } from '@nestjs/common';
import type {
  Equipment,
  ExerciseDetails,
  ExerciseSearchRequest,
  ExerciseSearchResponse,
  MuscleGroupSummary,
} from '@strive/api-interfaces';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/index.js';
import { splitWords } from '../exercise.helpers/index.js';
import { toExerciseDetails, toExerciseListItem } from '../exercise.mapper.js';

const LIST_SELECT = {
  id: true,
  name: true,
  equipment: true,
  muscles: {
    where: { is_primary: true },
    orderBy: { muscle_id: 'asc' },
    select: { muscle: { select: { code: true } } },
  },
} satisfies Prisma.exerciseSelect;

function inGroup(key: string): Prisma.exerciseWhereInput {
  return { muscles: { some: { is_primary: true, muscle: { group: { key } } } } };
}

@Injectable()
export class ExerciseRepository {
  constructor(private readonly prisma: PrismaService) {}

  async search({ q, group, equipment }: ExerciseSearchRequest): Promise<ExerciseSearchResponse> {
    const words = splitWords(q).map((word) => ({ search_text: { contains: word } }));
    const groups = await this.prisma.muscle_group.findMany({ where: { key: group }, orderBy: { id: 'asc' } });
    const [sections, options] = await Promise.all([
      Promise.all(
        groups.map(async ({ key, name }) => {
          const rows = await this.prisma.exercise.findMany({
            where: { AND: [inGroup(key), ...words], equipment },
            select: LIST_SELECT,
            orderBy: { name: 'asc' },
          });

          return { key, label: name, exercises: rows.map(toExerciseListItem) };
        }),
      ),
      group === undefined ? [] : this.findEquipment(group),
    ]);

    return { sections: sections.filter((section) => section.exercises.length > 0), equipment: options };
  }

  async getGroups(): Promise<MuscleGroupSummary[]> {
    const groups = await this.prisma.muscle_group.findMany({ orderBy: { id: 'asc' } });

    return Promise.all(
      groups.map(async ({ key, name }) => ({
        key,
        label: name,
        count: await this.prisma.exercise.count({ where: inGroup(key) }),
      })),
    );
  }

  async findById(id: number): Promise<ExerciseDetails | null> {
    const row = await this.prisma.exercise.findUnique({
      where: { id },
      include: { muscles: { include: { muscle: true }, orderBy: { muscle_id: 'asc' } } },
    });

    return row === null ? null : toExerciseDetails(row);
  }

  private async findEquipment(group: string): Promise<Equipment[]> {
    const rows = await this.prisma.exercise.findMany({
      where: { ...inGroup(group), equipment: { not: null } },
      select: { equipment: true },
      distinct: ['equipment'],
      orderBy: { equipment: 'asc' },
    });

    return rows.flatMap((row) => (row.equipment === null ? [] : [row.equipment]));
  }
}
