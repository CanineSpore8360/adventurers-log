
import Dexie, { type Table } from "dexie";

import type {
  Quest,
  Skill,
  SkillCategory,
  CalendarEvent,
  ShopItem,
  Transaction,
  Character,
  AppSettings,
  RecurringTask,
  TaskCompletion,
  SocialContact
} from "./models";

import {
  DEFAULT_CHARACTER,
  DEFAULT_SETTINGS,
  DEFAULT_SHOP_ITEMS
} from "./defaults";

class GameDatabase extends Dexie {
  quests!: Table<Quest, string>;
  skills!: Table<Skill, string>;
  events!: Table<CalendarEvent, string>;
  shopItems!: Table<ShopItem, string>;
  transactions!: Table<Transaction, string>;
  characters!: Table<Character, string>;
  contacts!: Table<SocialContact, string>;
  settings!: Table<AppSettings, string>;
  recurringTasks!: Table<RecurringTask, string>;
  taskCompletions!: Table<TaskCompletion, string>;

  constructor() {
    super("AdventurersLog");

    this.version(1).stores({
      quests: "id, status, type, dueDate, createdAt",
      skills: "id, category, name",
      events: "id, date, questId",
      shopItems: "id, category, owned",
      transactions: "id, date, itemId",
      characters: "id",
      settings: "id"
    });

    this.version(2)
      .stores({
        quests: "id, status, type, dueDate, createdAt",
        skills: "id, category, subcategory, parentId, name",
        events: "id, date, questId",
        shopItems: "id, category, owned",
        transactions: "id, date, itemId",
        characters: "id",
        settings: "id"
      })
      .upgrade(async transaction => {
        await transaction.table("skills")
          .toCollection()
          .modify((skill: Record<string, unknown>) => {
            const oldCategory = String(
              skill.category ?? "Général"
            );

            if (
              ["Social", "Pro", "Perso"].includes(oldCategory)
            ) {
              skill.category = oldCategory;
              skill.subcategory = "";
            } else {
              skill.category = "Perso";
              skill.subcategory = oldCategory;
            }

            skill.positionX = Number(skill.positionX ?? 0);
            skill.positionY = Number(skill.positionY ?? 0);
          });
      });

    this.version(3)
      .stores({
        quests: "id, status, type, dueDate, createdAt",
        skills: "id, category, subcategory, parentId, name",
        events: "id, date, questId",
        shopItems: "id, category, owned",
        transactions: "id, date, itemId",
        characters: "id",
        settings: "id"
      })
      .upgrade(async transaction => {
        const categoryMap: Record<string, SkillCategory> = {
          Social: "Social",
          Pro: "Work",
          Professionel: "Work",
          Professionnel: "Work",
          Work: "Work",
          Perso: "Personal Growth",
          Personnel: "Personal Growth",
          "Personal Growth": "Personal Growth"
        };

        await transaction.table("skills")
          .toCollection()
          .modify((skill: Record<string, unknown>) => {
            const oldCategory = String(skill.category ?? "Perso");
            const oldSubcategory = String(skill.subcategory ?? "");

            const categorySource =
              oldCategory === "Perso" &&
              [
                "Pro",
                "Professionel",
                "Professionnel",
                "Work",
                "Personnel",
                "Personal Growth"
              ].includes(oldSubcategory)
                ? oldSubcategory
                : oldCategory;

            skill.category =
              categoryMap[categorySource] ?? "Personal Growth";

            skill.subcategory =
              categorySource !== oldSubcategory
                ? ""
                : oldSubcategory;

            skill.positionX = Number(skill.positionX ?? 0);
            skill.positionY = Number(skill.positionY ?? 0);
          });

        const migrateDomains = (domains: unknown): string[] => {
          if (!Array.isArray(domains)) return [];

          return domains.map(domain => {
            const value = String(domain);

            if (
              ["Pro", "Professionel", "Professionnel"].includes(value)
            ) {
              return "Work";
            }

            if (["Perso", "Personnel"].includes(value)) {
              return "Personal Growth";
            }

            return value;
          });
        };

        await transaction.table("quests")
          .toCollection()
          .modify((quest: Record<string, unknown>) => {
            quest.domainIds = migrateDomains(quest.domainIds);
          });

        await transaction.table("settings")
          .toCollection()
          .modify((settings: Record<string, unknown>) => {
            settings.domains = migrateDomains(settings.domains);
          });
      });

    // Version 4 : transformation des relations en tableaux.
    this.version(4)
      .stores({
        quests: "id, status, type, dueDate, createdAt",
        skills: "id, category, subcategory, name",
        events: "id, date, questId",
        shopItems: "id, category, owned",
        transactions: "id, date, itemId",
        characters: "id",
        settings: "id"
      })
      .upgrade(async transaction => {
        await transaction.table("skills")
          .toCollection()
          .modify((skill: Record<string, unknown>) => {
            const oldParentId = skill.parentId;

            if (!Array.isArray(skill.parentIds)) {
              skill.parentIds =
                typeof oldParentId === "string" && oldParentId
                  ? [oldParentId]
                  : [];
            }

            skill.parentIds = [
              ...new Set(
                (skill.parentIds as unknown[]).filter(
                  (id): id is string =>
                    typeof id === "string" && id.length > 0
                )
              )
            ];

            delete skill.parentId;
          });
      });

    // Version 5 : tâches récurrentes et historique.
    this.version(5)
      .stores({
        quests: "id, status, type, dueDate, createdAt",
        skills: "id, category, subcategory, name",
        events: "id, date, questId",
        shopItems: "id, category, owned",
        transactions: "id, date, itemId",
        characters: "id",
        settings: "id",
        recurringTasks: "id, frequency, active",
        taskCompletions: "id, taskId, periodKey, completedAt"
      })
      .upgrade(async transaction => {
        // Sécurise également les installations ayant
        // déjà appliqué une ancienne version 4.
        await transaction.table("skills")
          .toCollection()
          .modify((skill: Record<string, unknown>) => {
            if (!Array.isArray(skill.parentIds)) {
              skill.parentIds =
                typeof skill.parentId === "string"
                  ? [skill.parentId]
                  : [];
            }

            skill.parentIds = [
              ...new Set(
                (skill.parentIds as unknown[]).filter(
                  (id): id is string =>
                    typeof id === "string" && id.length > 0
                )
              )
            ];

            delete skill.parentId;
          });

        await transaction.table("shopItems")
          .toCollection()
          .modify((item: Record<string, unknown>) => {
            item.emoji = String(item.emoji ?? "🎁");
          });
      });

    // Version 6 : relations sociales et récompenses d'XP de lien.
    this.version(6)
      .stores({
        quests: "id, status, type, dueDate, createdAt, socialContactId",
        skills: "id, category, subcategory, name",
        events: "id, date, questId",
        shopItems: "id, category, owned",
        transactions: "id, date, itemId",
        characters: "id",
        contacts: "id, name, level",
        settings: "id",
        recurringTasks: "id, frequency, active",
        taskCompletions: "id, taskId, periodKey, completedAt"
      })
      .upgrade(async transaction => {
        await transaction.table("quests").toCollection().modify((quest: Record<string, unknown>) => {
          quest.socialXpReward = Number(quest.socialXpReward ?? 0);
        });
      });


    // Version 7 : index createdAt pour le tri chronologique des contacts.
    // Les données existantes sont conservées ; Dexie ajoute uniquement l'index.
    this.version(7).stores({
      quests: "id, status, type, dueDate, createdAt, socialContactId",
      skills: "id, category, subcategory, name",
      events: "id, date, questId",
      shopItems: "id, category, owned",
      transactions: "id, date, itemId",
      characters: "id",
      contacts: "id, name, level, createdAt",
      settings: "id",
      recurringTasks: "id, frequency, active",
      taskCompletions: "id, taskId, periodKey, completedAt"
    });

    // Version 8 : catégories des quêtes récurrentes et compteurs de sous-quêtes.
    this.version(8)
      .stores({
        quests: "id, status, type, dueDate, createdAt, socialContactId",
        skills: "id, category, subcategory, name",
        events: "id, date, questId",
        shopItems: "id, category, owned",
        transactions: "id, date, itemId",
        characters: "id",
        contacts: "id, name, level, createdAt",
        settings: "id",
        recurringTasks: "id, frequency, active, domain",
        taskCompletions: "id, taskId, periodKey, completedAt"
      })
      .upgrade(async transaction => {
        const migrateSteps = (steps: unknown) => Array.isArray(steps)
          ? steps.map((raw, index) => {
              const step = raw as Record<string, unknown>;
              const target = Math.max(1, Number(step.target ?? 1));
              const count = step.count !== undefined
                ? Number(step.count)
                : (step.done ? target : 0);
              return { id: String(step.id ?? `legacy-step-${index}`), title: String(step.title ?? "Sous-quête"), target, count: Math.min(target, Math.max(0, count)) };
            })
          : [];
        await transaction.table("quests").toCollection().modify((quest: Record<string, unknown>) => {
          quest.steps = migrateSteps(quest.steps);
        });
        await transaction.table("recurringTasks").toCollection().modify((task: Record<string, unknown>) => {
          task.steps = migrateSteps(task.steps);
          task.domain = String(task.domain ?? "Personal Growth");
        });
        await transaction.table("taskCompletions").toCollection().modify((completion: Record<string, unknown>) => {
          if (completion.stepId && completion.count === undefined) completion.count = 1;
        });
      });

  }
}

export const db = new GameDatabase();

export async function initializeDatabase(): Promise<void> {
  const character = await db.characters.get("player");

  if (!character) {
    await db.characters.put(DEFAULT_CHARACTER);
  }

  const settings = await db.settings.get("app");

  if (!settings) {
    await db.settings.put(DEFAULT_SETTINGS);
  }

  const itemCount = await db.shopItems.count();

  if (itemCount === 0) {
    await db.shopItems.bulkAdd(DEFAULT_SHOP_ITEMS);
  }
}
