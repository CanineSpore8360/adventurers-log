<<<<<<< HEAD

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";

import { db } from "../data/database";

import {
  createShopItem,
  updateShopItem,
  deleteShopItem,
  purchaseItem
} from "../features/shop";

import {
  Button,
  Card,
  Badge
} from "../components/UI";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: 30,
  category: "Privilèges",
  emoji: "🎁"
};

export default function Shop() {
  const items = useLiveQuery(
    () => db.shopItems.toArray(),
    []
  );

  const character = useLiveQuery(
    () => db.characters.get("player"),
    []
  );

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  function change(
    key: keyof typeof EMPTY_FORM,
    value: string | number
  ) {
    setForm(current => ({
      ...current,
      [key]: value
    }));
  }

  function reset() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function edit(item: NonNullable<typeof items>[number]) {
    setForm({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      emoji: item.emoji ?? "🎁"
    });

    setEditingId(item.id);
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      if (editingId) {
        await updateShopItem(editingId, form);
      } else {
        await createShopItem(form);
      }

      reset();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Impossible d'enregistrer l'article."
      );
    }
  }

  async function buy(id: string) {
    const success = await purchaseItem(id);

    if (!success) {
      window.alert("Solde insuffisant ou article indisponible.");
    }
  }

  const categories = Array.from(
    new Set((items ?? []).map(item => item.category))
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DÉPENSE TES RÉCOMPENSES</p>
          <h2>Boutique</h2>
        </div>

        <Badge>
          🪙 {character?.currency ?? 0} pièces
        </Badge>
      </div>

      <Card title="Gestion du catalogue">
        <p className="muted-text">
          Crée tes propres récompenses, fixe leurs prix
          et organise-les dans des catégories.
        </p>

        <Button
          onClick={() => {
            reset();
            setShowForm(true);
          }}
        >
          + Ajouter un article
        </Button>
      </Card>

      {showForm && (
        <Card title={editingId ? "Modifier l'article" : "Nouvel article"}>
          <form className="form-grid" onSubmit={submit}>
            <label className="field">
              Nom
              <input
                required
                value={form.name}
                onChange={event =>
                  change("name", event.target.value)
                }
                placeholder="Ex. Une sortie cinéma"
              />
            </label>

            <label className="field">
              Description
              <input
                value={form.description}
                onChange={event =>
                  change("description", event.target.value)
                }
                placeholder="Description de la récompense"
              />
            </label>

            <label className="field">
              Prix en pièces
              <input
                type="number"
                min="0"
                required
                value={form.price}
                onChange={event =>
                  change("price", Number(event.target.value))
                }
              />
            </label>

            <label className="field">
              Catégorie
              <input
                value={form.category}
                onChange={event =>
                  change("category", event.target.value)
                }
                placeholder="Privilèges"
              />
            </label>

            <label className="field">
              Emoji
              <input
                value={form.emoji}
                onChange={event =>
                  change("emoji", event.target.value)
                }
                placeholder="🎁"
              />
            </label>

            <div className="button-row">
              <Button type="submit">
                Enregistrer
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={reset}
              >
                Annuler
              </Button>
            </div>

            {error && (
              <p className="error-text">{error}</p>
            )}
          </form>
        </Card>
      )}

      {categories.map(category => (
        <Card title={category} key={category}>
          <div className="shop-grid">
            {(items ?? [])
              .filter(item => item.category === category)
              .map(item => (
                <article className="shop-item" key={item.id}>
                  <div className="shop-emoji">
                    {item.emoji ?? "🎁"}
                  </div>

                  <h3>{item.name}</h3>

                  <p>{item.description}</p>

                  <strong>{item.price} 🪙</strong>

                  {item.owned ? (
                    <Badge>Acheté</Badge>
                  ) : (
                    <Button
                      onClick={() => void buy(item.id)}
                    >
                      Acheter
                    </Button>
                  )}

                  <div className="button-row">
                    <Button
                      variant="secondary"
                      onClick={() => edit(item)}
                    >
                      Modifier
                    </Button>

                    <Button
                      variant="danger"
                      onClick={() => {
                        if (
                          window.confirm(
                            "Supprimer cet article ?"
                          )
                        ) {
                          void deleteShopItem(item.id);
                        }
                      }}
                    >
                      Supprimer
                    </Button>
                  </div>
                </article>
              ))}
          </div>
        </Card>
      ))}

      {!items?.length && (
        <Card title="Catalogue vide">
          <p>Ajoute ton premier article pour commencer.</p>
        </Card>
      )}
    </>
  );
}
=======

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";

import { db } from "../data/database";

import {
  createShopItem,
  updateShopItem,
  deleteShopItem,
  purchaseItem
} from "../features/shop";

import {
  Button,
  Card,
  Badge
} from "../components/UI";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: 30,
  category: "Privilèges",
  emoji: "🎁"
};

export default function Shop() {
  const items = useLiveQuery(
    () => db.shopItems.toArray(),
    []
  );

  const character = useLiveQuery(
    () => db.characters.get("player"),
    []
  );

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  function change(
    key: keyof typeof EMPTY_FORM,
    value: string | number
  ) {
    setForm(current => ({
      ...current,
      [key]: value
    }));
  }

  function reset() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function edit(item: NonNullable<typeof items>[number]) {
    setForm({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      emoji: item.emoji ?? "🎁"
    });

    setEditingId(item.id);
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      if (editingId) {
        await updateShopItem(editingId, form);
      } else {
        await createShopItem(form);
      }

      reset();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Impossible d'enregistrer l'article."
      );
    }
  }

  async function buy(id: string) {
    const success = await purchaseItem(id);

    if (!success) {
      window.alert("Solde insuffisant ou article indisponible.");
    }
  }

  const categories = Array.from(
    new Set((items ?? []).map(item => item.category))
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DÉPENSE TES RÉCOMPENSES</p>
          <h2>Boutique</h2>
        </div>

        <Badge>
          🪙 {character?.currency ?? 0} pièces
        </Badge>
      </div>

      <Card title="Gestion du catalogue">
        <p className="muted-text">
          Crée tes propres récompenses, fixe leurs prix
          et organise-les dans des catégories.
        </p>

        <Button
          onClick={() => {
            reset();
            setShowForm(true);
          }}
        >
          + Ajouter un article
        </Button>
      </Card>

      {showForm && (
        <Card title={editingId ? "Modifier l'article" : "Nouvel article"}>
          <form className="form-grid" onSubmit={submit}>
            <label className="field">
              Nom
              <input
                required
                value={form.name}
                onChange={event =>
                  change("name", event.target.value)
                }
                placeholder="Ex. Une sortie cinéma"
              />
            </label>

            <label className="field">
              Description
              <input
                value={form.description}
                onChange={event =>
                  change("description", event.target.value)
                }
                placeholder="Description de la récompense"
              />
            </label>

            <label className="field">
              Prix en pièces
              <input
                type="number"
                min="0"
                required
                value={form.price}
                onChange={event =>
                  change("price", Number(event.target.value))
                }
              />
            </label>

            <label className="field">
              Catégorie
              <input
                value={form.category}
                onChange={event =>
                  change("category", event.target.value)
                }
                placeholder="Privilèges"
              />
            </label>

            <label className="field">
              Emoji
              <input
                value={form.emoji}
                onChange={event =>
                  change("emoji", event.target.value)
                }
                placeholder="🎁"
              />
            </label>

            <div className="button-row">
              <Button type="submit">
                Enregistrer
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={reset}
              >
                Annuler
              </Button>
            </div>

            {error && (
              <p className="error-text">{error}</p>
            )}
          </form>
        </Card>
      )}

      {categories.map(category => (
        <Card title={category} key={category}>
          <div className="shop-grid">
            {(items ?? [])
              .filter(item => item.category === category)
              .map(item => (
                <article className="shop-item" key={item.id}>
                  <div className="shop-emoji">
                    {item.emoji ?? "🎁"}
                  </div>

                  <h3>{item.name}</h3>

                  <p>{item.description}</p>

                  <strong>{item.price} 🪙</strong>

                  {item.owned ? (
                    <Badge>Acheté</Badge>
                  ) : (
                    <Button
                      onClick={() => void buy(item.id)}
                    >
                      Acheter
                    </Button>
                  )}

                  <div className="button-row">
                    <Button
                      variant="secondary"
                      onClick={() => edit(item)}
                    >
                      Modifier
                    </Button>

                    <Button
                      variant="danger"
                      onClick={() => {
                        if (
                          window.confirm(
                            "Supprimer cet article ?"
                          )
                        ) {
                          void deleteShopItem(item.id);
                        }
                      }}
                    >
                      Supprimer
                    </Button>
                  </div>
                </article>
              ))}
          </div>
        </Card>
      ))}

      {!items?.length && (
        <Card title="Catalogue vide">
          <p>Ajoute ton premier article pour commencer.</p>
        </Card>
      )}
    </>
  );
}
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
