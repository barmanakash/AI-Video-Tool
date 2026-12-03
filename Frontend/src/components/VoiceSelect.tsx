import { useVoices } from "../hooks/useVoices";

interface Props {
  value: string;
  onChange: (voice: string) => void;
  id?: string;
}

/** Voice dropdown grouped by engine. Falls back to a text box if the voice list can't load. */
export function VoiceSelect({ value, onChange, id }: Props) {
  const { voices, error } = useVoices();

  if (error) {
    return (
      <div className="space-y-1">
        <input
          id={id}
          className="input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="af_heart"
        />
        <p className="text-xs text-amber-300">Couldn&apos;t load voices ({error}). Type an id.</p>
      </div>
    );
  }
  if (!voices) {
    return <select id={id} className="input" disabled><option>Loading voices…</option></select>;
  }

  const engines = Array.from(new Set(voices.map((v) => v.engine)));
  const known = voices.some((v) => v.id === value);

  return (
    <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      {!known && <option value={value}>{value} (custom)</option>}
      {engines.map((engine) => (
        <optgroup key={engine} label={engine}>
          {voices
            .filter((v) => v.engine === engine)
            .map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}
