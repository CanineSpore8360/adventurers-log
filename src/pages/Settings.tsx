
import { useRef } from "react";

import { Card, Button } from "../components/UI";

import { exportBackup, importBackup } from "../features/sync";

import { db } from "../data/database";

import type { AppBackup } from "../data/models";

export default function Settings() {
  const fileInput = useRef<HTMLInputElement>(null);

  async function downloadBackup() {
    try {
      const backup = await exportBackup();

      const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);

      const anchor = document.createElement("a");

      anchor.href = url;

      anchor.download = `adventurers-log-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      URL.revokeObjectURL(url);

      window.alert("Sauvegarde exportée avec succès.");
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Export impossible."
      );
    }
  }

  async function restoreBackup(file?: File) {
    if (!file) return;

    try {
      const parsed: unknown = JSON.parse(await file.text());

      if (
        !window.confirm(
          "Importer cette sauvegarde remplacera les données locales. Continuer ?"
        )
      ) {
        return;
      }

      await importBackup(parsed as AppBackup);

      window.alert("Sauvegarde importée avec succès.");

      window.location.reload();
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Import impossible."
      );
    } finally {
      if (fileInput.current) {
        fileInput.current.value = "";
      }
    }
  }

  async function clearData() {
    const confirmed = window.confirm(
      "Supprimer toutes les données locales ? Cette action est irréversible sans sauvegarde."
    );

    if (!confirmed) return;

    try {
      await db.delete();
      window.location.reload();
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Impossible de supprimer les données."
      );
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">CONFIGURATION</p>
          <h2>Paramètres</h2>
        </div>
      </div>

      <Card title="Sauvegarde">
        <p>
          Tes données sont conservées dans le navigateur
          de cet appareil.
        </p>

        <div className="button-row">
          <Button onClick={() => void downloadBackup()}>
            Exporter en JSON
          </Button>

          <Button
            variant="secondary"
            onClick={() => fileInput.current?.click()}
          >
            Importer une sauvegarde
          </Button>

          <input
            ref={fileInput}
            hidden
            type="file"
            accept="application/json,.json"
            onChange={event =>
              void restoreBackup(event.target.files?.[0])
            }
          />
        </div>
      </Card>

      <Card title="Données locales">
        <p>
          Cette action supprime les données enregistrées
          dans ce navigateur.
        </p>

        <Button
          variant="danger"
          onClick={() => void clearData()}
        >
          Effacer les données locales
        </Button>
      </Card>

      <Card title="À propos">
        <p>Adventurer's Log · Version 1.0.0</p>
        <p>
          Application locale en cours de développement.
        </p>
      </Card>
    </>
  );
}
