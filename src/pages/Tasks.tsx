import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../data/database";
import { createId } from "../utils/id";
import {
  createRecurringTask, updateRecurringTask, deleteRecurringTask,
  completeRecurringTask, getTaskPeriodKey, isTaskVisibleToday,
  changeRecurringTaskStepCount, getRecurringStepCount
} from "../features/tasks";
import type { RecurringTask, TaskFrequency, QuestDomain } from "../data/models";
import { Button, Card, Badge } from "../components/UI";

const DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const DOMAINS: QuestDomain[] = ["Social", "Work", "Personal Growth"];
const EMPTY_FORM = {
  title: "", description: "", frequency: "daily" as TaskFrequency,
  weekday: new Date().getDay(), domain: "Personal Growth" as QuestDomain,
  xpReward: 10, currencyReward: 2, skillRewardId: "", stepsText: ""
};

function parseSteps(text: string, previous: RecurringTask["steps"] = []) {
  return text.split("\n").map(line => line.trim()).filter(Boolean).map(line => {
    const match = line.match(/^(.*?)\s*\((\d+)\/(\d+)\)\s*$/);
    const title = (match?.[1] ?? line).trim();
    const old = previous.find(step => step.title === title);
    return {
      id: old?.id ?? createId(), title,
      count: old?.count ?? 0,
      target: Math.max(1, Number(match?.[3] ?? old?.target ?? 1))
    };
  });
}

export default function Tasks() {
  const tasks = useLiveQuery(() => db.recurringTasks.toArray(), []) ?? [];
  const skills = useLiveQuery(() => db.skills.toArray(), []) ?? [];
  const completions = useLiveQuery(() => db.taskCompletions.toArray(), []) ?? [];
  const [section, setSection] = useState<"daily" | "weekly">("daily");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  function change(key: keyof typeof EMPTY_FORM, value: string | number) {
    setForm(current => ({ ...current, [key]: value }));
  }
  function reset() {
    setForm(EMPTY_FORM); setEditingId(null); setShowForm(false); setError("");
  }
  function edit(task: RecurringTask) {
    setForm({ title: task.title, description: task.description, frequency: task.frequency,
      weekday: task.weekday ?? new Date().getDay(), domain: task.domain ?? "Personal Growth",
      xpReward: task.xpReward, currencyReward: task.currencyReward,
      skillRewardId: task.skillRewardId ?? "",
      stepsText: (task.steps ?? []).map(step => `${step.title} (${step.count ?? 0}/${step.target ?? 1})`).join("\n") });
    setEditingId(task.id); setShowForm(true); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const previous = editingId ? tasks.find(task => task.id === editingId)?.steps ?? [] : [];
      const data = { title: form.title, description: form.description, frequency: form.frequency,
        weekday: form.frequency === "weekday" ? form.weekday : undefined, domain: form.domain,
        xpReward: Math.max(0, form.xpReward), currencyReward: Math.max(0, form.currencyReward),
        skillRewardId: form.skillRewardId || undefined, steps: parseSteps(form.stepsText, previous) };
      if (editingId) await updateRecurringTask(editingId, data);
      else await createRecurringTask(data);
      reset();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Impossible d'enregistrer la quête."); }
  }
  const visibleTasks = tasks.filter(task => task.active && (section === "weekly"
    ? task.frequency === "weekly"
    : task.frequency === "daily" || (task.frequency === "weekday" && isTaskVisibleToday(task))));
  const isCompleted = (task: RecurringTask) => completions.some(item => item.id === `${task.id}__${getTaskPeriodKey(task)}`);
  async function complete(task: RecurringTask) {
    const success = await completeRecurringTask(task.id);
    setError(success ? "" : "Cette quête a déjà été validée pour cette période.");
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">TES HABITUDES</p><h2>Daily & Weekly Quests</h2></div><Badge>{visibleTasks.length} quête(s)</Badge></div>
    <Card title="Organisation">
      <div className="category-tabs">
        <button type="button" className={section === "daily" ? "category-tab active" : "category-tab"} onClick={() => setSection("daily")}>Daily Quests</button>
        <button type="button" className={section === "weekly" ? "category-tab active" : "category-tab"} onClick={() => setSection("weekly")}>Weekly Quests</button>
      </div>
      <p className="muted-text">Chaque quête possède un grand objectif, une catégorie et des sous-quêtes à compteur. Les compteurs repartent à zéro à chaque nouvelle période.</p>
      <Button onClick={() => { reset(); setShowForm(true); }}>+ Nouvelle quête</Button>
    </Card>

    {showForm && <Card title={editingId ? "Modifier la quête" : "Créer une quête"}>
      <form className="form-grid" onSubmit={submit}>
        <label className="field">Nom de la quête<input required value={form.title} onChange={e => change("title", e.target.value)} placeholder="Ex. Prendre soin de moi" /></label>
        <label className="field">Description<input value={form.description} onChange={e => change("description", e.target.value)} placeholder="Détails de l'objectif" /></label>
        <label className="field">Catégorie<select value={form.domain} onChange={e => change("domain", e.target.value)}>{DOMAINS.map(domain => <option key={domain}>{domain}</option>)}</select></label>
        <label className="field">Fréquence<select value={form.frequency} onChange={e => change("frequency", e.target.value)}><option value="daily">Tous les jours</option><option value="weekly">Une fois par semaine</option><option value="weekday">Chaque semaine le même jour</option></select></label>
        {form.frequency === "weekday" && <label className="field">Jour de la semaine<select value={form.weekday} onChange={e => change("weekday", Number(e.target.value))}>{DAYS.map((day, i) => <option key={day} value={i}>{day}</option>)}</select></label>}
        <label className="field">Sous-quêtes (une par ligne)<textarea rows={5} value={form.stepsText} onChange={e => change("stepsText", e.target.value)} placeholder={"Lire (0/1)\nFaire du sport (0/5)\nRéviser (0/3)"} /><small>Format : nom (compteur actuel / objectif). Exemple : Lire (0/1) ou Pompes (0/20). Le compteur démarre à zéro.</small></label>
        <label className="field">XP gagnée<input type="number" min="0" value={form.xpReward} onChange={e => change("xpReward", Number(e.target.value))} /></label>
        <label className="field">Pièces gagnées<input type="number" min="0" value={form.currencyReward} onChange={e => change("currencyReward", Number(e.target.value))} /></label>
        <label className="field">Compétence améliorée<select value={form.skillRewardId} onChange={e => change("skillRewardId", e.target.value)}><option value="">Aucune</option>{skills.map(skill => <option key={skill.id} value={skill.id}>{skill.name}</option>)}</select></label>
        <div className="button-row"><Button type="submit">{editingId ? "Enregistrer" : "Créer la quête"}</Button><Button type="button" variant="secondary" onClick={reset}>Annuler</Button></div>
        {error && <p className="error-text" role="alert">{error}</p>}
      </form>
    </Card>}

    <Card title={section === "daily" ? "Daily Quests" : "Weekly Quests"}>
      {!visibleTasks.length ? <p>Aucune quête pour cette période. Tu peux en créer une ci-dessus.</p> : <div className="quest-list">
        {visibleTasks.map(task => {
          const completed = isCompleted(task);
          const skill = skills.find(item => item.id === task.skillRewardId);
          const total = task.steps?.length ?? 0;
          const done = (task.steps ?? []).filter(step => getRecurringStepCount(task, step.id, completions) >= (step.target ?? 1)).length;
          return <article className="quest-item" key={task.id}>
            <div className="quest-main"><h3>{task.title}</h3><p>{task.description}</p>
              <div className="tag-row"><Badge>{task.domain ?? "Personal Growth"}</Badge><Badge>{task.frequency === "daily" ? "Quotidienne" : task.frequency === "weekly" ? "Hebdomadaire" : `Chaque ${DAYS[task.weekday ?? 0]}`}</Badge><Badge>+{task.xpReward} XP</Badge><Badge>+{task.currencyReward} 🪙</Badge>{skill && <Badge>{skill.name}</Badge>}{completed && <Badge>Terminée</Badge>}</div>
              {!!total && <div className="quest-steps"><div className="quest-steps-heading">Sous-quêtes · {done}/{total} objectifs</div>{task.steps.map(step => {
                const count = getRecurringStepCount(task, step.id, completions);
                return <div className="quest-counter" key={step.id}><span>{step.title}</span><div className="counter-controls"><button type="button" aria-label={`Diminuer ${step.title}`} disabled={completed || count <= 0} onClick={() => void changeRecurringTaskStepCount(task.id, step.id, -1)}>−</button><strong>{count}/{step.target ?? 1}</strong><button type="button" aria-label={`Augmenter ${step.title}`} disabled={completed || count >= (step.target ?? 1)} onClick={() => void changeRecurringTaskStepCount(task.id, step.id, 1)}>+</button></div></div>;
              })}</div>}
            </div>
            <div className="quest-actions">{!completed && !total && <Button onClick={() => void complete(task)}>Terminer</Button>}{completed && <Button variant="secondary" disabled>Déjà terminée</Button>}<Button variant="secondary" onClick={() => edit(task)}>Modifier</Button><Button variant="danger" onClick={() => { if (window.confirm("Supprimer cette quête ?")) void deleteRecurringTask(task.id); }}>Supprimer</Button></div>
          </article>;
        })}
      </div>}
      {error && <p className="error-text">{error}</p>}
    </Card>
  </>;
}
