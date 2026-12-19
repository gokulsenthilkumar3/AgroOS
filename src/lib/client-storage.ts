"use client";

import { Dispatch, SetStateAction, useEffect, useState } from "react";

const PREFIX = "agroos:";

export function readStoredValue<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const value = window.localStorage.getItem(`${PREFIX}${key}`);
    return value === null ? fallback : (JSON.parse(value) as T);
  } catch {
    return fallback;
  }
}

export function writeStoredValue<T>(key: string, value: T): boolean {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function usePersistentState<T>(
  key: string,
  fallback: T,
): [T, Dispatch<SetStateAction<T>>, boolean] {
  const [value, setValue] = useState(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setValue(readStoredValue(key, fallback));
    setReady(true);
  }, [key]); // The fallback is deliberately the server-rendered baseline.

  useEffect(() => {
    if (ready) writeStoredValue(key, value);
  }, [key, ready, value]);

  return [value, setValue, ready];
}
