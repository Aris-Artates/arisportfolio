"use client";

import { useSyncExternalStore } from "react";

export type Motion = "on" | "off";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const readMotion = (): Motion =>
  document.documentElement.dataset.motion === "on" ? "on" : "off";

export function setMotion(value: Motion) {
  document.documentElement.dataset.motion = value;
  try {
    localStorage.setItem("motion", value);
  } catch {
    // Storage can be blocked. The choice then lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

export const useMotion = () => useSyncExternalStore(subscribe, readMotion, () => "on" as const);
