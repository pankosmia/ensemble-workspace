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
import { useClientInterfaces } from "../layout/Navigation/AppBar/hooks";
import {
  EMPTY_LAYOUT,
  isLayout,
  useSavedWorkspaces,
} from "../layout/Navigation/Workspaces/workspaces";

function App() {
  const [currentBurrito, setCurrentBurrito] = useState(null);
  const [modified, setModified] = useState(false);
  const [metadataSummaries, setMetadataSummaries] = useState(null);

  const { i18nRef } = useContext(i18nContext);

  // Saved workspaces + the one open last time (client settings on the server)
  const savedWorkspaces = useSavedWorkspaces();

  // null until the saved workspaces are loaded
  const [currentLayout, setCurrentLayout] = useState(null);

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

  const editorZone = currentLayout?.zones.find(
    (zone) => zone.id === currentLayout.layout.editor,
  );
  const editorResourcePath = editorZone?.tiles[0]?.src;

  useEffect(() => {
    let cancelled = false;
    async function loadEditorResource() {
      if (!editorResourcePath) {
        setCurrentBurrito(null);
        return;
      }

      setCurrentBurrito(null);
      try {
        const projectResponse = await postEmpty(
          `/api/app-state/current-project/${editorResourcePath}`,
        );
        if (!projectResponse.ok) {
          throw new Error(
            `Could not set the editor project (${projectResponse.status}).`,
          );
        }

        const summaryResponse = await getJson(
          `/api/burrito/metadata/summary/${editorResourcePath}`,
        );
        if (!summaryResponse.ok) {
          throw new Error(
            `Could not load editor metadata (${summaryResponse.status}).`,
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
      />
      <Box sx={{ flex: 1, minHeight: 0 }}>
        {/* no zone (first visit, New): nothing to show until a resource is added */}
        {currentLayout.zones.length > 0 && (
          <PanWorkspaceManager
            metadataSummaries={metadataSummaries}
            setMetadataSummaries={setMetadataSummaries}
            currentLayout={currentLayout}
            setCurrentLayout={setCurrentLayout}
            setModified={setModified}
            modified={modified}
            EditorMuncher={EditorMuncher}
          />
        )}
      </Box>
    </Box>
  );
}

export default App;
