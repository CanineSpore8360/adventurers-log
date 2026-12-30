<<<<<<< HEAD

import {
  createBrowserRouter
} from "react-router-dom";

import { App } from "./App";

import Dashboard from "../pages/Dashboard";
import Quests from "../pages/Quests";
import Tasks from "../pages/Tasks";
import Calendar from "../pages/Calendar";
import Skills from "../pages/Skills";
import Shop from "../pages/Shop";
import Character from "../pages/Character";
import Statistics from "../pages/Statistics";
import Settings from "../pages/Settings";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,

    children: [
      {
        index: true,
        element: <Dashboard />
      },
      {
        path: "statistics",
        element: <Statistics />
      },
      {
        path: "settings",
        element: <Settings />
      },
      {
        path: "quests",
        element: <Quests />
      },
      {
        path: "tasks",
        element: <Tasks />
      },
      {
        path: "calendar",
        element: <Calendar />
      },
      {
        path: "skills",
        element: <Skills />
      },
      {
        path: "shop",
        element: <Shop />
      },
      {
        path: "character",
        element: <Character />
      }
    ]
  }
]);
=======

import {
  createBrowserRouter
} from "react-router-dom";

import { App } from "./App";

import Dashboard from "../pages/Dashboard";
import Quests from "../pages/Quests";
import Tasks from "../pages/Tasks";
import Calendar from "../pages/Calendar";
import Skills from "../pages/Skills";
import Shop from "../pages/Shop";
import Character from "../pages/Character";
import Statistics from "../pages/Statistics";
import Settings from "../pages/Settings";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,

    children: [
      {
        index: true,
        element: <Dashboard />
      },
      {
        path: "statistics",
        element: <Statistics />
      },
      {
        path: "settings",
        element: <Settings />
      },
      {
        path: "quests",
        element: <Quests />
      },
      {
        path: "tasks",
        element: <Tasks />
      },
      {
        path: "calendar",
        element: <Calendar />
      },
      {
        path: "skills",
        element: <Skills />
      },
      {
        path: "shop",
        element: <Shop />
      },
      {
        path: "character",
        element: <Character />
      }
    ]
  }
]);
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
