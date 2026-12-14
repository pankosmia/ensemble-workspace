import { i18nContext } from "pankosmia-rcl";
import PanWorkspaceManager from "../layout/PanWorkspaceManager";
import AdvancedAppBar from "../layout/Navigation/AppBar/AdvancedAppBar";
import { useContext, useState, useEffect, useMemo } from "react";
import { getJson, postEmpty } from "pankosmia-lib/http";
import { enqueueSnackbar } from "notistack";
import { doI18n } from "pankosmia-lib/i18n";
import NavigationWrapper from "../layout/Navigation/NavigationWrapper";
import { Box } from "@mui/system";
import jsonV1 from "../layout/jsonV1.json";
import { useClientInterfaces } from "../layout/Navigation/AppBar/hooks";
function App() {
  const [currentBurrito, setCurrentBurrito] = useState(null);
  const [modified, setModified] = useState(false);
  const { i18nRef } = useContext(i18nContext);

  const [currentLayout, setCurrentLayout] = useState(jsonV1);
  const editorZone = currentLayout.zones.find(
    (zone) => zone.id === currentLayout.layout.editor,
  );
  const editorResourcePath = editorZone?.tiles[0]?.src;
  console.log(currentLayout);
  // const [storageId, setStorageId] = useState(null);
  // import("../../storage_id.json").then((r) => setStorageId(r.default.id));

  // useEffect(() => {
  //   if (storageId) {
  //     const payload = JSON.stringify({ settings: myJson });
  //     postJson(`/api/client-settings/${storageId}`, payload, false);
  //   }
  // }, [storageId]);

  //  useEffect(() => {
  //   if (storageId) {
  //     let reponse = getJson(`/api/client-settings/${storageId}`, false).then(e => console.log(e));
  //   }
  // }, [storageId]);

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
  return (
    <Box sx={{ height: "100dvh", display: "flex", flexDirection: "column" }}>
      <AdvancedAppBar
        navigation={
          metadata && (
            <NavigationWrapper metadata={metadata} modified={modified} />
          )
        }
        currentLayout={currentLayout}
        setCurrentLayout={setCurrentLayout}
      />
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <PanWorkspaceManager
          currentLayout={currentLayout}
          setCurrentLayout={setCurrentLayout}
          setModified={setModified}
          modified={modified}
          EditorMuncher={EditorMuncher}
        />
      </Box>
    </Box>
  );
}

export default App;
