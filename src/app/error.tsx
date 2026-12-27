"use client";

import { Notice } from "@/components/notice";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main>
      <Notice tone="red" title="This page broke">
        <p>Something went wrong while loading it. Trying again often works.</p>
        <button onClick={reset}>Try again</button>
      </Notice>
    </main>
  );
}
