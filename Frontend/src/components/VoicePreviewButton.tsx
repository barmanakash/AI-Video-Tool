import { Loader2, Square, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import { errMsg } from "../lib/errors";

interface Props {
  text: string;
  voice: string;
  speed?: number;
  label?: string;
}

type PlayState = "idle" | "loading" | "playing";

export function VoicePreviewButton({ text, voice, speed = 1, label = "Preview voice" }: Props) {
  const [state, setState] = useState<PlayState>("idle");
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  async function toggle() {
    if (state === "playing") {
      audioRef.current?.pause();
      setState("idle");
      return;
    }
    if (!text.trim()) {
      setError("Nothing to preview yet: write some narration first.");
      return;
    }
    setError(null);
    setState("loading");
    try {
      const blob = await api.previewVoice({ text: text.slice(0, 400), voice, speed });
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setState("idle");
      await audio.play();
      setState("playing");
    } catch (e) {
      setError(errMsg(e));
      setState("idle");
    }
  }

  return (
    <div className="inline-flex flex-col gap-1">
      <button type="button" className="btn-ghost" onClick={() => void toggle()} disabled={state === "loading"}>
        {state === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : state === "playing" ? (
          <Square className="h-4 w-4" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
        {state === "playing" ? "Stop" : label}
      </button>
      {error && <span className="max-w-xs text-xs text-red-300">{error}</span>}
    </div>
  );
}
