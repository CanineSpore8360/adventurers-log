<<<<<<< HEAD
import { useLiveQuery } from "dexie-react-hooks";

import { db } from "../data/database";

import {
  Card,
  ProgressBar
} from "../components/UI";

export default function Statistics() {
  const quests = useLiveQuery(
    () => db.quests.toArray(),
    []
  );

  const skills = useLiveQuery(
    () => db.skills.toArray(),
    []
  );

  const transactions = useLiveQuery(
    () => db.transactions.toArray(),
    []
  );

  const done =
    quests?.filter(q => q.status === "completed").length ?? 0;

  const total = quests?.length ?? 0;

  const spent =
    transactions?.reduce(
      (sum, transaction) => sum + transaction.amount,
      0
    ) ?? 0;

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">MESURE TON CHEMIN</p>
          <h2>Statistiques</h2>
        </div>
      </div>

      <div className="stats-grid">
        <Card title="Quêtes terminées">
          <div className="metric">
            {done}/{total}
          </div>

          <ProgressBar
            value={done}
            max={total || 1}
          />
        </Card>

        <Card title="Compétences">
          <div className="metric">
            {skills?.length ?? 0}
          </div>

          <p>Compétences suivies</p>
        </Card>

        <Card title="Dépenses">
          <div className="metric">
            {spent} 🪙
          </div>

          <p>Monnaie dépensée en boutique</p>
        </Card>
      </div>
    </>
  );
=======
import { useLiveQuery } from "dexie-react-hooks";

import { db } from "../data/database";

import {
  Card,
  ProgressBar
} from "../components/UI";

export default function Statistics() {
  const quests = useLiveQuery(
    () => db.quests.toArray(),
    []
  );

  const skills = useLiveQuery(
    () => db.skills.toArray(),
    []
  );

  const transactions = useLiveQuery(
    () => db.transactions.toArray(),
    []
  );

  const done =
    quests?.filter(q => q.status === "completed").length ?? 0;

  const total = quests?.length ?? 0;

  const spent =
    transactions?.reduce(
      (sum, transaction) => sum + transaction.amount,
      0
    ) ?? 0;

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">MESURE TON CHEMIN</p>
          <h2>Statistiques</h2>
        </div>
      </div>

      <div className="stats-grid">
        <Card title="Quêtes terminées">
          <div className="metric">
            {done}/{total}
          </div>

          <ProgressBar
            value={done}
            max={total || 1}
          />
        </Card>

        <Card title="Compétences">
          <div className="metric">
            {skills?.length ?? 0}
          </div>

          <p>Compétences suivies</p>
        </Card>

        <Card title="Dépenses">
          <div className="metric">
            {spent} 🪙
          </div>

          <p>Monnaie dépensée en boutique</p>
        </Card>
      </div>
    </>
  );
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
}