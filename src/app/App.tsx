<<<<<<< HEAD

import {
  NavLink,
  Outlet
} from "react-router-dom";

const navigation = [
  ["/", "🏰", "Accueil"],
  ["/quests", "📜", "Quêtes"],
  ["/tasks", "✓", "Tasks"],
  ["/calendar", "🗓️", "Calendrier"],
  ["/skills", "⚔️", "Compétences"],
  ["/shop", "🛒", "Boutique"],
  ["/character", "🧙", "Personnage"],
  ["/statistics", "📊", "Statistiques"],
  ["/settings", "⚙️", "Paramètres"]
];

export function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-mark">✦</div>

        <div>
          <p className="eyebrow">
            JOURNAL D'AVENTURE
          </p>

          <h1>Adventurer's Log</h1>
        </div>
      </header>

      <div className="app-layout">
        <aside
          className="sidebar"
          aria-label="Navigation principale"
        >
          {navigation.map(([to, icon, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
            >
              <span>{icon}</span>
              {label}
            </NavLink>
          ))}
        </aside>

        <main className="main-content">
          <Outlet />
        </main>
      </div>

      <nav
        className="mobile-nav"
        aria-label="Navigation mobile"
        style={{
          justifyContent: "flex-start",
          gap: "4px",
          overflowX: "auto",
          overflowY: "hidden",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          paddingLeft: "8px",
          paddingRight: "8px"
        }}
      >
        {navigation.map(([to, icon, label]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            title={label}
            style={{
              flex: "0 0 68px",
              minWidth: "68px",
              padding: "5px 2px"
            }}
          >
            <span>{icon}</span>
            <small>{label}</small>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
=======

import {
  NavLink,
  Outlet
} from "react-router-dom";

const navigation = [
  ["/", "🏰", "Accueil"],
  ["/quests", "📜", "Quêtes"],
  ["/tasks", "✓", "Tasks"],
  ["/calendar", "🗓️", "Calendrier"],
  ["/skills", "⚔️", "Compétences"],
  ["/shop", "🛒", "Boutique"],
  ["/character", "🧙", "Personnage"],
  ["/statistics", "📊", "Statistiques"],
  ["/settings", "⚙️", "Paramètres"]
];

export function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-mark">✦</div>

        <div>
          <p className="eyebrow">
            JOURNAL D'AVENTURE
          </p>

          <h1>Adventurer's Log</h1>
        </div>
      </header>

      <div className="app-layout">
        <aside
          className="sidebar"
          aria-label="Navigation principale"
        >
          {navigation.map(([to, icon, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
            >
              <span>{icon}</span>
              {label}
            </NavLink>
          ))}
        </aside>

        <main className="main-content">
          <Outlet />
        </main>
      </div>

      <nav
        className="mobile-nav"
        aria-label="Navigation mobile"
        style={{
          justifyContent: "flex-start",
          gap: "4px",
          overflowX: "auto",
          overflowY: "hidden",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          paddingLeft: "8px",
          paddingRight: "8px"
        }}
      >
        {navigation.map(([to, icon, label]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            title={label}
            style={{
              flex: "0 0 68px",
              minWidth: "68px",
              padding: "5px 2px"
            }}
          >
            <span>{icon}</span>
            <small>{label}</small>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
