import { useContext, useState } from "react";
import { Box, IconButton, useTheme, useMediaQuery } from "@mui/material";
import {
  WrapperAppBar,
  netContext,
  debugContext,
  InternetWarningDialog,
} from "pankosmia-rcl";
import { postEmpty } from "pankosmia-lib/http";
import IconSetting from "../Icons/IconSetting";
import LayoutMenu from "./LayoutMenu";
import MoreMenu from "./MoreMenu";
import { useClients, useMenu, useProductName } from "./hooks";

export default function AdvancedAppBar({
  navigation,
  currentLayout,
  setCurrentLayout,
  metadataSummaries,
  modified = false, // unsaved changes in the editor
  savedWorkspaces, // from useSavedWorkspaces(), owned by App
  editorMissing,
}) {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const { enabledRef } = useContext(netContext);
  const { debugRef } = useContext(debugContext);

  const nameProduct = useProductName();
  const clients = useClients();
  const layoutMenu = useMenu();
  const moreMenu = useMenu();
  const [internetDialogOpen, setInternetDialogOpen] = useState(false);

  const hasClient = (id) => clients.some((c) => c.id === id);

  const goToClient = (id) => {
    const client = clients.find((c) => c.id === id);
    if (!client) return;
    moreMenu.close();
    window.location.href = client.url;
  };

  const toggleInternet = () => {
    moreMenu.close();
    if (enabledRef.current) {
      postEmpty("/api/net/disable", debugRef.current);
    } else {
      setInternetDialogOpen(true);
    }
  };

  return (
    <WrapperAppBar>
      {navigation}
      <Box
        sx={{
          display: "flex",
          gap: 1,
          alignItems: "center",
          marginInlineStart: "auto",
        }}
      >
        <LayoutMenu
          menu={layoutMenu}
          currentLayout={currentLayout}
          setCurrentLayout={setCurrentLayout}
          modified={modified}
          savedWorkspaces={savedWorkspaces}
          editorMissing={editorMissing}
          metadataSummaries={metadataSummaries}
        />

        {!isSmallScreen && (
          <IconButton
            color="inherit"
            onClick={() => goToClient("core-settings")}
          >
            <IconSetting />
          </IconButton>
        )}

        <MoreMenu
          menu={moreMenu}
          clients={clients}
          hasClient={hasClient}
          goToClient={goToClient}
          isSmallScreen={isSmallScreen}
          nameProduct={nameProduct}
          onToggleInternet={toggleInternet}
        />

        <InternetWarningDialog
          internetDialogOpen={internetDialogOpen}
          setInternetDialogOpen={setInternetDialogOpen}
        />
      </Box>
    </WrapperAppBar>
  );
}
