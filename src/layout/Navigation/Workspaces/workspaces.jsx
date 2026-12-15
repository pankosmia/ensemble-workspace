import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getJson, postJson } from "pankosmia-lib/http";

/*
 * Saved workspaces: storage, identity and labels.
 *
 * Each workspace has a UUID (`id`). The UUID of the open workspace is stored
 * too (`currentWorkspaceId`): saving updates that one (none open → a new one
 * is created).
 *
 * The layout on screen is also stored as it changes (`currentLayout`), saved
 * or not, so a reload brings back exactly what was open.
 *
 * Storage: the client settings on the server, /api/client-settings/{storageId}:
 *   settings.workspaces          → [{ id, createdAt, updatedAt, editor, resources, names, layout }]
 *   settings.currentWorkspaceId  → UUID of the open workspace, or null
 *   settings.currentLayout       → the layout on screen (autosaved)
 * The other keys of `settings` are kept as they are.
 */

/** Layout with no zone: used when nothing is open (first visit, New). */
export const EMPTY_LAYOUT = {
  layout: { editor: null, init: "horizontal", zoneId: [], order: [] },
  zones: [],
};

/** True for something that looks like a layout ({ layout, zones: [] }). */
export const isLayout = (l) =>
  Boolean(l && typeof l === "object" && l.layout && Array.isArray(l.zones));

// storage_id.json sits at the project root (App imports it as ../../storage_id.json)
let storageIdPromise = null;
function getStorageId() {
  if (!storageIdPromise) {
    storageIdPromise = import("../../../../storage_id.json").then(
      (r) => r.default.id,
    );
  }
  return storageIdPromise;
}

async function readSettings() {
  const id = await getStorageId();
  const response = await getJson(`/api/client-settings/${id}`, false);
  // 404: nothing stored yet → start from empty settings
  if (response.status === 404) return {};
  // any other failure: do NOT pretend it's empty, or the next write
  // would replace the stored settings with nearly nothing
  if (!response.ok) {
    throw new Error(`Could not read the client settings (${response.status}).`);
  }
  // accept both { settings: {...} } and the settings object itself
  const settings = response.json?.settings ?? response.json;
  return settings && typeof settings === "object" ? settings : {};
}

async function writeSettings(settings) {
  const id = await getStorageId();
  const response = await postJson(
    `/api/client-settings/${id}`,
    JSON.stringify({ settings }),
    false,
  );
  if (!response.ok) {
    throw new Error(`Could not store the workspaces (${response.status}).`);
  }
}

const AUTOSAVE_DELAY = 400; // ms after the last layout change

/**
 * Saved workspaces + the open one + the layout on screen, in the client settings.
 *
 * Returns:
 *   loaded, loadError
 *   workspaces, currentWorkspaceId
 *   lastLayout                 layout on screen at the last visit (or null)
 *   saveWorkspace(ws)          insert or update, and make it the open one
 *   deleteWorkspace(id)        delete (the open one → none open)
 *   setCurrentWorkspaceId(id)  remember which workspace is open (null: none)
 *   autosaveLayout(layout)     store the layout on screen (debounced)
 * The actions return a promise that rejects if the server refused;
 * the state is then put back as it was.
 */
export function useSavedWorkspaces() {
  const [state, setState] = useState({
    workspaces: [],
    currentWorkspaceId: null,
    lastLayout: null,
  });
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // whole settings object, so our writes keep the other keys
  const settingsRef = useRef({});
  // writing is only allowed once the settings were read successfully
  const readOkRef = useRef(false);
  // current state, to compute the next one without waiting for a render
  const stateRef = useRef(state);
  // writes go to the server one after the other, in order
  const queueRef = useRef(Promise.resolve());
  // pending autosave
  const autosaveTimerRef = useRef(null);
  const pendingLayoutRef = useRef(null);

  const apply = (next) => {
    stateRef.current = next;
    setState(next);
  };

  useEffect(() => {
    let cancelled = false;
    readSettings()
      .then((settings) => {
        if (cancelled) return;
        settingsRef.current = settings;
        readOkRef.current = true;
        apply({
          workspaces: Array.isArray(settings.workspaces)
            ? settings.workspaces
            : [],
          currentWorkspaceId:
            typeof settings.currentWorkspaceId === "string"
              ? settings.currentWorkspaceId
              : null,
          lastLayout: isLayout(settings.currentLayout)
            ? settings.currentLayout
            : null,
        });
      })
      .catch((error) => {
        console.error("Could not load the workspaces:", error);
        if (!cancelled) setLoadError(error);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Merge some keys into the settings and send them (queued, in order)
  const write = useCallback((patch) => {
    if (!readOkRef.current) {
      return Promise.reject(
        new Error("Client settings not loaded: write refused."),
      );
    }
    const previous = settingsRef.current;
    const settings = { ...previous, ...patch };
    settingsRef.current = settings; // the next write builds on this one
    const job = queueRef.current.then(() => writeSettings(settings));
    queueRef.current = job.catch(() => {}); // a failure doesn't block the queue
    return job.catch((error) => {
      // put back what we tried to change, keep what others wrote since
      const restore = {};
      for (const k of Object.keys(patch)) restore[k] = previous[k];
      settingsRef.current = { ...settingsRef.current, ...restore };
      throw error;
    });
  }, []);

  // write { workspaces } and/or { currentWorkspaceId }, with optimistic state
  const persist = useCallback(
    async (patch) => {
      const previous = stateRef.current;
      apply({ ...previous, ...patch });
      try {
        await write(patch);
      } catch (error) {
        apply(previous);
        throw error;
      }
    },
    [write],
  );

  // most recently saved first; the saved workspace becomes the open one
  const saveWorkspace = useCallback(
    (workspace) =>
      persist({
        workspaces: [
          workspace,
          ...stateRef.current.workspaces.filter((w) => w.id !== workspace.id),
        ],
        currentWorkspaceId: workspace.id,
      }),
    [persist],
  );

  const deleteWorkspace = useCallback(
    (id) =>
      persist({
        workspaces: stateRef.current.workspaces.filter((w) => w.id !== id),
        // deleting the open workspace: none open, the next save creates a new one
        ...(stateRef.current.currentWorkspaceId === id
          ? { currentWorkspaceId: null }
          : {}),
      }),
    [persist],
  );

  const setCurrentWorkspaceId = useCallback(
    (id) => persist({ currentWorkspaceId: id ?? null }),
    [persist],
  );

  // Send the pending layout now (if any)
  const flushAutosave = useCallback(() => {
    clearTimeout(autosaveTimerRef.current);
    const layout = pendingLayoutRef.current;
    if (!layout) return;
    pendingLayoutRef.current = null;
    write({ currentLayout: layout }).catch((error) =>
      console.error("Could not autosave the layout:", error),
    );
  }, [write]);

  // Store the layout on screen, a little after the last change
  const autosaveLayout = useCallback(
    (layout) => {
      if (!isLayout(layout)) return;
      pendingLayoutRef.current = layout;
      clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = setTimeout(flushAutosave, AUTOSAVE_DELAY);
    },
    [flushAutosave],
  );

  // leaving the page (reload, close, navigate): send what's pending
  useEffect(() => {
    window.addEventListener("pagehide", flushAutosave);
    return () => {
      window.removeEventListener("pagehide", flushAutosave);
      flushAutosave();
    };
  }, [flushAutosave]);

  return {
    loaded,
    loadError,
    workspaces: state.workspaces,
    currentWorkspaceId: state.currentWorkspaceId,
    lastLayout: state.lastLayout,
    saveWorkspace,
    deleteWorkspace,
    setCurrentWorkspaceId,
    autosaveLayout,
  };
}

/** New unique workspace id (randomUUID needs a secure context, as localhost is). */
export function newWorkspaceId() {
  if (typeof crypto?.randomUUID === "function") return crypto.randomUUID();
  // fallback: RFC 4122 v4 from random bytes
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Resources of a layout: editor resource + the other resources, sorted. */
export function describeLayout(layout) {
  const zones = layout?.zones ?? [];
  const editorZone = zones.find((z) => z.id === layout?.layout?.editor);
  const editor = editorZone?.tiles?.[0]?.src ?? null;

  const allSrcs = zones
    .flatMap((z) => (z.tiles ?? []).map((t) => t.src))
    .filter(Boolean);
  const resources = [...new Set(allSrcs)]
    .filter((src) => src !== editor)
    .sort();

  return { editor, resources };
}

const fallbackName = (src) => src?.split("/").pop() ?? "";

/**
 * "Editor name, +3 resources (Name 1, Name 2, Name 3)"
 * `words` = { one: "resource", many: "resources" } (already translated)
 */
export function workspaceLabel({ editor, resources, names }, words) {
  const name = (src) => names?.[src] ?? fallbackName(src);
  const head = editor ? name(editor) : "";
  if (!resources?.length) return head;
  const word = resources.length === 1 ? words.one : words.many;
  const tail = `+${resources.length} ${word} (${resources
    .map(name)
    .join(", ")})`;
  return head ? `${head}, ${tail}` : tail;
}

/**
 * Display names of resources, fetched when `enabled` becomes true.
 * `ready` is false until the names of the current `srcs` are loaded.
 */
export function useResourceNames(srcs, enabled) {
  const key = srcs.join("|");
  const [loaded, setLoaded] = useState({ key: null, names: {} });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    Promise.all(
      srcs.map(async (src) => {
        try {
          const response = await getJson(
            `/api/burrito/metadata/summary/${src}`,
          );
          return [
            src,
            (response.ok && response.json?.name) || fallbackName(src),
          ];
        } catch {
          return [src, fallbackName(src)];
        }
      }),
    ).then((entries) => {
      if (!cancelled) setLoaded({ key, names: Object.fromEntries(entries) });
    });

    return () => {
      cancelled = true;
    };
    // `key` stands for `srcs`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  return useMemo(
    () => ({ names: loaded.names, ready: loaded.key === key }),
    [loaded, key],
  );
}
