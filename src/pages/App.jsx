import { currentProjectContext, i18nContext } from "pankosmia-rcl";
import PanWorkspaceManager from "../layout/PanWorkspaceManager";
import config from "../layout/jsonV1.json";
import AdvancedAppBar from "../layout/Navigation/AppBar/AdvancedAppBar";
import { useContext, useState, useEffect } from "react";
import { getJson, postEmpty } from "pankosmia-lib/http";
import { enqueueSnackbar } from "notistack";
import { doI18n } from "pankosmia-lib/i18n";
import NavigationWrapper from "../layout/Navigation/NavigationWrapper";
import { Box } from "@mui/system";
import jsonV1 from "../layout/jsonV1.json";

function App() {
  const [currentBurrito, setCurrentBurrito] = useState(null);
  const [modified, setModified] = useState(false);
  const { currentProjectRef } = useContext(currentProjectContext);
  const { i18nRef } = useContext(i18nContext);

  const [currentLayout, setCurrentLayout] = useState(jsonV1);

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
    async function currentProjetInit() {
      let indexEditor = jsonV1.layout.editor;
      let z = jsonV1.zones.find((z) => z.id === indexEditor);
      await postEmpty(`/api/app-state/current-project/${z.tiles[0].src}`);
    }
    currentProjetInit();
  }, []);
  useEffect(() => {
    async function getSummary() {
      console.log(currentProjectRef.current);
      let indexEditor = jsonV1.layout.editor;
      let z = jsonV1.zones.find((z) => z.id === indexEditor);
      console.log(z);
      if (
        currentProjectRef.current &&
        `${currentProjectRef.current.source}/${currentProjectRef.current.organization}/${currentProjectRef.current.project}` ===
          z.tiles[0].src
      ) {
        const projectPath = `${currentProjectRef.current.source}/${currentProjectRef.current.organization}/${currentProjectRef.current.project}`;
        const fullMetadataResponse = await getJson(
          `/api/burrito/metadata/summary/${projectPath}`,
        );
        if (fullMetadataResponse.ok) {
          const entry = fullMetadataResponse.json;
          setCurrentBurrito([projectPath, entry]);
        } else {
          enqueueSnackbar(
            `${doI18n("pages:core-contenthandler_juxta:error", i18nRef.current)}:  ${responsePost.error.reason} ${fullMetadataResponse.status}`,
            { variant: "error" },
          );
        }
      }
    }

    getSummary();
  }, [currentProjectRef.current]);
  console.log(currentBurrito);
  const metadata = currentBurrito && {
    local_path: currentBurrito[0],
    ...currentBurrito[1],
  };

  //setCurrentProject
  useEffect(() => {
    async function setCurrentProject() {
      const src = config.zones[config.layout.editor].tiles[0].src;
      await postEmpty(`/api/app-state/current-project/${src}`);
    }
    setCurrentProject();
  }, []);

  return (
    <Box sx={{ height: "100vh", display: "flex", flexDirection: "column" }}>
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
        />
      </Box>
    </Box>
  );
}

export default App;
