import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { errMsg } from "../lib/errors";
import type { Voice } from "../types/api";

let cache: Voice[] | null = null;

/** Fetches the voice list once per page load and shares it between components. */
export function useVoices() {
  const [voices, setVoices] = useState<Voice[] | null>(cache);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cache) return;
    let alive = true;
    api
      .listVoices()
      .then((v) => {
        cache = v;
        if (alive) setVoices(v);
      })
      .catch((e) => {
        if (alive) setError(errMsg(e));
      });
    return () => {
      alive = false;
    };
  }, []);

  return { voices, error };
}
