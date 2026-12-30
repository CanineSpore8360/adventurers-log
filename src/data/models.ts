
export type ID = string;

export type QuestStatus =
  | "todo"
  | "in_progress"
  | "completed"
  | "late"
  | "failed"
  | "abandoned";

export type QuestType = "main" | "side";

export type SkillCategory =
  | "Social"
  | "Work"
  | "Personal Growth";

export type QuestDomain = SkillCategory;

export type TaskFrequency =
  | "daily"
  | "weekly"
  | "weekday";

export interface QuestStep {
  id: ID;
  title: string;
  count: number;
  target: number;
}

export interface Quest {
  id: ID;
  title: string;
  description: string;

  status: QuestStatus;
  type: QuestType;

  difficulty: number;
  priority: number;

  xpReward: number;
  currencyReward: number;

  // Compétence qui reçoit l'XP de cette quête.
  skillRewardId?: ID;
  socialContactId?: ID;
  socialXpReward: number;

  domainIds: QuestDomain[];
  steps: QuestStep[];

  dueDate?: string;

  createdAt: string;
  updatedAt: string;
  rewardedAt?: string;
}

export interface Skill {
  id: ID;
  name: string;
  category: SkillCategory;
  subcategory: string;

  level: number;
  experience: number;

  description: string;

  positionX: number;
  positionY: number;

  // Plusieurs compétences parentes possibles.
  parentIds: ID[];

  createdAt: string;
}

export interface RecurringTask {
  id: ID;
  title: string;
  description: string;
  steps: QuestStep[];
  domain: QuestDomain;

  frequency: TaskFrequency;

  // 0 = dimanche, 1 = lundi, ..., 6 = samedi.
  weekday?: number;

  xpReward: number;
  currencyReward: number;
  skillRewardId?: ID;

  active: boolean;
  createdAt: string;
}

export interface TaskCompletion {
  id: ID;
  taskId: ID;
  periodKey: string;
  completedAt: string;
  stepId?: ID;
  count?: number;
}

export interface CalendarEvent {
  id: ID;
  title: string;
  date: string;
  time?: string;
  questId?: ID;
  notes?: string;
}

export interface ShopItem {
  id: ID;
  name: string;
  description: string;
  price: number;
  category: string;
  emoji?: string;
  owned: boolean;
}

export interface Transaction {
  id: ID;
  itemId: ID;
  itemName: string;
  amount: number;
  date: string;
}

export interface SocialContact {
  id: ID;
  name: string;
  avatar: string;
  relationship: string;
  notes: string;
  level: number;
  experience: number;
  createdAt: string;
}

export interface Character {
  id: "player";
  name: string;
  avatar: string;
  level: number;
  experience: number;
  currency: number;
}

export interface AppSettings {
  id: "app";
  moodTracking: boolean;
  showDailyQuote: boolean;
  showCalendar: boolean;
  domains: string[];
}

export interface AppBackup {
  version: number;
  exportedAt: string;
  quests: Quest[];
  skills: Skill[];
  recurringTasks: RecurringTask[];
  taskCompletions: TaskCompletion[];
  events: CalendarEvent[];
  shopItems: ShopItem[];
  transactions: Transaction[];
  characters: Character[];
  contacts: SocialContact[];
  settings: AppSettings[];
}
