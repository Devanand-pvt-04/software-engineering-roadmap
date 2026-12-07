"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { APP_SLUG } from "@/lib/brand";
import { LS_KEY, clearAll, keptOnReset, getState, replaceState, useHydrated, useSettings, useSync } from "@/lib/store";
import { mergeState, type State } from "@/lib/merge";
import { fmt, parseDate } from "@/lib/schedule";
import { MissEditor, RhythmEditor } from "./rhythm-editor";
import { StartPicker } from "./start-picker";
import { useContent } from "@/lib/content";
import { download, notesMarkdown } from "@/lib/notes-export";
import { dayKey } from "@/lib/schedule";
import { clearAssets } from "@/lib/notes/assets";
import { SectionTitle } from "./ui";
import { signInGitHub, signOutAction } from "@/app/actions";

function useTheme(): [string, (t: string) => void] {
  const t = useSyncExternalStore(
    (cb) => {
      window.addEventListener("ztd-theme", cb);
      return () => window.removeEventListener("ztd-theme", cb);
    },
    () => document.documentElement.dataset.theme || "system",
    () => "system",
  );
  const set = (v: string) => {
    try {
      if (v === "system") {
        delete document.documentElement.dataset.theme;
        localStorage.removeItem("ztd:theme");
      } else {
        document.documentElement.dataset.theme = v;
        localStorage.setItem("ztd:theme", v);
      }
    } catch {}
    window.dispatchEvent(new Event("ztd-theme"));
  };
  return [t, set];
}

export function SettingsView() {
  const cfg = useSettings();
  const content = useContent();
  const h = useHydrated();
  const sync = useSync();
  const [theme, setTheme] = useTheme();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const where = sync.user ? " here and in your synced copy, so every signed-in device resets too" : " in this browser";
  // The synced copy, so keys this browser has never seen are cleared as well.
  const syncedCopy = async (): Promise<State | undefined> => {
    if (!sync.user) return undefined;
    try {
      const res = await fetch("/api/progress");
      return res.ok ? ((await res.json()) as State) : undefined;
    } catch {
      return undefined;
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(getState(), null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${APP_SLUG}-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importJson = async (f: File) => {
    try {
      const data = JSON.parse(await f.text());
      replaceState(mergeState(getState(), data));
      setMsg("Imported and merged. Newer entries won.");
    } catch {
      setMsg("That file isn't a valid progress export.");
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Settings</h1>
      </header>

      <section className="card p-5">
        <SectionTitle>Start date</SectionTitle>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <span className="mb-2 block text-sm font-medium">
              Start date{h && <span className="font-normal text-muted">: currently {fmt(parseDate(cfg.start))}{!cfg.startSet && " (not chosen yet, using today)"}</span>}
            </span>
            <StartPicker />
          </div>
        </div>
      </section>

      <RhythmEditor />

      <MissEditor />

      <section className="card p-5">
        <SectionTitle>Account and sync</SectionTitle>
        {!sync.authEnabled ? (
          <p className="text-sm text-muted">Cloud sync isn&apos;t configured on this deployment, so progress is saved in this browser. Use export and import below to move it.</p>
        ) : sync.user ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">
              Signed in as <b>{sync.user.name}</b>. Progress syncs across your devices.
              <span className="ml-1 text-muted">({sync.status})</span>
            </p>
            <div className="flex gap-2">
              <button className="btn" onClick={sync.syncNow}>
                Sync now
              </button>
              <form action={signOutAction}>
                <button className="btn">Sign out</button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">Sign in with GitHub to sync progress across devices. Anything you ticked here is merged into your account.</p>
            <form action={signInGitHub}>
              <button className="btn btn-primary">Sign in with GitHub</button>
            </form>
          </div>
        )}
      </section>

      <section className="card p-5">
        <SectionTitle>Appearance</SectionTitle>
        <div className="flex gap-1.5" role="radiogroup" aria-label="Theme">
          {["system", "light", "dark"].map((t) => (
            <button key={t} role="radio" aria-checked={theme === t} onClick={() => setTheme(t)} className={`chip px-3 py-2 capitalize ${theme === t ? "border-accent text-accent" : ""}`}>
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <SectionTitle>Backup</SectionTitle>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={exportJson}>
            Export progress (JSON)
          </button>
          <button className="btn" onClick={() => file.current?.click()}>
            Import…
          </button>
          <button className="btn" onClick={() => download(`${APP_SLUG}-notes-${dayKey()}.md`, notesMarkdown(getState(), content, dayKey()), "text/markdown")}>
            Export journals (Markdown)
          </button>
          <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
        </div>
        {msg && <p className="mt-2 text-sm text-muted">{msg}</p>}
        <div className="mt-6 space-y-3 border-t border-line pt-4">
          <DangerAction
            label="Reset progress"
            what={`Clears ticks, quiz marks, problems and your start date${where}. Your notes, flashcards, journals and study rhythm stay.`}
            confirm="Yes, reset progress"
            run={async () => {
              clearAll(await syncedCopy(), keptOnReset);
              if (sync.user) sync.syncNow();
              setMsg(sync.user ? "Progress reset, including your synced copy." : "Progress reset.");
            }}
          />
          <DangerAction
            label="Clear all data"
            what={`Deletes everything${where}: progress, notes, flashcards, journals, settings, images and note history, plus this device's preferences such as the theme.${sync.user ? " You stay signed in." : ""}`}
            confirm="Yes, clear everything"
            run={async () => {
              clearAll(await syncedCopy());
              if (sync.user) await sync.syncNow();
              await clearAssets();
              for (const k of Object.keys(localStorage)) if (k.startsWith("ztd:") && k !== LS_KEY) localStorage.removeItem(k);
              // Start fresh, with the theme and every other device preference back to its default.
              window.location.reload();
            }}
          />
        </div>
      </section>
    </div>
  );
}

/** A destructive button that asks once, inline, before it runs. */
function DangerAction({ label, what, confirm, run }: { label: string; what: string; confirm: string; run: () => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!asking)
    return (
      <button className="block text-sm text-danger hover:underline" onClick={() => setAsking(true)}>
        {label}…
      </button>
    );
  return (
    <div className="space-y-2 rounded-lg border border-danger/40 p-3 text-sm">
      <p>{what} Export first if unsure.</p>
      <div className="flex flex-wrap gap-2">
        <button
          className="btn border-danger text-danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await run();
            setBusy(false);
            setAsking(false);
          }}
        >
          {busy ? "Working…" : confirm}
        </button>
        <button className="btn" onClick={() => setAsking(false)}>
          Cancel
        </button>
      </div>
    </div>
  );
}
