import { useState } from "react";
import { loadBookmarks, saveBookmarks } from "../data/archive";

function initialBookmarks() {
  try {
    return { keys: loadBookmarks(window.localStorage), available: true };
  } catch {
    return { keys: new Set<string>(), available: false };
  }
}

export function useBookmarks() {
  const [{ keys, available }, setState] = useState(initialBookmarks);

  function toggle(key: string) {
    const next = new Set(keys);
    if (keys.has(key)) next.delete(key);
    else next.add(key);
    if (available) {
      try {
        saveBookmarks(window.localStorage, next);
      } catch {
        setState({ keys: next, available: false });
        return;
      }
    }
    setState({ keys: next, available });
  }

  return { keys, toggle, available };
}
