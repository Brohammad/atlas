import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { groupGradientSessions, groupMlSessions, type LabEvent } from "@/lib/review-log";

export default function ReviewPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <p className="text-xs tracking-[0.2em] text-copper">ATLAS</p>
      <h1 className="mt-3 font-serif text-3xl">Pilot log</h1>
      {process.env.VERCEL ? (
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
          This server does not keep the lab log. Events stay on the machine where the lab is run
          from the project folder. The lesson itself does not need the log.
        </p>
      ) : (
        <Suspense fallback={<p className="mt-3 text-sm text-muted">Reading the log…</p>}>
          <PilotTable />
        </Suspense>
      )}
    </main>
  );
}

async function PilotTable() {
  await connection();
  const events = await readEvents();
  const sessions = groupGradientSessions(events);
  const mlSessions = groupMlSessions(events);
  return (
    <>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        Local record of anonymous lab events. Do not put this page on a public server without a
        lock. {sessions.length} session{sessions.length === 1 ? "" : "s"}. Production does not keep
        this         file. Score pasted replies with <code className="text-xs">docs/pilot/PILOT_SCORING.md</code>. G4
        transfer lives at{" "}
        <Link href="/api/transfer" className="text-ink underline-offset-2 hover:underline">
          /api/transfer
        </Link>{" "}
        and in <code className="text-xs">docs/pilot/G4_TRANSFER.md</code>.
      </p>
      <h2 className="mt-8 text-xs font-semibold tracking-[0.14em] text-copper uppercase">Gradient descent</h2>
      <div className="mt-3 overflow-x-auto border border-line">
        <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
          <thead className="bg-plate text-muted">
            <tr>
              {["Session", "Started", "Minutes", "Before", "After", "Hints", "Events"].map((label) => (
                <th key={label} className="px-3 py-2 font-normal">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.id} className="border-t border-line">
                <td className="px-3 py-2 font-mono text-xs">{session.id.slice(0, 8)}</td>
                <td className="px-3 py-2">{session.started.slice(0, 16).replace("T", " ")}</td>
                <td className="px-3 py-2">{session.minutes}</td>
                <td className="px-3 py-2">{session.pre}</td>
                <td className="px-3 py-2">{session.post}</td>
                <td className="px-3 py-2">{session.hints}</td>
                <td className="px-3 py-2">{session.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="mt-10 text-xs font-semibold tracking-[0.14em] text-copper uppercase">ML sittings</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
        One row per unit in a session. Miss indexes are the stations marked wrong.
      </p>
      <div className="mt-3 overflow-x-auto border border-line">
        <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
          <thead className="bg-plate text-muted">
            <tr>
              {["Session", "Started", "Unit", "Opened", "Correct", "Received", "Miss indexes"].map((label) => (
                <th key={label} className="px-3 py-2 font-normal">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mlSessions.flatMap((session) =>
              session.units.map((unit) => (
                <tr key={`${session.id}-${unit.prefix}`} className="border-t border-line">
                  <td className="px-3 py-2 font-mono text-xs">{session.id.slice(0, 8)}</td>
                  <td className="px-3 py-2">{session.started.slice(0, 16).replace("T", " ")}</td>
                  <td className="px-3 py-2">{unit.prefix}</td>
                  <td className="px-3 py-2">{unit.started ? "yes" : "no"}</td>
                  <td className="px-3 py-2">{unit.correct}</td>
                  <td className="px-3 py-2">{unit.received}</td>
                  <td className="px-3 py-2">{unit.missIndexes.length > 0 ? unit.missIndexes.join(", ") : "—"}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

async function readEvents(): Promise<LabEvent[]> {
  try {
    const raw = await readFile(path.join(process.cwd(), "data", "events.jsonl"), "utf8");
    return raw
      .split("\n")
      .filter(Boolean)
      .flatMap((line) => {
        try {
          return [JSON.parse(line) as LabEvent];
        } catch {
          return [];
        }
      });
  } catch {
    return [];
  }
}
