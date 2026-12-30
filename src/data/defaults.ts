<<<<<<< HEAD
import type {
  AppSettings,
  Character,
  ShopItem
} from "./models";

export const DEFAULT_DOMAINS = [
  "Social",
  "Work",
  "Personal Growth"
];

export const DEFAULT_SETTINGS: AppSettings = {
  id: "app",
  moodTracking: true,
  showDailyQuote: true,
  showCalendar: true,
  domains: DEFAULT_DOMAINS
};

export const DEFAULT_CHARACTER: Character = {
  id: "player",
  name: "Aventurier",
  avatar: "🧙",
  level: 1,
  experience: 0,
  currency: 0
};

export const DEFAULT_SHOP_ITEMS: ShopItem[] = [
  {
    id: "reward-reading",
    name: "Une soirée lecture",
    description: "Un moment calme consacré à un livre.",
    price: 30,
    category: "Privilèges",
    owned: false
  },
  {
    id: "reward-game",
    name: "Session jeu",
    description: "Un temps de loisir choisi à l'avance.",
    price: 50,
    category: "Privilèges",
    owned: false
  }
=======
import type {
  AppSettings,
  Character,
  ShopItem
} from "./models";

export const DEFAULT_DOMAINS = [
  "Social",
  "Work",
  "Personal Growth"
];

export const DEFAULT_SETTINGS: AppSettings = {
  id: "app",
  moodTracking: true,
  showDailyQuote: true,
  showCalendar: true,
  domains: DEFAULT_DOMAINS
};

export const DEFAULT_CHARACTER: Character = {
  id: "player",
  name: "Aventurier",
  avatar: "🧙",
  level: 1,
  experience: 0,
  currency: 0
};

export const DEFAULT_SHOP_ITEMS: ShopItem[] = [
  {
    id: "reward-reading",
    name: "Une soirée lecture",
    description: "Un moment calme consacré à un livre.",
    price: 30,
    category: "Privilèges",
    owned: false
  },
  {
    id: "reward-game",
    name: "Session jeu",
    description: "Un temps de loisir choisi à l'avance.",
    price: 50,
    category: "Privilèges",
    owned: false
  }
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
];