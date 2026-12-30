<<<<<<< HEAD
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";

import { db } from "../data/database";

import {
  createEvent,
  deleteEvent
} from "../features/calendar";

import {
  Button,
  Card,
  Field
} from "../components/UI";

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function monthLabel(date: Date): string {
  return date.toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric"
  });
}

export default function Calendar() {
  const events = useLiveQuery(
    () => db.events.orderBy("date").toArray(),
    []
  );

  const quests = useLiveQuery(
    () => db.quests.toArray(),
    []
  );

  const [displayMonth, setDisplayMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const [selectedDate, setSelectedDate] = useState(
    () => dateKey(new Date())
  );

  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState(
    () => dateKey(new Date())
  );

  const days = useMemo(() => {
    const firstDay = new Date(
      displayMonth.getFullYear(),
      displayMonth.getMonth(),
      1
    );

    const mondayOffset = (firstDay.getDay() + 6) % 7;

    const gridStart = new Date(
      firstDay.getFullYear(),
      firstDay.getMonth(),
      1 - mondayOffset
    );

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + index
      );

      return {
        date,
        key: dateKey(date),
        currentMonth:
          date.getMonth() === displayMonth.getMonth()
      };
    });
  }, [displayMonth]);

  const selectedEvents = (events ?? []).filter(
    event => event.date === selectedDate
  );

  const selectedQuests = (quests ?? []).filter(
    quest =>
      quest.dueDate === selectedDate &&
      quest.status !== "completed" &&
      quest.status !== "abandoned"
  );

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!title.trim()) return;

    await createEvent({
      title,
      date: eventDate
    });

    setTitle("");
    setSelectedDate(eventDate);
  }

  function changeMonth(amount: number) {
    setDisplayMonth(current =>
      new Date(
        current.getFullYear(),
        current.getMonth() + amount,
        1
      )
    );
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ORGANISE TON TEMPS</p>
          <h2>Calendrier</h2>
        </div>
      </div>

      <Card title="Mon calendrier">
        <div className="calendar-toolbar">
          <Button
            variant="secondary"
            onClick={() => changeMonth(-1)}
          >
            ←
          </Button>

          <h3>{monthLabel(displayMonth)}</h3>

          <Button
            variant="secondary"
            onClick={() => changeMonth(1)}
          >
            →
          </Button>

          <Button
            onClick={() => {
              const today = new Date();

              setDisplayMonth(
                new Date(
                  today.getFullYear(),
                  today.getMonth(),
                  1
                )
              );

              setSelectedDate(dateKey(today));
            }}
          >
            Aujourd'hui
          </Button>
        </div>

        <div className="calendar-grid">
          {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map(
            day => (
              <div className="calendar-weekday" key={day}>
                {day}
              </div>
            )
          )}

          {days.map(({ date, key, currentMonth }) => {
            const hasEvent = (events ?? []).some(
              event => event.date === key
            );

            const hasQuest = (quests ?? []).some(
              quest =>
                quest.dueDate === key &&
                quest.status !== "completed" &&
                quest.status !== "abandoned"
            );

            const today = key === dateKey(new Date());

            return (
              <button
                type="button"
                key={key}
                className={[
                  "calendar-day",
                  !currentMonth ? "outside-month" : "",
                  selectedDate === key ? "selected" : "",
                  today ? "today" : ""
                ].join(" ")}
                onClick={() => setSelectedDate(key)}
              >
                <span>{date.getDate()}</span>

                <div className="calendar-dots">
                  {hasEvent && (
                    <i className="event-dot" />
                  )}

                  {hasQuest && (
                    <i className="quest-dot" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span>
            <i className="event-dot" />
            Événement
          </span>

          <span>
            <i className="quest-dot" />
            Quête à échéance
          </span>
        </div>
      </Card>

      <Card title={`Programme du ${selectedDate}`}>
        {!selectedEvents.length && !selectedQuests.length ? (
          <p>Aucun événement ou quête prévu ce jour-là.</p>
        ) : (
          <div className="quest-list">
            {selectedQuests.map(quest => (
              <article className="calendar-entry" key={quest.id}>
                <span className="calendar-entry-icon">⚔️</span>

                <div>
                  <strong>{quest.title}</strong>
                  <p>Quête · {quest.xpReward} XP</p>
                </div>
              </article>
            ))}

            {selectedEvents.map(event => (
              <article className="calendar-entry" key={event.id}>
                <span className="calendar-entry-icon">📌</span>

                <div>
                  <strong>{event.title}</strong>
                  <p>Événement personnel</p>
                </div>

                <Button
                  variant="danger"
                  onClick={() => void deleteEvent(event.id)}
                >
                  Supprimer
                </Button>
              </article>
            ))}
          </div>
        )}
      </Card>

      <Card title="Ajouter un événement">
        <form className="form-grid" onSubmit={submit}>
          <Field
            label="Nom de l'événement"
            value={title}
            onChange={event => setTitle(event.target.value)}
            placeholder="Ex. Rendez-vous"
            required
          />

          <Field
            label="Date"
            type="date"
            value={eventDate}
            onChange={event => setEventDate(event.target.value)}
            required
          />

          <Button type="submit">
            + Ajouter
          </Button>
        </form>
      </Card>
    </>
  );
=======
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";

import { db } from "../data/database";

import {
  createEvent,
  deleteEvent
} from "../features/calendar";

import {
  Button,
  Card,
  Field
} from "../components/UI";

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function monthLabel(date: Date): string {
  return date.toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric"
  });
}

export default function Calendar() {
  const events = useLiveQuery(
    () => db.events.orderBy("date").toArray(),
    []
  );

  const quests = useLiveQuery(
    () => db.quests.toArray(),
    []
  );

  const [displayMonth, setDisplayMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const [selectedDate, setSelectedDate] = useState(
    () => dateKey(new Date())
  );

  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState(
    () => dateKey(new Date())
  );

  const days = useMemo(() => {
    const firstDay = new Date(
      displayMonth.getFullYear(),
      displayMonth.getMonth(),
      1
    );

    const mondayOffset = (firstDay.getDay() + 6) % 7;

    const gridStart = new Date(
      firstDay.getFullYear(),
      firstDay.getMonth(),
      1 - mondayOffset
    );

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + index
      );

      return {
        date,
        key: dateKey(date),
        currentMonth:
          date.getMonth() === displayMonth.getMonth()
      };
    });
  }, [displayMonth]);

  const selectedEvents = (events ?? []).filter(
    event => event.date === selectedDate
  );

  const selectedQuests = (quests ?? []).filter(
    quest =>
      quest.dueDate === selectedDate &&
      quest.status !== "completed" &&
      quest.status !== "abandoned"
  );

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!title.trim()) return;

    await createEvent({
      title,
      date: eventDate
    });

    setTitle("");
    setSelectedDate(eventDate);
  }

  function changeMonth(amount: number) {
    setDisplayMonth(current =>
      new Date(
        current.getFullYear(),
        current.getMonth() + amount,
        1
      )
    );
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ORGANISE TON TEMPS</p>
          <h2>Calendrier</h2>
        </div>
      </div>

      <Card title="Mon calendrier">
        <div className="calendar-toolbar">
          <Button
            variant="secondary"
            onClick={() => changeMonth(-1)}
          >
            ←
          </Button>

          <h3>{monthLabel(displayMonth)}</h3>

          <Button
            variant="secondary"
            onClick={() => changeMonth(1)}
          >
            →
          </Button>

          <Button
            onClick={() => {
              const today = new Date();

              setDisplayMonth(
                new Date(
                  today.getFullYear(),
                  today.getMonth(),
                  1
                )
              );

              setSelectedDate(dateKey(today));
            }}
          >
            Aujourd'hui
          </Button>
        </div>

        <div className="calendar-grid">
          {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map(
            day => (
              <div className="calendar-weekday" key={day}>
                {day}
              </div>
            )
          )}

          {days.map(({ date, key, currentMonth }) => {
            const hasEvent = (events ?? []).some(
              event => event.date === key
            );

            const hasQuest = (quests ?? []).some(
              quest =>
                quest.dueDate === key &&
                quest.status !== "completed" &&
                quest.status !== "abandoned"
            );

            const today = key === dateKey(new Date());

            return (
              <button
                type="button"
                key={key}
                className={[
                  "calendar-day",
                  !currentMonth ? "outside-month" : "",
                  selectedDate === key ? "selected" : "",
                  today ? "today" : ""
                ].join(" ")}
                onClick={() => setSelectedDate(key)}
              >
                <span>{date.getDate()}</span>

                <div className="calendar-dots">
                  {hasEvent && (
                    <i className="event-dot" />
                  )}

                  {hasQuest && (
                    <i className="quest-dot" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span>
            <i className="event-dot" />
            Événement
          </span>

          <span>
            <i className="quest-dot" />
            Quête à échéance
          </span>
        </div>
      </Card>

      <Card title={`Programme du ${selectedDate}`}>
        {!selectedEvents.length && !selectedQuests.length ? (
          <p>Aucun événement ou quête prévu ce jour-là.</p>
        ) : (
          <div className="quest-list">
            {selectedQuests.map(quest => (
              <article className="calendar-entry" key={quest.id}>
                <span className="calendar-entry-icon">⚔️</span>

                <div>
                  <strong>{quest.title}</strong>
                  <p>Quête · {quest.xpReward} XP</p>
                </div>
              </article>
            ))}

            {selectedEvents.map(event => (
              <article className="calendar-entry" key={event.id}>
                <span className="calendar-entry-icon">📌</span>

                <div>
                  <strong>{event.title}</strong>
                  <p>Événement personnel</p>
                </div>

                <Button
                  variant="danger"
                  onClick={() => void deleteEvent(event.id)}
                >
                  Supprimer
                </Button>
              </article>
            ))}
          </div>
        )}
      </Card>

      <Card title="Ajouter un événement">
        <form className="form-grid" onSubmit={submit}>
          <Field
            label="Nom de l'événement"
            value={title}
            onChange={event => setTitle(event.target.value)}
            placeholder="Ex. Rendez-vous"
            required
          />

          <Field
            label="Date"
            type="date"
            value={eventDate}
            onChange={event => setEventDate(event.target.value)}
            required
          />

          <Button type="submit">
            + Ajouter
          </Button>
        </form>
      </Card>
    </>
  );
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
}