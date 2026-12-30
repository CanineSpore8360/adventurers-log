<<<<<<< HEAD

import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  type Node,
  type Edge,
  type Connection,
  type NodeProps
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import { db } from "../data/database";

import {
  createSkill,
  addSkillExperience,
  deleteSkill,
  updateSkill
} from "../features/skills";

import type {
  Skill,
  SkillCategory
} from "../data/models";

import {
  Button,
  Card,
  Field,
  ProgressBar
} from "../components/UI";

const CATEGORIES: SkillCategory[] = [
  "Social",
  "Work",
  "Personal Growth"
];

interface SkillNodeData extends Record<string, unknown> {
  skill: Skill;
}

function SkillNode({
  data
}: NodeProps<Node<SkillNodeData>>) {
  const skill = data.skill;

  return (
    <div className="skill-graph-node">
      <Handle type="target" position={Position.Left} />

      <strong>{skill.name}</strong>

      {skill.subcategory && (
        <small>{skill.subcategory}</small>
      )}

      <span>Level {skill.level}</span>

      <div className="skill-node-progress">
        <div
          style={{
            width: `${Math.min(100, skill.experience)}%`
          }}
        />
      </div>

      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes = {
  skill: SkillNode
};

export default function Skills() {
  const skills = useLiveQuery(
    () => db.skills.toArray(),
    []
  );

  const [category, setCategory] =
    useState<SkillCategory>("Personal Growth");

  const [selectedType, setSelectedType] = useState("all");

  const [name, setName] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const categorySkills = useMemo(
    () =>
      (skills ?? []).map(skill => ({
        ...skill,
        parentIds: skill.parentIds ?? []
      })).filter(skill => skill.category === category),
    [skills, category]
  );

  const types = useMemo(
    () =>
      Array.from(
        new Set(
          categorySkills
            .map(skill => skill.subcategory.trim())
            .filter(Boolean)
        )
      ).sort((a, b) => a.localeCompare(b)),
    [categorySkills]
  );

  const filteredSkills = useMemo(
    () =>
      selectedType === "all"
        ? categorySkills
        : categorySkills.filter(
            skill => skill.subcategory === selectedType
          ),
    [categorySkills, selectedType]
  );

  const nodes = useMemo<Node<SkillNodeData>[]>(
    () =>
      filteredSkills.map((skill, index) => ({
        id: skill.id,
        type: "skill",
        position: {
          x: skill.positionX || 100 + (index % 3) * 260,
          y: skill.positionY || 100 + Math.floor(index / 3) * 180
        },
        data: { skill }
      })),
    [filteredSkills]
  );

  const edges = useMemo<Edge[]>(
    () =>
      filteredSkills.flatMap(skill =>
        (skill.parentIds ?? [])
          .filter(parentId =>
            filteredSkills.some(parent => parent.id === parentId)
          )
          .map(parentId => ({
            id: `${parentId}-${skill.id}`,
            source: parentId,
            target: skill.id,
            animated: true,
            style: {
              stroke: "#d97732",
              strokeWidth: 2
            }
          }))
      ),
    [filteredSkills]
  );

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      await createSkill({
        name,
        category,
        subcategory,
        description
      });

      setName("");
      setSubcategory("");
      setDescription("");
      setError("");
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Impossible de créer la compétence."
      );
    }
  }

  async function connectSkills(connection: Connection) {
    const { source, target } = connection;

    if (!source || !target || source === target) return;

    // Une connexion source -> target est interdite
    // si target possède déjà un chemin vers source.
    const visited = new Set<string>();

    function reachesSource(currentId: string): boolean {
      if (currentId === source) return true;

      if (visited.has(currentId)) return false;

      visited.add(currentId);

      const children = categorySkills.filter(skill =>
        (skill.parentIds ?? []).includes(currentId)
      );

      return children.some(child =>
        reachesSource(child.id)
      );
    }

    if (reachesSource(target)) {
      setError("Cette connexion créerait une boucle.");
      return;
    }

    const targetSkill = categorySkills.find(
      skill => skill.id === target
    );

    if (!targetSkill) return;

    const parentIds = targetSkill.parentIds ?? [];

    if (parentIds.includes(source)) return;

    try {
      await updateSkill(target, {
        parentIds: [...parentIds, source]
      });

      setError("");
    } catch {
      setError("Impossible d'enregistrer la connexion.");
    }
  }

  async function removeConnection(edge: Edge) {
    const skill = await db.skills.get(edge.target);

    if (!skill) return;

    await updateSkill(edge.target, {
      parentIds: (skill.parentIds ?? []).filter(
        id => id !== edge.source
      )
    });
  }

  async function savePosition(
    _event: MouseEvent | TouchEvent,
    node: Node<SkillNodeData>
  ) {
    await updateSkill(node.id, {
      positionX: node.position.x,
      positionY: node.position.y
    });
  }

  const groupedSkills = useMemo(
    () =>
      filteredSkills.reduce<Record<string, Skill[]>>(
        (groups, skill) => {
          const type =
            skill.subcategory.trim() || "Sans catégorie";

          groups[type] ??= [];
          groups[type].push(skill);

          return groups;
        },
        {}
      ),
    [filteredSkills]
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DÉVELOPPE TES TALENTS</p>
          <h2>Arbre des compétences</h2>
        </div>
      </div>

      <Card title="Domaines">
        <div className="category-tabs">
          {CATEGORIES.map(item => (
            <button
              type="button"
              key={item}
              className={
                category === item
                  ? "category-tab active"
                  : "category-tab"
              }
              onClick={() => {
                setCategory(item);
                setSelectedType("all");
                setError("");
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </Card>

      <Card title="Ajouter une compétence">
        <form className="form-grid" onSubmit={submit}>
          <Field
            label="Nom"
            value={name}
            onChange={event => setName(event.target.value)}
            placeholder="Ex. Python"
            required
          />

          <Field
            label="Sous-catégorie"
            value={subcategory}
            onChange={event =>
              setSubcategory(event.target.value)
            }
            placeholder="Ex. Programmation"
          />

          <Field
            label="Description"
            value={description}
            onChange={event =>
              setDescription(event.target.value)
            }
            placeholder="Description"
          />

          <Button type="submit">
            + Ajouter
          </Button>

          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
        </form>
      </Card>

      <Card title="Filtrer">
        <div className="category-tabs">
          <button
            type="button"
            className={
              selectedType === "all"
                ? "category-tab active"
                : "category-tab"
            }
            onClick={() => setSelectedType("all")}
          >
            Tout afficher
          </button>

          {types.map(type => (
            <button
              type="button"
              key={type}
              className={
                selectedType === type
                  ? "category-tab active"
                  : "category-tab"
              }
              onClick={() => setSelectedType(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </Card>

      <Card title="Arbre de progression">
        <p className="muted-text">
          Tire une connexion depuis le côté droit d'une
          compétence vers le côté gauche d'une autre.
          Tu peux créer autant de connexions que nécessaire.
          Sélectionne une flèche puis appuie sur Suppr pour
          retirer uniquement cette relation.
        </p>

        <div className="skill-graph">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onConnect={connectSkills}
            onNodeDragStop={savePosition}
            onEdgesDelete={deleted => {
              deleted.forEach(edge => {
                void removeConnection(edge);
              });
            }}
            fitView
            fitViewOptions={{ padding: 0.3 }}
            panOnDrag
            zoomOnPinch
            zoomOnScroll={false}
            preventScrolling
            nodesDraggable
            nodesConnectable
            deleteKeyCode={["Backspace", "Delete"]}
          >
            <Background color="#b89a70" gap={24} />
            <Controls />
            <MiniMap
              nodeColor="#d97732"
              maskColor="rgba(56,36,25,0.12)"
            />
          </ReactFlow>
        </div>
      </Card>

      <Card title="Liste des compétences">
        {!filteredSkills.length ? (
          <p>Aucune compétence pour le moment.</p>
        ) : (
          <div className="skill-groups">
            {Object.entries(groupedSkills).map(
              ([type, group]) => (
                <section className="skill-group" key={type}>
                  <h3>{type}</h3>

                  <div className="quest-list">
                    {group.map(skill => {
                      const parents = categorySkills.filter(
                        item =>
                          (skill.parentIds ?? []).includes(item.id)
                      );

                      const children = categorySkills.filter(
                        item =>
                          (item.parentIds ?? []).includes(skill.id)
                      );

                      return (
                        <article
                          className="quest-item"
                          key={skill.id}
                        >
                          <div className="quest-main">
                            <h3>{skill.name}</h3>

                            <p>
                              Niveau {skill.level}
                            </p>

                            {skill.description && (
                              <p>{skill.description}</p>
                            )}

                            <ProgressBar
                              value={skill.experience}
                            />

                            <small>
                              {skill.experience}/100 XP
                            </small>

                            <p>
                              Parents : {parents.length
                                ? parents.map(item => item.name).join(", ")
                                : "Aucun"}
                            </p>

                            <p>
                              Enfants : {children.length
                                ? children.map(item => item.name).join(", ")
                                : "Aucun"}
                            </p>
                          </div>

                          <div className="quest-actions">
                            <Button
                              onClick={() =>
                                void addSkillExperience(skill.id, 10)
                              }
                            >
                              +10 XP
                            </Button>

                            <Button
                              variant="danger"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Supprimer ${skill.name} ?`
                                  )
                                ) {
                                  void deleteSkill(skill.id);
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
                </section>
              )
            )}
          </div>
        )}
      </Card>
    </>
  );
}
=======

import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  type Node,
  type Edge,
  type Connection,
  type NodeProps
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import { db } from "../data/database";

import {
  createSkill,
  addSkillExperience,
  deleteSkill,
  updateSkill
} from "../features/skills";

import type {
  Skill,
  SkillCategory
} from "../data/models";

import {
  Button,
  Card,
  Field,
  ProgressBar
} from "../components/UI";

const CATEGORIES: SkillCategory[] = [
  "Social",
  "Work",
  "Personal Growth"
];

interface SkillNodeData extends Record<string, unknown> {
  skill: Skill;
}

function SkillNode({
  data
}: NodeProps<Node<SkillNodeData>>) {
  const skill = data.skill;

  return (
    <div className="skill-graph-node">
      <Handle type="target" position={Position.Left} />

      <strong>{skill.name}</strong>

      {skill.subcategory && (
        <small>{skill.subcategory}</small>
      )}

      <span>Level {skill.level}</span>

      <div className="skill-node-progress">
        <div
          style={{
            width: `${Math.min(100, skill.experience)}%`
          }}
        />
      </div>

      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes = {
  skill: SkillNode
};

export default function Skills() {
  const skills = useLiveQuery(
    () => db.skills.toArray(),
    []
  );

  const [category, setCategory] =
    useState<SkillCategory>("Personal Growth");

  const [selectedType, setSelectedType] = useState("all");

  const [name, setName] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const categorySkills = useMemo(
    () =>
      (skills ?? []).map(skill => ({
        ...skill,
        parentIds: skill.parentIds ?? []
      })).filter(skill => skill.category === category),
    [skills, category]
  );

  const types = useMemo(
    () =>
      Array.from(
        new Set(
          categorySkills
            .map(skill => skill.subcategory.trim())
            .filter(Boolean)
        )
      ).sort((a, b) => a.localeCompare(b)),
    [categorySkills]
  );

  const filteredSkills = useMemo(
    () =>
      selectedType === "all"
        ? categorySkills
        : categorySkills.filter(
            skill => skill.subcategory === selectedType
          ),
    [categorySkills, selectedType]
  );

  const nodes = useMemo<Node<SkillNodeData>[]>(
    () =>
      filteredSkills.map((skill, index) => ({
        id: skill.id,
        type: "skill",
        position: {
          x: skill.positionX || 100 + (index % 3) * 260,
          y: skill.positionY || 100 + Math.floor(index / 3) * 180
        },
        data: { skill }
      })),
    [filteredSkills]
  );

  const edges = useMemo<Edge[]>(
    () =>
      filteredSkills.flatMap(skill =>
        (skill.parentIds ?? [])
          .filter(parentId =>
            filteredSkills.some(parent => parent.id === parentId)
          )
          .map(parentId => ({
            id: `${parentId}-${skill.id}`,
            source: parentId,
            target: skill.id,
            animated: true,
            style: {
              stroke: "#d97732",
              strokeWidth: 2
            }
          }))
      ),
    [filteredSkills]
  );

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      await createSkill({
        name,
        category,
        subcategory,
        description
      });

      setName("");
      setSubcategory("");
      setDescription("");
      setError("");
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Impossible de créer la compétence."
      );
    }
  }

  async function connectSkills(connection: Connection) {
    const { source, target } = connection;

    if (!source || !target || source === target) return;

    // Une connexion source -> target est interdite
    // si target possède déjà un chemin vers source.
    const visited = new Set<string>();

    function reachesSource(currentId: string): boolean {
      if (currentId === source) return true;

      if (visited.has(currentId)) return false;

      visited.add(currentId);

      const children = categorySkills.filter(skill =>
        (skill.parentIds ?? []).includes(currentId)
      );

      return children.some(child =>
        reachesSource(child.id)
      );
    }

    if (reachesSource(target)) {
      setError("Cette connexion créerait une boucle.");
      return;
    }

    const targetSkill = categorySkills.find(
      skill => skill.id === target
    );

    if (!targetSkill) return;

    const parentIds = targetSkill.parentIds ?? [];

    if (parentIds.includes(source)) return;

    try {
      await updateSkill(target, {
        parentIds: [...parentIds, source]
      });

      setError("");
    } catch {
      setError("Impossible d'enregistrer la connexion.");
    }
  }

  async function removeConnection(edge: Edge) {
    const skill = await db.skills.get(edge.target);

    if (!skill) return;

    await updateSkill(edge.target, {
      parentIds: (skill.parentIds ?? []).filter(
        id => id !== edge.source
      )
    });
  }

  async function savePosition(
    _event: MouseEvent | TouchEvent,
    node: Node<SkillNodeData>
  ) {
    await updateSkill(node.id, {
      positionX: node.position.x,
      positionY: node.position.y
    });
  }

  const groupedSkills = useMemo(
    () =>
      filteredSkills.reduce<Record<string, Skill[]>>(
        (groups, skill) => {
          const type =
            skill.subcategory.trim() || "Sans catégorie";

          groups[type] ??= [];
          groups[type].push(skill);

          return groups;
        },
        {}
      ),
    [filteredSkills]
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DÉVELOPPE TES TALENTS</p>
          <h2>Arbre des compétences</h2>
        </div>
      </div>

      <Card title="Domaines">
        <div className="category-tabs">
          {CATEGORIES.map(item => (
            <button
              type="button"
              key={item}
              className={
                category === item
                  ? "category-tab active"
                  : "category-tab"
              }
              onClick={() => {
                setCategory(item);
                setSelectedType("all");
                setError("");
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </Card>

      <Card title="Ajouter une compétence">
        <form className="form-grid" onSubmit={submit}>
          <Field
            label="Nom"
            value={name}
            onChange={event => setName(event.target.value)}
            placeholder="Ex. Python"
            required
          />

          <Field
            label="Sous-catégorie"
            value={subcategory}
            onChange={event =>
              setSubcategory(event.target.value)
            }
            placeholder="Ex. Programmation"
          />

          <Field
            label="Description"
            value={description}
            onChange={event =>
              setDescription(event.target.value)
            }
            placeholder="Description"
          />

          <Button type="submit">
            + Ajouter
          </Button>

          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
        </form>
      </Card>

      <Card title="Filtrer">
        <div className="category-tabs">
          <button
            type="button"
            className={
              selectedType === "all"
                ? "category-tab active"
                : "category-tab"
            }
            onClick={() => setSelectedType("all")}
          >
            Tout afficher
          </button>

          {types.map(type => (
            <button
              type="button"
              key={type}
              className={
                selectedType === type
                  ? "category-tab active"
                  : "category-tab"
              }
              onClick={() => setSelectedType(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </Card>

      <Card title="Arbre de progression">
        <p className="muted-text">
          Tire une connexion depuis le côté droit d'une
          compétence vers le côté gauche d'une autre.
          Tu peux créer autant de connexions que nécessaire.
          Sélectionne une flèche puis appuie sur Suppr pour
          retirer uniquement cette relation.
        </p>

        <div className="skill-graph">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onConnect={connectSkills}
            onNodeDragStop={savePosition}
            onEdgesDelete={deleted => {
              deleted.forEach(edge => {
                void removeConnection(edge);
              });
            }}
            fitView
            fitViewOptions={{ padding: 0.3 }}
            panOnDrag
            zoomOnPinch
            zoomOnScroll={false}
            preventScrolling
            nodesDraggable
            nodesConnectable
            deleteKeyCode={["Backspace", "Delete"]}
          >
            <Background color="#b89a70" gap={24} />
            <Controls />
            <MiniMap
              nodeColor="#d97732"
              maskColor="rgba(56,36,25,0.12)"
            />
          </ReactFlow>
        </div>
      </Card>

      <Card title="Liste des compétences">
        {!filteredSkills.length ? (
          <p>Aucune compétence pour le moment.</p>
        ) : (
          <div className="skill-groups">
            {Object.entries(groupedSkills).map(
              ([type, group]) => (
                <section className="skill-group" key={type}>
                  <h3>{type}</h3>

                  <div className="quest-list">
                    {group.map(skill => {
                      const parents = categorySkills.filter(
                        item =>
                          (skill.parentIds ?? []).includes(item.id)
                      );

                      const children = categorySkills.filter(
                        item =>
                          (item.parentIds ?? []).includes(skill.id)
                      );

                      return (
                        <article
                          className="quest-item"
                          key={skill.id}
                        >
                          <div className="quest-main">
                            <h3>{skill.name}</h3>

                            <p>
                              Niveau {skill.level}
                            </p>

                            {skill.description && (
                              <p>{skill.description}</p>
                            )}

                            <ProgressBar
                              value={skill.experience}
                            />

                            <small>
                              {skill.experience}/100 XP
                            </small>

                            <p>
                              Parents : {parents.length
                                ? parents.map(item => item.name).join(", ")
                                : "Aucun"}
                            </p>

                            <p>
                              Enfants : {children.length
                                ? children.map(item => item.name).join(", ")
                                : "Aucun"}
                            </p>
                          </div>

                          <div className="quest-actions">
                            <Button
                              onClick={() =>
                                void addSkillExperience(skill.id, 10)
                              }
                            >
                              +10 XP
                            </Button>

                            <Button
                              variant="danger"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Supprimer ${skill.name} ?`
                                  )
                                ) {
                                  void deleteSkill(skill.id);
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
                </section>
              )
            )}
          </div>
        )}
      </Card>
    </>
  );
}
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
