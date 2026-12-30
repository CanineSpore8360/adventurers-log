import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../data/database";
import { updateCharacterName, updateCharacterAvatar } from "../features/character";
import type { SocialContact } from "../data/models";
import { Button, Card, ProgressBar, Badge } from "../components/UI";
import { createId } from "../utils/id";

const EMPTY = { name: "", avatar: "", relationship: "Ami(e)", notes: "" };
function Avatar({ value, fallback = "🙂", large = false }: { value?: string; fallback?: string; large?: boolean }) {
  const size = large ? "contact-avatar contact-avatar-large" : "contact-avatar";
  return <div className={size}>{value?.startsWith("http") ? <img src={value} alt="" /> : value || fallback}</div>;
}

export default function Character() {
  const character = useLiveQuery(() => db.characters.get("player"));
  const contacts = useLiveQuery(() => db.contacts.orderBy("createdAt").reverse().toArray()) ?? [];
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    try { await updateCharacterName(name || character?.name || "Aventurier"); await updateCharacterAvatar(avatar); setEditing(false); setMessage("Profil enregistré."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Erreur de sauvegarde."); }
  }
  async function saveContact(event: React.FormEvent) {
    event.preventDefault(); const cleanName = form.name.trim(); if (!cleanName) return;
    if (editingId) { const current = await db.contacts.get(editingId); if (current) await db.contacts.put({ ...current, ...form, name: cleanName }); }
    else { const contact: SocialContact = { id: createId(), ...form, name: cleanName, level: 1, experience: 0, createdAt: new Date().toISOString() }; await db.contacts.add(contact); }
    setForm(EMPTY); setEditingId(null);
  }
  function editContact(contact: SocialContact) { setEditingId(contact.id); setForm({ name: contact.name, avatar: contact.avatar, relationship: contact.relationship, notes: contact.notes }); }
  if (!character) return <p>Chargement du personnage…</p>;
  const currentAvatar = avatar || character.avatar;

  return <div className="character-page">
    <div className="page-heading"><div><p className="eyebrow">FICHE D’AVENTURIER</p><h2>Personnage & relations</h2></div><Badge>Niveau {character.level}</Badge></div>
    <Card>
      <section className="character-profile"><Avatar value={currentAvatar} fallback="🧙" large /><div className="character-profile-copy"><p className="eyebrow">TON AVENTURIER</p><h3>{character.name}</h3><p>Niveau {character.level} · {character.experience} / 100 XP</p><div className="character-progress"><ProgressBar value={character.experience} /></div></div><Button variant="secondary" onClick={() => { setName(character.name); setAvatar(character.avatar); setEditing(!editing); }}>{editing ? "Fermer" : "Modifier le profil"}</Button></section>
      <div className="character-stats"><div><span>Expérience du niveau</span><strong>{character.experience} XP</strong></div><div><span>Bourse</span><strong>{character.currency} 🪙</strong></div></div>
      {editing && <form onSubmit={saveProfile} className="form-grid character-edit-form"><label className="field">Nom<input value={name} onChange={e => setName(e.target.value)} required /></label><label className="field">Avatar (emoji ou URL)<input value={avatar} onChange={e => setAvatar(e.target.value)} placeholder="🧙 ou https://…" /></label><div className="button-row"><Button type="submit">Enregistrer</Button></div></form>}
      {message && <p className="character-message" role="status">{message}</p>}
    </Card>

    <Card title="Relations & affinités">
      <p className="muted-text">Tes compagnons d’aventure. Les quêtes associées peuvent faire progresser votre affinité.</p>
      <form onSubmit={saveContact} className="contact-form">
        <div className="contact-form-heading"><h3>{editingId ? "Modifier une relation" : "Ajouter une personne"}</h3><span>{editingId ? "Mise à jour du profil" : "Nouvelle relation"}</span></div>
        <div className="form-grid"><label className="field">Prénom / nom<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex. Alex" required /></label><label className="field">Relation<select value={form.relationship} onChange={e => setForm({ ...form, relationship: e.target.value })}><option>Ami(e)</option><option>Famille</option><option>Partenaire</option><option>Collègue</option><option>Connaissance</option><option>Autre</option></select></label><label className="field">Avatar (emoji ou URL)<input value={form.avatar} onChange={e => setForm({ ...form, avatar: e.target.value })} placeholder="🙂" /></label><label className="field">Notes<textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Centres d’intérêt, idées de sorties…" /></label></div>
        <div className="button-row"><Button type="submit">{editingId ? "Enregistrer" : "+ Ajouter cette personne"}</Button>{editingId && <Button type="button" variant="secondary" onClick={() => { setEditingId(null); setForm(EMPTY); }}>Annuler</Button>}</div>
      </form>
      <div className="contacts-grid">{!contacts.length && <p className="contact-empty">Aucune relation enregistrée pour le moment.</p>}
        {contacts.map(contact => <article className="contact-card" key={contact.id}><div className="contact-card-top"><Avatar value={contact.avatar} /><div className="contact-identity"><h3>{contact.name}</h3><span>{contact.relationship}</span></div><Badge>Niv. {contact.level}</Badge></div><div className="contact-affinity"><div><span>Affinité</span><strong>{contact.experience} / 100 XP</strong></div><ProgressBar value={contact.experience} /></div>{contact.notes && <p className="contact-notes">{contact.notes}</p>}<div className="contact-actions"><Button variant="secondary" onClick={() => editContact(contact)}>Modifier</Button><Button variant="danger" onClick={() => { if (window.confirm(`Supprimer la relation avec ${contact.name} ?`)) void db.contacts.delete(contact.id); }}>Supprimer</Button></div></article>)}
      </div>
    </Card>
  </div>;
}
