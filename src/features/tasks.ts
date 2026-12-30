
import { db } from "../data/database";
import { createId } from "../utils/id";

import type {
  RecurringTask,
  TaskFrequency,
  TaskCompletion
} from "../data/models";

export interface CreateTaskInput {
  title: string;
  description: string;
  frequency: TaskFrequency;
  weekday?: number;
  xpReward: number;
  currencyReward: number;
  skillRewardId?: string;
  domain: import("../data/models").QuestDomain;
  steps?: { id: string; title: string; count: number; target: number }[];
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function mondayOf(date: Date): string {
  const monday = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  const day = monday.getDay();

  monday.setDate(
    monday.getDate() - (day === 0 ? 6 : day - 1)
  );

  return localDateKey(monday);
}

export function getTaskPeriodKey(
  task: RecurringTask,
  date = new Date()
): string {
  if (task.frequency === "weekly") {
    return `weekly-${mondayOf(date)}`;
  }

  return `daily-${localDateKey(date)}`;
}

export function isTaskVisibleToday(
  task: RecurringTask,
  date = new Date()
): boolean {
  if (!task.active) return false;

  if (task.frequency === "daily") return true;

  if (task.frequency === "weekly") return false;

  return task.weekday === date.getDay();
}

export async function createRecurringTask(
  input: CreateTaskInput
): Promise<RecurringTask> {
  const title = input.title.trim();

  if (!title) {
    throw new Error("Le nom de la tâche est obligatoire.");
  }

  if (
    !Number.isFinite(input.xpReward) ||
    input.xpReward < 0 ||
    !Number.isFinite(input.currencyReward) ||
    input.currencyReward < 0
  ) {
    throw new Error("Les récompenses doivent être positives.");
  }

  if (
    input.frequency === "weekday" &&
    (
      input.weekday === undefined ||
      input.weekday < 0 ||
      input.weekday > 6
    )
  ) {
    throw new Error("Choisis un jour de la semaine.");
  }

  const task: RecurringTask = {
    id: createId(),
    title,
    description: input.description.trim(),
    steps: input.steps ?? [],
    domain: input.domain,
    frequency: input.frequency,
    weekday: input.frequency === "weekday"
      ? input.weekday
      : undefined,
    xpReward: input.xpReward,
    currencyReward: input.currencyReward,
    skillRewardId: input.skillRewardId || undefined,
    active: true,
    createdAt: new Date().toISOString()
  };

  await db.recurringTasks.add(task);

  return task;
}

export async function updateRecurringTask(
  id: string,
  changes: Partial<RecurringTask>
): Promise<void> {
  const task = await db.recurringTasks.get(id);

  if (!task) return;

  await db.recurringTasks.put({
    ...task,
    ...changes,
    id
  });
}

export async function deleteRecurringTask(
  id: string
): Promise<void> {
  await db.transaction(
    "rw",
    db.recurringTasks,
    db.taskCompletions,
    async () => {
      await db.recurringTasks.delete(id);

      const completions = await db.taskCompletions
        .where("taskId")
        .equals(id)
        .toArray();

      await db.taskCompletions.bulkDelete(
        completions.map(completion => completion.id)
      );
    }
  );
}

export async function completeRecurringTask(
  taskId: string
): Promise<boolean> {
  return db.transaction(
    "rw",
    db.recurringTasks,
    db.taskCompletions,
    db.characters,
    db.skills,
    async () => {
      const task = await db.recurringTasks.get(taskId);

      if (!task || !task.active) return false;

      const today = new Date();

      if (
        task.frequency === "weekday" &&
        task.weekday !== today.getDay()
      ) {
        return false;
      }

      const periodKey = getTaskPeriodKey(task, today);

      const completionId = `${task.id}__${periodKey}`;

      const existing = await db.taskCompletions.get(
        completionId
      );

      if (existing) return false;

      const character = await db.characters.get("player");

      if (character) {
        let experience =
          character.experience + task.xpReward;

        let level = character.level;

        while (experience >= 100) {
          experience -= 100;
          level++;
        }

        await db.characters.put({
          ...character,
          experience,
          level,
          currency:
            character.currency + task.currencyReward
        });
      }

      if (task.skillRewardId && task.xpReward > 0) {
        const skill = await db.skills.get(task.skillRewardId);

        if (skill) {
          let experience =
            skill.experience + task.xpReward;

          let level = skill.level;

          while (experience >= 100) {
            experience -= 100;
            level++;
          }

          await db.skills.put({
            ...skill,
            experience,
            level,
            parentIds: skill.parentIds ?? []
          });
        }
      }

      await db.taskCompletions.add({
        id: completionId,
        taskId: task.id,
        periodKey,
        completedAt: new Date().toISOString()
      });

      return true;
    }
  );
}

export async function getTaskCompletion(
  task: RecurringTask,
  date = new Date()
): Promise<boolean> {
  const id = `${task.id}__${getTaskPeriodKey(task, date)}`;

  return Boolean(await db.taskCompletions.get(id));
}


export async function changeRecurringTaskStepCount(
  taskId: string,
  stepId: string,
  delta: number
): Promise<void> {
  const task = await db.recurringTasks.get(taskId);
  if (!task || !task.active) return;
  const step = (task.steps ?? []).find(item => item.id === stepId);
  if (!step) return;

  const periodKey = getTaskPeriodKey(task);
  const id = `${taskId}__${periodKey}__step__${stepId}`;
  const existing = await db.taskCompletions.get(id);
  const current = Math.max(0, Math.min(step.target ?? 1, existing?.count ?? 0));
  const next = Math.max(0, Math.min(step.target ?? 1, current + delta));

  if (next === 0) {
    if (existing) await db.taskCompletions.delete(id);
  } else {
    await db.taskCompletions.put({
      id, taskId, periodKey, completedAt: new Date().toISOString(), stepId, count: next
    });
  }

  const allDone = (task.steps ?? []).length > 0 && await Promise.all(
    task.steps.map(item => {
      if (item.id === stepId) return Promise.resolve(next >= (item.target ?? 1));
      return db.taskCompletions.get(`${taskId}__${periodKey}__step__${item.id}`)
        .then(record => (record?.count ?? 0) >= (item.target ?? 1));
    })
  ).then(results => results.every(Boolean));

  if (allDone) await completeRecurringTask(taskId);
  else {
    const completedId = `${taskId}__${periodKey}`;
    await db.taskCompletions.delete(completedId);
  }
}

export function getRecurringStepCount(
  task: RecurringTask,
  stepId: string,
  completions: TaskCompletion[],
  date = new Date()
): number {
  const recordId = `${task.id}__${getTaskPeriodKey(task, date)}__step__${stepId}`;
  const step = (task.steps ?? []).find(item => item.id === stepId);
  return Math.min(step?.target ?? 1, completions.find(item => item.id === recordId)?.count ?? 0);
}
