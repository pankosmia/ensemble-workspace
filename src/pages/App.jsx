import { i18nContext } from "pankosmia-rcl";
import PanWorkspaceManager from "../layout/PanWorkspaceManager";
import AdvancedAppBar from "../layout/Navigation/AppBar/AdvancedAppBar";
import { useContext, useState, useEffect, useMemo, useRef } from "react";
import { getJson, postEmpty } from "pankosmia-lib/http";
import { enqueueSnackbar } from "notistack";
import { doI18n } from "pankosmia-lib/i18n";
import NavigationWrapper from "../layout/Navigation/NavigationWrapper";
import { Box } from "@mui/system";
import { CircularProgress } from "@mui/material";
import {
  useClientInterfaces,
  useProductName,
} from "../layout/Navigation/AppBar/hooks";
import {
  EMPTY_LAYOUT,
  isLayout,
  useSavedWorkspaces,
} from "../layout/Navigation/Workspaces/workspaces";
import {
  editorPathOf,
  resourceExists,
} from "../layout/Navigation/Workspaces/editorResource";
import StartDialog from "../layout/StartDialog/StartDialog";

// Set once the welcome dialog has been closed: it only shows on the first launch
const WELCOME_SEEN_KEY = "ensemble-workspace:welcome-seen";

function App() {
  // Welcome dialog (first launch). Storage can be unavailable or throw:
  // then don't show it rather than show it every time.
  const [startOpen, setStartOpen] = useState(() => {
    try {
      return localStorage.getItem(WELCOME_SEEN_KEY) !== "true";
    } catch {
      return false;
    }
  });
  const closeStart = () => {
    setStartOpen(false);
    try {
      localStorage.setItem(WELCOME_SEEN_KEY, "true");
    } catch {
      // not remembered: it shows again next launch
    }
  };
  const nameProduct = useProductName();

  const [currentBurrito, setCurrentBurrito] = useState(null);
  const [modified, setModified] = useState(false);
  const [metadataSummaries, setMetadataSummaries] = useState(null);

  const { i18nRef } = useContext(i18nContext);

  // Saved workspaces + the one open last time (client settings on the server)
  const savedWorkspaces = useSavedWorkspaces();

  // null until the saved workspaces are loaded
  const [currentLayout, setCurrentLayout] = useState(null);

  // Path of an editor resource that turned out not to be installed.
  // Kept as a path, not a boolean, so it stops applying the moment the
  // layout changes (no stale "missing" while the next resource loads).
  const [missingEditorPath, setMissingEditorPath] = useState(null);

  // On arrival (once): what was on screen last time, saved or not;
  // else the saved version of the open workspace; else empty
  const restoredRef = useRef(false);

  useEffect(() => {
    async function getSummaries() {
      const fullMetadataResponse = await getJson(
        `/api/burrito/metadata/summaries`,
      );
      if (fullMetadataResponse.ok) {
        setMetadataSummaries(fullMetadataResponse.json);
      } else {
        throw new Error("test");
      }
    }
    getSummaries();
  }, []);

  useEffect(() => {
    if (!savedWorkspaces.loaded || restoredRef.current) return;
    restoredRef.current = true;

    if (savedWorkspaces.loadError) {
      enqueueSnackbar(
        doI18n(
          "pages:ensemble-workspace:workspace_load_error",
          i18nRef.current,
        ),
        { variant: "error" },
      );
    }

    const openWorkspace = savedWorkspaces.workspaces.find(
      (w) => w.id === savedWorkspaces.currentWorkspaceId,
    );
    const restored = isLayout(savedWorkspaces.lastLayout)
      ? savedWorkspaces.lastLayout
      : (openWorkspace?.layout ?? EMPTY_LAYOUT);
    setCurrentLayout(structuredClone(restored));
  }, [
    savedWorkspaces.loaded,
    savedWorkspaces.loadError,
    savedWorkspaces.lastLayout,
    savedWorkspaces.workspaces,
    savedWorkspaces.currentWorkspaceId,
    i18nRef,
  ]);

  // Store the layout on screen at every change (debounced in the hook),
  // so a reload never loses it, even if it was never saved as a workspace
  const { autosaveLayout } = savedWorkspaces;
  useEffect(() => {
    if (currentLayout) autosaveLayout(currentLayout);
  }, [currentLayout, autosaveLayout]);

  const editorResourcePath = editorPathOf(currentLayout);
  // the open workspace's editor project is gone → "Workspace cannot be opened"
  const editorMissing =
    Boolean(editorResourcePath) && missingEditorPath === editorResourcePath;

  useEffect(() => {
    let cancelled = false;
    async function loadEditorResource() {
      if (!editorResourcePath) {
        setCurrentBurrito(null);
        return;
      }

      setCurrentBurrito(null);
      try {
        // Project not installed any more: don't make it the current project;
        // LayoutMenu shows the broken-workspace dialog
        if (!(await resourceExists(editorResourcePath))) {
          if (!cancelled) setMissingEditorPath(editorResourcePath);
          return;
        }

        const summaryResponse = await getJson(
          `/api/burrito/metadata/summary/${editorResourcePath}`,
        );
        if (!summaryResponse.ok) {
          throw new Error(
            `Could not load editor metadata (${summaryResponse.status}).`,
          );
        }

        const projectResponse = await postEmpty(
          `/api/app-state/current-project/${editorResourcePath}`,
        );
        if (!projectResponse.ok) {
          throw new Error(
            `Could not set the editor project (${projectResponse.status}).`,
          );
        }
        if (!cancelled) {
          setCurrentBurrito([editorResourcePath, summaryResponse.json]);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Could not load the editor resource:", error);
          enqueueSnackbar(
            `${doI18n("pages:core-contenthandler_juxta:error", i18nRef.current)}: ${error instanceof Error ? error.message : String(error)}`,
            { variant: "error" },
          );
        }
      }
    }

    loadEditorResource();
    return () => {
      cancelled = true;
    };
  }, [editorResourcePath, i18nRef]);
  const metadata = currentBurrito && {
    local_path: currentBurrito[0],
    ...currentBurrito[1],
  };
  const clientInterfaces = useClientInterfaces();
  const EditorMuncher = useMemo(() => {
    if (!clientInterfaces) return [];
    return Object.entries(clientInterfaces ?? {}).flatMap(
      ([clientId, client]) =>
        Object.entries(client?.endpoints ?? {})
          .filter(
            ([, endpoint]) =>
              Array.isArray(endpoint?.edit) && endpoint.edit.length > 0,
          )
          .map(([flavor]) => ({
            clientId,
            flavor,
          })),
    );
  }, [clientInterfaces]);
  console.log(EditorMuncher);

  const editorUnavailable =
    !metadata ||
    !metadata?.flavor ||
    !Object.entries(EditorMuncher).some(
      ([_, t]) => t.flavor === metadata.flavor,
    );

  console.log(editorUnavailable);
  // Waiting for the saved workspaces
  if (!currentLayout) {
    return (
      <Box
        sx={{
          height: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }
  console.log("missing editor", editorMissing);
  // App.jsx, next to the other hooks

  return (
    <Box sx={{ height: "100dvh", display: "flex", flexDirection: "column" }}>
      <AdvancedAppBar
        navigation={
          metadata && (
            <NavigationWrapper metadata={metadata} modified={modified} />
          )
        }
        currentLayout={currentLayout}
        metadataSummaries={metadataSummaries}
        setCurrentLayout={setCurrentLayout}
        modified={modified}
        savedWorkspaces={savedWorkspaces}
        // only "project not installed"; editorUnavailable is also true while
        // loading, on an empty layout (after New) and for flavors with no editor
        editorMissing={editorMissing}
      />
      <Box sx={{ flex: 1, minHeight: 0 }}>
        {/* no zone (first visit, New): nothing to show until a resource is added;
            broken workspace: nothing behind the "cannot be opened" dialog */}
        {currentLayout.zones.length > 0 && !editorMissing && (
          <PanWorkspaceManager
            metadataSummaries={metadataSummaries}
            setMetadataSummaries={setMetadataSummaries}
            currentLayout={currentLayout}
            setCurrentLayout={setCurrentLayout}
            setModified={setModified}
            modified={modified}
            EditorMuncher={EditorMuncher}
            editorUnavailable={editorUnavailable}
          />
        )}
      </Box>
      {/* not on top of the "Workspace cannot be opened" dialog */}
      <StartDialog
        open={startOpen && !editorMissing}
        onClose={closeStart}
        nameProduct={nameProduct}
      />
    </Box>
  );
}

export default App;
