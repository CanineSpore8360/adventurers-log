
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";

import { db } from "../data/database";
import { createId } from "../utils/id";

import {
  createQuest,
  updateQuest,
  deleteQuest,
  setQuestStatus,
  changeQuestStepCount
} from "../features/quests";

import type {
  Quest,
  QuestDomain
} from "../data/models";

import {
  Button,
  Card,
  Badge
} from "../components/UI";

const DOMAINS: QuestDomain[] = [
  "Social",
  "Work",
  "Personal Growth"
];

const PRIORITIES = [
  { value: 1, label: "Basse" },
  { value: 2, label: "Normale" },
  { value: 3, label: "Haute" },
  { value: 4, label: "Urgente" }
];

const EMPTY_FORM = {
  title: "",
  description: "",
  domain: "Personal Growth" as QuestDomain,
  priority: 2,
  dueDate: "",
  xpReward: 20,
  currencyReward: 5,
  skillRewardId: "",
  socialContactId: "",
  socialXpReward: 0,
  stepsText: "",
  type: "side" as Quest["type"]
};

export default function Quests() {
  const quests = useLiveQuery(
    () => db.quests.orderBy("createdAt").reverse().toArray(),
    []
  );

  const skills = useLiveQuery(() => db.skills.toArray(), []);
  const contacts = useLiveQuery(() => db.contacts.toArray(), []);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState("Toutes");
  const [error, setError] = useState("");

  const visibleQuests = (quests ?? []).filter(quest =>
    filter === "Toutes" ||
    quest.domainIds.includes(filter as QuestDomain)
  );

  function changeForm(
    key: keyof typeof EMPTY_FORM,
    value: string | number
  ) {
    setForm(current => ({
      ...current,
      [key]: value
    }));
  }

  function startEditing(quest: Quest) {
    if (quest.rewardedAt) {
      setError(
        "Cette quête a déjà été récompensée. Ses récompenses ne peuvent plus être modifiées."
      );
      return;
    }

    setEditingId(quest.id);

    setForm({
      title: quest.title,
      description: quest.description,
      domain: quest.domainIds[0] ?? "Personal Growth",
      priority: quest.priority,
      dueDate: quest.dueDate ?? "",
      xpReward: quest.xpReward,
      currencyReward: quest.currencyReward,
      skillRewardId: quest.skillRewardId ?? "",
      socialContactId: quest.socialContactId ?? "",
      socialXpReward: quest.socialXpReward ?? 0,
      stepsText: (quest.steps ?? []).map(step => `${step.title} (${step.count ?? 0}/${step.target ?? 1})`).join("\n"),
      type: quest.type
    });

    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError("");
  }

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      const data = {
        title: form.title,
        description: form.description,
        domainIds: [form.domain],
        priority: form.priority,
        dueDate: form.dueDate || undefined,
        xpReward: Math.max(0, form.xpReward),
        currencyReward: Math.max(0, form.currencyReward),
        skillRewardId: form.skillRewardId || undefined,
        socialContactId: form.socialContactId || undefined,
        socialXpReward: form.socialContactId ? Math.max(0, form.socialXpReward) : 0,
        steps: form.stepsText.split("\n").map(line => line.trim()).filter(Boolean).map(line => { const match = line.match(/^(.*?)\s*\((\d+)\/(\d+)\)\s*$/); const title = (match?.[1] ?? line).trim(); const old = editingId ? (quests ?? []).find(q => q.id === editingId)?.steps.find(step => step.title === title) : undefined; return { id: old?.id ?? createId(), title, count: old?.count ?? 0, target: Math.max(1, Number(match?.[3] ?? old?.target ?? 1)) }; }),
        type: form.type
      };

      if (editingId) {
        await updateQuest(editingId, data);
      } else {
        await createQuest(data);
      }

      resetForm();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Impossible d'enregistrer la quête."
      );
    }
  }

  function priorityLabel(priority: number) {
    return PRIORITIES.find(
      item => item.value === priority
    )?.label ?? "Normale";
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">TES OBJECTIFS</p>
          <h2>Quêtes</h2>
        </div>

        <Badge>{quests?.length ?? 0} quête(s)</Badge>
      </div>

      <Card title={editingId ? "Modifier la quête" : "Nouvelle quête"}>
        <form className="form-grid" onSubmit={submit}>
          <label className="field">
            Titre
            <input
              value={form.title}
              onChange={event =>
                changeForm("title", event.target.value)
              }
              placeholder="Ex. Préparer un exposé"
              required
            />
          </label>

          <label className="field">
            Description
            <input
              value={form.description}
              onChange={event =>
                changeForm("description", event.target.value)
              }
              placeholder="Détails de la mission"
            />
          </label>

          <label className="field">
            Sous-quêtes (une par ligne, format Nom (0/5))
            <textarea rows={4} value={form.stepsText} onChange={event => changeForm("stepsText", event.target.value)} placeholder={"Intégrer (0/1)\nEn cours (0/3)\nPréparer les oraux (0/5)"} />
          </label>

          <label className="field">
            Domaine
            <select
              value={form.domain}
              onChange={event =>
                changeForm("domain", event.target.value)
              }
            >
              {DOMAINS.map(domain => (
                <option key={domain} value={domain}>
                  {domain}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            Priorité
            <select
              value={form.priority}
              onChange={event =>
                changeForm("priority", Number(event.target.value))
              }
            >
              {PRIORITIES.map(priority => (
                <option
                  key={priority.value}
                  value={priority.value}
                >
                  {priority.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            Échéance
            <input
              type="date"
              value={form.dueDate}
              onChange={event =>
                changeForm("dueDate", event.target.value)
              }
            />
          </label>

          <label className="field">
            Type de quête
            <select
              value={form.type}
              onChange={event =>
                changeForm("type", event.target.value)
              }
            >
              <option value="main">Principale</option>
              <option value="side">Secondaire</option>
            </select>
          </label>

          <label className="field">
            XP du personnage
            <input
              type="number"
              min="0"
              max="100000"
              value={form.xpReward}
              onChange={event =>
                changeForm("xpReward", Number(event.target.value))
              }
            />
          </label>

          <label className="field">
            Pièces gagnées
            <input
              type="number"
              min="0"
              max="100000"
              value={form.currencyReward}
              onChange={event =>
                changeForm("currencyReward", Number(event.target.value))
              }
            />
          </label>

          <label className="field">
            Personne concernée par la quête
            <select value={form.socialContactId} onChange={event => changeForm("socialContactId", event.target.value)}>
              <option value="">Aucune relation</option>
              {(contacts ?? []).map(contact => <option key={contact.id} value={contact.id}>{contact.name} · Affinité niv. {contact.level}</option>)}
            </select>
          </label>

          <label className="field">
            XP de lien social gagnée
            <input type="number" min="0" max="100000" disabled={!form.socialContactId} value={form.socialXpReward} onChange={event => changeForm("socialXpReward", Number(event.target.value))} />
          </label>

          <label className="field">
            Compétence améliorée
            <select
              value={form.skillRewardId}
              onChange={event =>
                changeForm("skillRewardId", event.target.value)
              }
            >
              <option value="">Aucune compétence</option>

              {(skills ?? []).map(skill => (
                <option key={skill.id} value={skill.id}>
                  {skill.name} · Niveau {skill.level}
                </option>
              ))}
            </select>
          </label>

          <div className="button-row">
            <Button type="submit">
              {editingId ? "Enregistrer" : "+ Créer la quête"}
            </Button>

            {editingId && (
              <Button
                type="button"
                variant="secondary"
                onClick={resetForm}
              >
                Annuler
              </Button>
            )}
          </div>

          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
        </form>
      </Card>

      <Card title="Journal des quêtes">
        <div className="category-tabs">
          {["Toutes", ...DOMAINS].map(domain => (
            <button
              type="button"
              key={domain}
              className={
                filter === domain
                  ? "category-tab active"
                  : "category-tab"
              }
              onClick={() => setFilter(domain)}
            >
              {domain}
            </button>
          ))}
        </div>

        {!visibleQuests.length ? (
          <p>Aucune quête dans cette catégorie.</p>
        ) : (
          <div className="quest-list">
            {visibleQuests.map(quest => {
              const skill = skills?.find(
                item => item.id === quest.skillRewardId
              );

              return (
                <article className="quest-item" key={quest.id}>
                  <div className="quest-main">
                    <h3>{quest.title}</h3>

                    <p>
                      {quest.description || "Aucune description."}
                    </p>

                    <div className="tag-row">
                      <Badge>
                        {quest.domainIds[0] ?? "Personal Growth"}
                      </Badge>

                      <Badge>{quest.status}</Badge>

                      <Badge>
                        Priorité : {priorityLabel(quest.priority)}
                      </Badge>

                      <Badge>+{quest.xpReward} XP personnage</Badge>

                      <Badge>+{quest.currencyReward} 🪙</Badge>

                      {skill && (
                        <Badge>
                          +{quest.xpReward} XP · {skill.name}
                        </Badge>
                      )}

                      {quest.socialContactId && <Badge>+{quest.socialXpReward ?? 0} XP lien · {contacts?.find(contact => contact.id === quest.socialContactId)?.name ?? "Relation"}</Badge>}
                      {quest.rewardedAt && (
                        <Badge>Récompense reçue</Badge>
                      )}
                    </div>

                    {!!quest.steps?.length && (
                      <div className="quest-steps">
                        <div className="quest-steps-heading">Sous-quêtes · {quest.steps.filter(step => (step.count ?? 0) >= (step.target ?? 1)).length}/{quest.steps.length} objectifs</div>
                        {quest.steps.map(step => (
                          <div className="quest-counter" key={step.id}>
                            <span>{step.title}</span>
                            <div className="counter-controls">
                              <button type="button" aria-label={`Diminuer ${step.title}`} disabled={(step.count ?? 0) <= 0} onClick={() => void changeQuestStepCount(quest.id, step.id, -1)}>−</button>
                              <strong>{step.count ?? 0}/{step.target ?? 1}</strong>
                              <button type="button" aria-label={`Augmenter ${step.title}`} disabled={(step.count ?? 0) >= (step.target ?? 1)} onClick={() => void changeQuestStepCount(quest.id, step.id, 1)}>+</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {quest.dueDate && (
                      <p className="quest-deadline">
                        Échéance : {quest.dueDate}
                      </p>
                    )}
                  </div>

                  <div className="quest-actions">
                    {quest.status !== "completed" && (
                      <Button
                        onClick={() =>
                          void setQuestStatus(
                            quest.id,
                            "completed"
                          )
                        }
                      >
                        Terminer
                      </Button>
                    )}

                    {quest.status === "todo" && (
                      <Button
                        variant="secondary"
                        onClick={() =>
                          void setQuestStatus(
                            quest.id,
                            "in_progress"
                          )
                        }
                      >
                        Commencer
                      </Button>
                    )}

                    <Button
                      variant="secondary"
                      onClick={() => startEditing(quest)}
                    >
                      Modifier
                    </Button>

                    <Button
                      variant="danger"
                      onClick={() => {
                        if (
                          window.confirm(
                            "Supprimer définitivement cette quête ?"
                          )
                        ) {
                          void deleteQuest(quest.id);
                        }
                      }}
                    >
                      Supprimer
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Card>
    </>
  );
}
