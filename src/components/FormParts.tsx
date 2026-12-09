import type { ReactNode } from "react";

/** Pieces shared by the enquiry form and the landlord registration form. */

export function Switch<T extends string>(props: {
  legend: string;
  name: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="mt-5">
      <legend className="sr-only">{props.legend}</legend>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-tint p-1">
        {props.options.map(([value, label]) => (
          <label
            key={value}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg font-semibold text-ink transition-colors has-checked:bg-action has-checked:text-on-action has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-action"
          >
            <input
              type="radio"
              name={props.name}
              value={value}
              className="sr-only"
              checked={props.value === value}
              onChange={() => props.onChange(value)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function StepMark({ number, label, active, done }: { number: number; label: string; active: boolean; done: boolean }) {
  return (
    <li aria-current={active ? "step" : undefined} className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap ${active || done ? "font-semibold text-ink" : ""}`}>
      <span
        aria-hidden
        className={`grid size-8 shrink-0 place-items-center rounded-full text-[0.9375rem] font-semibold ${active || done ? "bg-action text-on-action" : "bg-tint text-ink"}`}
      >
        {done ? "✓" : number}
      </span>
      {/* In a narrow form only the current step is named on screen, so each name stays on one line. */}
      <span className={active ? "" : "sr-only @sm:not-sr-only"}>{label}</span>
      {done && <span className="sr-only"> (completed)</span>}
    </li>
  );
}

export function Select(props: { label: string; id: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <div>
      <label htmlFor={props.id} className="font-semibold text-ink">
        {props.label}
      </label>
      <select id={props.id} className="control control-select mt-1.5" value={props.value} onChange={(e) => props.onChange(e.target.value)}>
        {props.options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

export function Field(props: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  hint?: string;
  children: (a11y: { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined }) => ReactNode;
}) {
  const errorId = `${props.id}-error`;
  const describedBy = [props.error && errorId, props.hint].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label id={`${props.id}-label`} htmlFor={props.id} className="mb-1.5 block font-semibold text-ink">
        {props.label}
        {props.optional && <span className="font-normal text-body"> (optional)</span>}
      </label>
      {props.children({ id: props.id, "aria-invalid": Boolean(props.error), "aria-describedby": describedBy })}
      {props.error && (
        <p id={errorId} className="mt-1.5 text-sm leading-snug text-danger">
          {props.error}
        </p>
      )}
    </div>
  );
}
