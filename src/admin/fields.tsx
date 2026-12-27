import { useId, type ComponentProps, type ReactNode } from "react";
import styles from "./admin.module.css";

type FieldProps = { label: string; hint?: string };

export function TextField({
  label,
  hint,
  multiline,
  defaultValue,
  ...input
}: FieldProps & { multiline?: boolean } & ComponentProps<"input">) {
  const id = useId();
  const shared = {
    id,
    defaultValue: defaultValue ?? "",
    "aria-describedby": hint ? `${id}-hint` : undefined,
  };
  return (
    <div className={multiline ? styles.wide : undefined}>
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea
          {...shared}
          name={input.name}
          required={input.required}
          maxLength={input.maxLength}
          rows={4}
        />
      ) : (
        <input {...shared} {...input} />
      )}
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function SelectField({
  label,
  options,
  ...select
}: FieldProps & { options: Record<string, string> } & ComponentProps<"select">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <select id={id} {...select}>
        {Object.entries(options).map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}

export function CheckField({ label, ...input }: FieldProps & ComponentProps<"input">) {
  return (
    <label className={styles.check}>
      <input type="checkbox" {...input} />
      {label}
    </label>
  );
}

export function Fold({
  summary,
  children,
  danger,
}: {
  summary: ReactNode;
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <details className={styles.fold} data-danger={danger}>
      <summary>{summary}</summary>
      {children}
    </details>
  );
}
