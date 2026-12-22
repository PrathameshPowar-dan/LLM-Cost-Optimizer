"use client";

import { useState } from "react";
import { INTAKE_LIMITS } from "@/lib/config";
import type { ExtractedLine } from "@/lib/intake/fields";

type IntakeApiResponse =
  | { ok: true; lines: ExtractedLine[] }
  | { ok: false; reason: string; message: string };

const NETWORK_ERROR = "We couldn't reach the parser. You can fill in the form below instead.";
const EXAMPLE =
  "We run a support chatbot on GPT-6.3 Astra, about 40,000 conversations a month with a long system prompt. We also have a nightly job that tags 200k tickets with Claude Sonnet 5.5.";

interface IntakeBoxProps {
  onExtracted: (lines: ExtractedLine[]) => void;
}

export function IntakeBox({ onExtracted }: IntakeBoxProps) {
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!description.trim() || status === "loading") return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = (await res.json()) as IntakeApiResponse;
      if (data.ok) {
        onExtracted(data.lines);
        setStatus("done");
        const count = data.lines.length;
        setMessage(`Filled in ${count} workload line${count === 1 ? "" : "s"} below. Check the fields marked “AI guess”.`);
      } else {
        setStatus("error");
        setMessage(data.message || NETWORK_ERROR);
      }
    } catch {
      setStatus("error");
      setMessage(NETWORK_ERROR);
    }
  }

  const remaining = INTAKE_LIMITS.maxInputChars - description.length;

  return (
    <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6">
      <label htmlFor="intake-description" className="text-base font-semibold text-slate-900 dark:text-slate-100">
        Describe your workload in plain English
      </label>
      <p id="intake-help" className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Name the models, what they do and rough volumes. We&apos;ll fill in the form for you, and you can correct anything we guessed.
      </p>
      <textarea
        id="intake-description"
        rows={4}
        maxLength={INTAKE_LIMITS.maxInputChars}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder={EXAMPLE}
        aria-describedby="intake-help intake-count"
        className="mt-3 block w-full resize-y rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p id="intake-count" className="text-xs text-slate-500 dark:text-slate-400">
          {remaining.toLocaleString("en-US")} characters left
        </p>
        <div className="flex gap-2">
          {!description && (
            <button
              type="button"
              onClick={() => setDescription(EXAMPLE)}
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Use the example
            </button>
          )}
          <button
            type="submit"
            disabled={!description.trim() || status === "loading"}
            className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-900"
          >
            {status === "loading" ? "Reading…" : "Fill in the form"}
          </button>
        </div>
      </div>
      <p
        role="status"
        aria-live="polite"
        className={`mt-3 text-sm ${status === "error" ? "text-red-700 dark:text-red-400" : "text-slate-700 dark:text-slate-300"}`}
      >
        {message}
      </p>
    </form>
  );
}
