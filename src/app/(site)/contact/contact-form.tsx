"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type ComponentProps,
  type SubmitEvent,
} from "react";
import type { ContactField, ContactResult } from "@/contact/submit";
import portrait from "@/images/portrait.webp";
import { Print } from "@/print/print";
import { sendMessage } from "./actions";
import styles from "./contact.module.css";

type FailureReason = Exclude<ContactResult, { ok: true }>["reason"];

const FAILURES: Record<FailureReason, string> = {
  invalid: "The message was not sent. Check the fields marked below.",
  automated:
    "The message was not sent because it looked automated. Wait a moment and try again, or email",
  limit: "Three messages have already been sent in the past hour. Try again later, or email",
  closed: "This form is offline for now. Email",
  unavailable: "The message could not be saved. Try again, or email",
};

export function ContactForm({ email }: { email: string }) {
  const [result, action, pending] = useActionState(sendMessage, null);
  const startedAt = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (startedAt.current) startedAt.current.value = String(Date.now());
  }, []);
  useEffect(() => {
    if (result) status.current?.focus();
  }, [result]);

  // Submitting through a transition keeps what was typed if something needs fixing.
  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  };

  if (result?.ok) {
    return (
      <div className={styles.card}>
        <p ref={status} tabIndex={-1} className={styles.sent} role="status">
          Message received. A reply will come by email.
        </p>
        <Stamp cancelled />
      </div>
    );
  }

  const errors = result?.errors ?? {};

  return (
    <form action={action} onSubmit={onSubmit} className={styles.card} noValidate>
      {result && (
        <p ref={status} tabIndex={-1} className={styles.failed} role="alert">
          {FAILURES[result.reason]}
          {result.reason !== "invalid" && (
            <>
              {" "}
              <a href={`mailto:${email}`}>{email}</a>.
            </>
          )}
        </p>
      )}
      <div className={styles.message}>
        <Field name="body" label="Message" error={errors.body} multiline />
      </div>
      <Stamp />
      <div className={styles.sender}>
        <Field name="name" label="Name" error={errors.name} autoComplete="name" />
        <Field name="email" label="Email" error={errors.email} type="email" autoComplete="email" />

        <div className={styles.trap} aria-hidden="true">
          <label htmlFor="website">Leave this empty</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <input ref={startedAt} type="hidden" name="startedAt" />

        <button disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
        <p className={styles.privacy}>
          The message, name and email address are used only to reply, and are deleted after 90 days.
        </p>
      </div>
    </form>
  );
}

function Stamp({ cancelled }: { cancelled?: boolean }) {
  return (
    <div className={styles.corner} aria-hidden="true">
      <div className={styles.stamp}>
        <div className={styles.window}>
          <Print
            src={portrait}
            alt=""
            sizes="18rem"
            paper="yellow"
            plate="red"
            fit="stand"
            still={0.7}
            spot
            className={styles.face}
          />
        </div>
      </div>
      {cancelled && (
        <svg className={styles.postmark} viewBox="0 0 220 110">
          <circle cx="55" cy="55" r="50" />
          <circle cx="55" cy="55" r="33" />
          <text x="55" y="60">
            SENT
          </text>
          <path d="M108 25h108M112 40h104M113 55h103M112 70h104M108 85h108" />
        </svg>
      )}
    </div>
  );
}

function Field({
  name,
  label,
  error,
  multiline,
  ...input
}: { name: ContactField; label: string; error?: string; multiline?: boolean } & Pick<
  ComponentProps<"input">,
  "type" | "autoComplete"
>) {
  const shared = {
    id: name,
    name,
    required: true,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${name}-error` : undefined,
  };
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      {multiline ? <textarea {...shared} rows={7} /> : <input {...shared} {...input} />}
      {error && (
        <p id={`${name}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
