import { useCallback, useSyncExternalStore } from "react";
import { DEFAULT_FORM_STATE, FormStateSchema, type FormState } from "@/lib/workload-form";

const STORAGE_KEY = "rightsize:workload:v1";
const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined;
let cachedState: FormState = DEFAULT_FORM_STATE;

function read(): FormState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return cachedState;
  }
  if (raw === cachedRaw) return cachedState;
  cachedRaw = raw;
  const parsed = raw ? FormStateSchema.safeParse(safeJson(raw)) : null;
  cachedState = parsed?.success ? parsed.data : DEFAULT_FORM_STATE;
  return cachedState;
}

function safeJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function write(state: FormState): void {
  cachedState = state;
  cachedRaw = JSON.stringify(state);
  try {
    window.localStorage.setItem(STORAGE_KEY, cachedRaw);
  } catch {
    // Storage can be full or blocked; the in-memory state still works for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useFormState(): [FormState, (update: (state: FormState) => FormState) => void] {
  const state = useSyncExternalStore(subscribe, read, () => DEFAULT_FORM_STATE);
  const update = useCallback((fn: (state: FormState) => FormState) => write(fn(read())), []);
  return [state, update];
}
