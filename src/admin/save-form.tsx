"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type ReactNode,
  type SubmitEvent,
} from "react";
import type { SaveResult } from "@/app/admin/actions";
import styles from "./admin.module.css";

export function SaveForm({
  action,
  submit = "Save",
  clearOnSave = false,
  children,
}: {
  action: (previous: SaveResult, form: FormData) => Promise<SaveResult>;
  submit?: string;
  clearOnSave?: boolean;
  children: ReactNode;
}) {
  const [result, run, pending] = useActionState(action, null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (clearOnSave && result?.ok) form.current?.reset();
  }, [clearOnSave, result]);

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => run(data));
  };

  return (
    <form ref={form} action={run} onSubmit={onSubmit} className={styles.form}>
      {children}
      <div className={styles.submit}>
        <button disabled={pending}>{pending ? "Saving…" : submit}</button>
        <p role="status" data-ok={result?.ok}>
          {!pending && result?.message}
        </p>
      </div>
    </form>
  );
}
