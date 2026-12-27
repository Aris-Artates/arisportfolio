"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/** Names the address that was tried. The server only knows that nothing matched. */
export function BadAddress() {
  const path = useSyncExternalStore(
    never,
    () => window.location.pathname,
    () => null,
  );
  return path ? <strong>{path}</strong> : "This address";
}
