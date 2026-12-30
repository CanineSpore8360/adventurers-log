<<<<<<< HEAD
import { useLiveQuery } from "dexie-react-hooks";
import { Link } from "react-router-dom";

import { db } from "../data/database";
import { Card, Badge, ProgressBar } from "../components/UI";

export default function Dashboard() {
  const quests = useLiveQuery(
    () => db.quests.toArray(),
    []
  );

  const character = useLiveQuery(
    () => db.characters.get("player"),
    []
  );

  const completed =
    quests?.filter(q => q.status === "completed").length ?? 0;

  const total = quests?.length ?? 0;

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">BIENVENUE, AVENTURIER</p>
          <h2>Ton tableau de bord</h2>
        </div>

        <Badge>Chapitre I · Le commencement</Badge>
      </div>

      <div className="hero-panel">
        <div>
          <p className="eyebrow">TA PROCHAINE AVENTURE</p>
          <h2>Chaque quête compte.</h2>

          <p>
            Avance à ton rythme, étape après étape.
          </p>

          <Link className="text-link" to="/quests">
            Consulter les quêtes →
          </Link>
        </div>

        <div className="hero-icon">🛡️</div>
      </div>

      <div className="stats-grid">
        <Card title="Personnage">
          <div className="metric">
            {character?.avatar ?? "🧙"}{" "}
            {character?.name ?? "Aventurier"}
          </div>

          <p>Niveau {character?.level ?? 1}</p>
        </Card>

        <Card title="Expérience">
          <div className="metric">
            {character?.experience ?? 0} XP
          </div>

          <ProgressBar
            value={character?.experience ?? 0}
          />

          <p>100 XP pour le prochain niveau</p>
        </Card>

        <Card title="Bourse">
          <div className="metric">
            🪙 {character?.currency ?? 0}
          </div>

          <p>Pièces disponibles</p>
        </Card>

        <Card title="Quêtes achevées">
          <div className="metric">
            {completed}/{total}
          </div>

          <ProgressBar
            value={completed}
            max={total || 1}
          />
        </Card>
      </div>

      <Card title="Journal des quêtes">
        {!quests?.length ? (
          <p>
            Ton journal est vide.{" "}
            <Link className="text-link" to="/quests">
              Créer ta première quête
            </Link>
          </p>
        ) : (
          <ul className="simple-list">
            {quests.slice(0, 5).map(quest => (
              <li key={quest.id}>
                <span>{quest.title}</span>
                <Badge>{quest.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
=======
import { useLiveQuery } from "dexie-react-hooks";
import { Link } from "react-router-dom";

import { db } from "../data/database";
import { Card, Badge, ProgressBar } from "../components/UI";

export default function Dashboard() {
  const quests = useLiveQuery(
    () => db.quests.toArray(),
    []
  );

  const character = useLiveQuery(
    () => db.characters.get("player"),
    []
  );

  const completed =
    quests?.filter(q => q.status === "completed").length ?? 0;

  const total = quests?.length ?? 0;

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">BIENVENUE, AVENTURIER</p>
          <h2>Ton tableau de bord</h2>
        </div>

        <Badge>Chapitre I · Le commencement</Badge>
      </div>

      <div className="hero-panel">
        <div>
          <p className="eyebrow">TA PROCHAINE AVENTURE</p>
          <h2>Chaque quête compte.</h2>

          <p>
            Avance à ton rythme, étape après étape.
          </p>

          <Link className="text-link" to="/quests">
            Consulter les quêtes →
          </Link>
        </div>

        <div className="hero-icon">🛡️</div>
      </div>

      <div className="stats-grid">
        <Card title="Personnage">
          <div className="metric">
            {character?.avatar ?? "🧙"}{" "}
            {character?.name ?? "Aventurier"}
          </div>

          <p>Niveau {character?.level ?? 1}</p>
        </Card>

        <Card title="Expérience">
          <div className="metric">
            {character?.experience ?? 0} XP
          </div>

          <ProgressBar
            value={character?.experience ?? 0}
          />

          <p>100 XP pour le prochain niveau</p>
        </Card>

        <Card title="Bourse">
          <div className="metric">
            🪙 {character?.currency ?? 0}
          </div>

          <p>Pièces disponibles</p>
        </Card>

        <Card title="Quêtes achevées">
          <div className="metric">
            {completed}/{total}
          </div>

          <ProgressBar
            value={completed}
            max={total || 1}
          />
        </Card>
      </div>

      <Card title="Journal des quêtes">
        {!quests?.length ? (
          <p>
            Ton journal est vide.{" "}
            <Link className="text-link" to="/quests">
              Créer ta première quête
            </Link>
          </p>
        ) : (
          <ul className="simple-list">
            {quests.slice(0, 5).map(quest => (
              <li key={quest.id}>
                <span>{quest.title}</span>
                <Badge>{quest.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
}