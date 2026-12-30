<<<<<<< HEAD
import { db } from "../data/database";

export async function updateCharacterName(
  name: string
): Promise<void> {
  const character = await db.characters.get("player");

  if (!character) {
    throw new Error("Personnage introuvable.");
  }

  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error("Le nom du personnage ne peut pas être vide.");
  }

  await db.characters.put({
    ...character,
    name: trimmedName
  });
}

export async function updateCharacterAvatar(
  avatar: string
): Promise<void> {
  const character = await db.characters.get("player");

  if (!character) {
    throw new Error("Personnage introuvable.");
  }

  await db.characters.put({
    ...character,
    avatar
  });
}

export async function getCharacter() {
  return db.characters.get("player");
=======
import { db } from "../data/database";

export async function updateCharacterName(
  name: string
): Promise<void> {
  const character = await db.characters.get("player");

  if (!character) {
    throw new Error("Personnage introuvable.");
  }

  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error("Le nom du personnage ne peut pas être vide.");
  }

  await db.characters.put({
    ...character,
    name: trimmedName
  });
}

export async function updateCharacterAvatar(
  avatar: string
): Promise<void> {
  const character = await db.characters.get("player");

  if (!character) {
    throw new Error("Personnage introuvable.");
  }

  await db.characters.put({
    ...character,
    avatar
  });
}

export async function getCharacter() {
  return db.characters.get("player");
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
}