
import { db } from "../data/database";
import type { AppBackup } from "../data/models";

export async function exportBackup(): Promise<AppBackup> {
  const [
    quests,
    skills,
    recurringTasks,
    taskCompletions,
    events,
    shopItems,
    transactions,
    characters,
    contacts,
    settings
  ] = await Promise.all([
    db.quests.toArray(),
    db.skills.toArray(),
    db.recurringTasks.toArray(),
    db.taskCompletions.toArray(),
    db.events.toArray(),
    db.shopItems.toArray(),
    db.transactions.toArray(),
    db.characters.toArray(),
    db.contacts.toArray(),
    db.settings.toArray()
  ]);

  return {
    version: 3,
    exportedAt: new Date().toISOString(),
    quests,
    skills,
    recurringTasks,
    taskCompletions,
    events,
    shopItems,
    transactions,
    characters,
    contacts,
    settings
  };
}

export async function importBackup(
  backup: AppBackup
): Promise<void> {
  if (
    !backup ||
    ![1, 2, 3].includes(backup.version) ||
    !Array.isArray(backup.quests) ||
    !Array.isArray(backup.skills) ||
    !Array.isArray(backup.events) ||
    !Array.isArray(backup.shopItems) ||
    !Array.isArray(backup.transactions) ||
    !Array.isArray(backup.characters) ||
    !Array.isArray(backup.settings)
  ) {
    throw new Error("Fichier de sauvegarde invalide.");
  }

  const recurringTasks = backup.recurringTasks ?? [];
  const taskCompletions = backup.taskCompletions ?? [];

  await db.transaction(
    "rw",
    [
      db.quests,
      db.skills,
      db.recurringTasks,
      db.taskCompletions,
      db.events,
      db.shopItems,
      db.transactions,
      db.characters,
      db.contacts,
      db.settings
    ],
    async () => {
      await Promise.all([
        db.quests.clear(),
        db.skills.clear(),
        db.recurringTasks.clear(),
        db.taskCompletions.clear(),
        db.events.clear(),
        db.shopItems.clear(),
        db.transactions.clear(),
        db.characters.clear(),
        db.contacts.clear(),
        db.settings.clear()
      ]);

      await Promise.all([
        db.quests.bulkAdd(backup.quests),

        db.skills.bulkAdd(
          backup.skills.map(skill => ({
            ...skill,
            parentIds: skill.parentIds ??
              ((skill as unknown as { parentId?: string }).parentId
                ? [(skill as unknown as { parentId: string }).parentId]
                : [])
          }))
        ),

        db.recurringTasks.bulkAdd(recurringTasks),

        db.taskCompletions.bulkAdd(taskCompletions),

        db.events.bulkAdd(backup.events),

        db.shopItems.bulkAdd(backup.shopItems),

        db.transactions.bulkAdd(backup.transactions),

        db.characters.bulkAdd(backup.characters),

        db.contacts.bulkAdd(backup.contacts ?? []),

        db.settings.bulkAdd(backup.settings)
      ]);
    }
  );
}
