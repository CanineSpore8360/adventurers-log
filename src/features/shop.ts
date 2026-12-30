<<<<<<< HEAD

import { db } from "../data/database";
import { createId } from "../utils/id";

import type { ShopItem } from "../data/models";

export type ShopItemInput = Pick<
  ShopItem,
  "name" | "description" | "price" | "category"
> & {
  emoji?: string;
};

export async function createShopItem(
  input: ShopItemInput
): Promise<ShopItem> {
  if (
    !input.name.trim() ||
    !Number.isFinite(input.price) ||
    input.price < 0
  ) {
    throw new Error("Article ou prix invalide.");
  }

  const item: ShopItem = {
    id: createId(),
    name: input.name.trim(),
    description: input.description.trim(),
    price: input.price,
    category: input.category.trim() || "Autres",
    emoji: input.emoji?.trim() || "🎁",
    owned: false
  };

  await db.shopItems.add(item);

  return item;
}

export async function updateShopItem(
  id: string,
  changes: Partial<ShopItemInput>
): Promise<void> {
  const item = await db.shopItems.get(id);

  if (!item) return;

  if (
    changes.price !== undefined &&
    (!Number.isFinite(changes.price) || changes.price < 0)
  ) {
    throw new Error("Le prix est invalide.");
  }

  if (changes.name !== undefined && !changes.name.trim()) {
    throw new Error("Le nom est obligatoire.");
  }

  await db.shopItems.put({
    ...item,
    ...changes,
    id,
    name: changes.name?.trim() ?? item.name,
    category: changes.category?.trim() ?? item.category,
    emoji: changes.emoji?.trim() ?? item.emoji
  });
}

export async function deleteShopItem(
  id: string
): Promise<void> {
  await db.shopItems.delete(id);
}

export async function purchaseItem(
  id: string
): Promise<boolean> {
  return db.transaction(
    "rw",
    db.shopItems,
    db.characters,
    db.transactions,
    async () => {
      const item = await db.shopItems.get(id);

      if (!item || item.owned) return false;

      const character = await db.characters.get("player");

      if (!character || character.currency < item.price) {
        return false;
      }

      await db.characters.put({
        ...character,
        currency: character.currency - item.price
      });

      await db.shopItems.put({
        ...item,
        owned: true
      });

      await db.transactions.add({
        id: createId(),
        itemId: item.id,
        itemName: item.name,
        amount: item.price,
        date: new Date().toISOString()
      });

      return true;
    }
  );
}
=======

import { db } from "../data/database";
import { createId } from "../utils/id";

import type { ShopItem } from "../data/models";

export type ShopItemInput = Pick<
  ShopItem,
  "name" | "description" | "price" | "category"
> & {
  emoji?: string;
};

export async function createShopItem(
  input: ShopItemInput
): Promise<ShopItem> {
  if (
    !input.name.trim() ||
    !Number.isFinite(input.price) ||
    input.price < 0
  ) {
    throw new Error("Article ou prix invalide.");
  }

  const item: ShopItem = {
    id: createId(),
    name: input.name.trim(),
    description: input.description.trim(),
    price: input.price,
    category: input.category.trim() || "Autres",
    emoji: input.emoji?.trim() || "🎁",
    owned: false
  };

  await db.shopItems.add(item);

  return item;
}

export async function updateShopItem(
  id: string,
  changes: Partial<ShopItemInput>
): Promise<void> {
  const item = await db.shopItems.get(id);

  if (!item) return;

  if (
    changes.price !== undefined &&
    (!Number.isFinite(changes.price) || changes.price < 0)
  ) {
    throw new Error("Le prix est invalide.");
  }

  if (changes.name !== undefined && !changes.name.trim()) {
    throw new Error("Le nom est obligatoire.");
  }

  await db.shopItems.put({
    ...item,
    ...changes,
    id,
    name: changes.name?.trim() ?? item.name,
    category: changes.category?.trim() ?? item.category,
    emoji: changes.emoji?.trim() ?? item.emoji
  });
}

export async function deleteShopItem(
  id: string
): Promise<void> {
  await db.shopItems.delete(id);
}

export async function purchaseItem(
  id: string
): Promise<boolean> {
  return db.transaction(
    "rw",
    db.shopItems,
    db.characters,
    db.transactions,
    async () => {
      const item = await db.shopItems.get(id);

      if (!item || item.owned) return false;

      const character = await db.characters.get("player");

      if (!character || character.currency < item.price) {
        return false;
      }

      await db.characters.put({
        ...character,
        currency: character.currency - item.price
      });

      await db.shopItems.put({
        ...item,
        owned: true
      });

      await db.transactions.add({
        id: createId(),
        itemId: item.id,
        itemName: item.name,
        amount: item.price,
        date: new Date().toISOString()
      });

      return true;
    }
  );
}
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
