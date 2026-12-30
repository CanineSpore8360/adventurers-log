
import { db } from "../data/database";
import { createId } from "../utils/id";

import type {
  Quest,
  QuestStatus
} from "../data/models";

const now = () => new Date().toISOString();

export async function createQuest(
  input: Pick<Quest, "title"> &
    Partial<Omit<Quest, "id" | "title" | "createdAt" | "updatedAt">>
): Promise<Quest> {
  const title = input.title.trim();

  if (!title) {
    throw new Error("Le titre est obligatoire.");
  }

  const quest: Quest = {
    id: createId(),
    title,
    description: input.description ?? "",
    status: input.status ?? "todo",
    type: input.type ?? "side",
    difficulty: input.difficulty ?? 1,
    priority: input.priority ?? 1,
    xpReward: input.xpReward ?? 20,
    socialXpReward: input.socialXpReward ?? 0,
    currencyReward: input.currencyReward ?? 5,
    skillRewardId: input.skillRewardId,
    domainIds: input.domainIds ?? [],
    steps: input.steps ?? [],
    dueDate: input.dueDate,
    createdAt: now(),
    updatedAt: now()
  };

  await db.quests.add(quest);

  return quest;
}

export async function updateQuest(
  id: string,
  changes: Partial<Quest>
): Promise<void> {
  const quest = await db.quests.get(id);

  if (!quest) return;

  // Évite de modifier une récompense déjà distribuée.
  const safeChanges = quest.rewardedAt
    ? {
        ...changes,
        xpReward: quest.xpReward,
        currencyReward: quest.currencyReward,
        skillRewardId: quest.skillRewardId,
        socialContactId: quest.socialContactId,
        socialXpReward: quest.socialXpReward ?? 0
      }
    : changes;

  await db.quests.put({
    ...quest,
    ...safeChanges,
    id,
    updatedAt: now()
  });
}

export async function deleteQuest(id: string): Promise<void> {
  await db.quests.delete(id);
}

export async function setQuestStatus(
  id: string,
  status: QuestStatus
): Promise<void> {
  await db.transaction(
    "rw",
    db.quests,
    db.characters,
    db.skills,
    db.contacts,
    async () => {
      const quest = await db.quests.get(id);

      if (!quest) return;

      if (
        status === "completed" &&
        quest.status !== "completed" &&
        !quest.rewardedAt
      ) {
        const character = await db.characters.get("player");

        if (character) {
          let experience =
            character.experience + Math.max(0, quest.xpReward);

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
              character.currency +
              Math.max(0, quest.currencyReward)
          });
        }

        if (quest.socialContactId && quest.socialXpReward > 0) {
          const contact = await db.contacts.get(quest.socialContactId);
          if (contact) {
            let experience = contact.experience + Math.max(0, quest.socialXpReward);
            let level = contact.level;
            while (experience >= 100) { experience -= 100; level++; }
            await db.contacts.put({ ...contact, experience, level });
          }
        }

        if (quest.skillRewardId) {
          const skill = await db.skills.get(quest.skillRewardId);

          if (skill) {
            let experience =
              skill.experience + Math.max(0, quest.xpReward);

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

        await db.quests.put({
          ...quest,
          status,
          rewardedAt: now(),
          updatedAt: now()
        });

        return;
      }

      await db.quests.put({
        ...quest,
        status,
        updatedAt: now()
      });
    }
  );
}

export async function changeQuestStepCount(
  questId: string,
  stepId: string,
  delta: number
): Promise<void> {
  const quest = await db.quests.get(questId);
  if (!quest) return;
  const steps = (quest.steps ?? []).map(step => step.id === stepId
    ? { ...step, count: Math.max(0, Math.min(step.target ?? 1, (step.count ?? 0) + delta)) }
    : step);
  await db.quests.put({ ...quest, steps, updatedAt: now() });
}

export async function listQuests(): Promise<Quest[]> {
  return db.quests
    .orderBy("createdAt")
    .reverse()
    .toArray();
}
