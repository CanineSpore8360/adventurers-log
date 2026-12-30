<<<<<<< HEAD

import { db } from "../data/database";
import { createId } from "../utils/id";

import type {
  Skill,
  SkillCategory
} from "../data/models";

interface CreateSkillInput {
  name: string;
  category: SkillCategory;
  subcategory: string;
  description: string;
}

export async function createSkill(
  input: CreateSkillInput
): Promise<Skill> {
  const name = input.name.trim();

  if (!name) {
    throw new Error("Le nom de la compétence est obligatoire.");
  }

  const count = await db.skills.count();

  const skill: Skill = {
    id: createId(),
    name,
    category: input.category,
    subcategory: input.subcategory.trim(),
    description: input.description.trim(),
    level: 1,
    experience: 0,
    positionX: 100 + (count % 3) * 260,
    positionY: 100 + Math.floor(count / 3) * 180,
    parentIds: [],
    createdAt: new Date().toISOString()
  };

  await db.skills.add(skill);

  return skill;
}

export async function updateSkill(
  id: string,
  changes: Partial<Skill>
): Promise<void> {
  const skill = await db.skills.get(id);

  if (!skill) return;

  await db.skills.put({
    ...skill,
    ...changes,
    id,
    parentIds: changes.parentIds
      ? [...new Set(
          changes.parentIds.filter(parentId => parentId !== id)
        )]
      : skill.parentIds ?? []
  });
}

export async function addSkillExperience(
  id: string,
  amount: number
): Promise<void> {
  if (!Number.isFinite(amount) || amount <= 0) return;

  await db.transaction("rw", db.skills, async () => {
    const skill = await db.skills.get(id);

    if (!skill) return;

    let experience = skill.experience + amount;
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
  });
}

export async function deleteSkill(id: string): Promise<void> {
  await db.transaction(
    "rw",
    db.skills,
    db.quests,
    db.recurringTasks,
    async () => {
      await db.skills.delete(id);

      const skills = await db.skills.toArray();

      for (const skill of skills) {
        const parentIds = (skill.parentIds ?? [])
          .filter(parentId => parentId !== id);

        if (parentIds.length !== (skill.parentIds ?? []).length) {
          await db.skills.put({
            ...skill,
            parentIds
          });
        }
      }

      const quests = await db.quests.toArray();

      for (const quest of quests) {
        if (quest.skillRewardId === id) {
          await db.quests.update(quest.id, {
            skillRewardId: undefined
          });
        }
      }

      const tasks = await db.recurringTasks.toArray();

      for (const task of tasks) {
        if (task.skillRewardId === id) {
          await db.recurringTasks.update(task.id, {
            skillRewardId: undefined
          });
        }
      }
    }
  );
}

export async function getSkills(): Promise<Skill[]> {
  const skills = await db.skills.toArray();

  return skills.map(skill => ({
    ...skill,
    parentIds: skill.parentIds ?? []
  }));
}
=======

import { db } from "../data/database";
import { createId } from "../utils/id";

import type {
  Skill,
  SkillCategory
} from "../data/models";

interface CreateSkillInput {
  name: string;
  category: SkillCategory;
  subcategory: string;
  description: string;
}

export async function createSkill(
  input: CreateSkillInput
): Promise<Skill> {
  const name = input.name.trim();

  if (!name) {
    throw new Error("Le nom de la compétence est obligatoire.");
  }

  const count = await db.skills.count();

  const skill: Skill = {
    id: createId(),
    name,
    category: input.category,
    subcategory: input.subcategory.trim(),
    description: input.description.trim(),
    level: 1,
    experience: 0,
    positionX: 100 + (count % 3) * 260,
    positionY: 100 + Math.floor(count / 3) * 180,
    parentIds: [],
    createdAt: new Date().toISOString()
  };

  await db.skills.add(skill);

  return skill;
}

export async function updateSkill(
  id: string,
  changes: Partial<Skill>
): Promise<void> {
  const skill = await db.skills.get(id);

  if (!skill) return;

  await db.skills.put({
    ...skill,
    ...changes,
    id,
    parentIds: changes.parentIds
      ? [...new Set(
          changes.parentIds.filter(parentId => parentId !== id)
        )]
      : skill.parentIds ?? []
  });
}

export async function addSkillExperience(
  id: string,
  amount: number
): Promise<void> {
  if (!Number.isFinite(amount) || amount <= 0) return;

  await db.transaction("rw", db.skills, async () => {
    const skill = await db.skills.get(id);

    if (!skill) return;

    let experience = skill.experience + amount;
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
  });
}

export async function deleteSkill(id: string): Promise<void> {
  await db.transaction(
    "rw",
    db.skills,
    db.quests,
    db.recurringTasks,
    async () => {
      await db.skills.delete(id);

      const skills = await db.skills.toArray();

      for (const skill of skills) {
        const parentIds = (skill.parentIds ?? [])
          .filter(parentId => parentId !== id);

        if (parentIds.length !== (skill.parentIds ?? []).length) {
          await db.skills.put({
            ...skill,
            parentIds
          });
        }
      }

      const quests = await db.quests.toArray();

      for (const quest of quests) {
        if (quest.skillRewardId === id) {
          await db.quests.update(quest.id, {
            skillRewardId: undefined
          });
        }
      }

      const tasks = await db.recurringTasks.toArray();

      for (const task of tasks) {
        if (task.skillRewardId === id) {
          await db.recurringTasks.update(task.id, {
            skillRewardId: undefined
          });
        }
      }
    }
  );
}

export async function getSkills(): Promise<Skill[]> {
  const skills = await db.skills.toArray();

  return skills.map(skill => ({
    ...skill,
    parentIds: skill.parentIds ?? []
  }));
}
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
