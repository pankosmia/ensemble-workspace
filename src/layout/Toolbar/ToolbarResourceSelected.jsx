import { EditButton } from "./Icons/EditButton";
import ArrowMenu from "./Icons/ArrowMenu";
import { SaveButton, SaveButtonError } from "./Icons/SaveButton";
import { Box, Toolbar, Tooltip, Typography, useTheme } from "@mui/material";
import PrintButton from "./Icons/PrintButton";
import ExportButton from "./Icons/ExportButton";
import VersionManagerButton from "./Icons/VersionManagerButton";
import AboutButton from "./Icons/AboutButton";
import BookButton from "./Icons/BookButton";
import { useState, useEffect, useRef } from "react";
import {
  useClients,
  useClientInterfaces,
  useGitRemotes,
} from "../Navigation/AppBar/hooks";
import ResponsiveToolbarGroups from "./ResponsiveToolbarGroups";
import {
  getResourceSourcePaths,
  isLocalResourcePath,
} from "./getResourceSourcePaths";
import DialogCreateLocalProject from "./DialogCreateLocalProject";
import DialogUnsavedChanges from "./DialogUnsavedChanges";
import useEditableLocalProject from "./useEditableLocalProject";
import RemoveTileButton from "./RemoveTileButton";

export default function ToolbarResourceSelected({
  modified,
  setModified,
  metadata,
  active,
  editing,
  onEdit,
  onMetadataSaved,
  summaries,
  onSelectSource,
  unsavedChanges = false, // from the editor (via PanWorkspaceTileFrame)
  onSave, // () => Promise<boolean>; undefined for viewer tiles
  // Loaded once by the zone and passed down, so the toolbar is complete on its
  // first render (no buttons popping in → no jitter). When they are not passed,
  // the toolbar falls back to loading them itself, as before.
  clients: clientsProp,
  clientInterfaces: clientInterfacesProp,
  EditorMuncher,
  onRemove,
}) {
  const theme = useTheme();
  const title = metadata?.name ? (
    metadata?.name
  ) : (
    <>
      <Typography
        component="span"
        sx={{ color: "warning.main", display: "inline" }}
      >
        {"\u26A0"}
      </Typography>{" "}
      {metadata?.local_path?.split("/")[2]?.toUpperCase() ?? ""}
    </>
  );
  const fetchedClients = useClients();
  const fetchedClientInterfaces = useClientInterfaces();
  const clients = clientsProp ?? fetchedClients ?? [];
  const clientInterfaces = clientInterfacesProp ?? fetchedClientInterfaces;
  const gitRemotes = useGitRemotes(metadata?.local_path);
  const hasVersionManager = clients.find(
    (c) => c.id === "core-contenthandler_version_manager",
  );
  const hasLocalPath = isLocalResourcePath(metadata?.local_path);
  const downloadedRemote = gitRemotes.find(
    (r) => r.name === "downloaded" || r.name === "sideloaded",
  );
  const { downloadedPath, localCopyPath } = getResourceSourcePaths({
    metadata,
    summaries,
    downloadedRemoteUrl: downloadedRemote?.url,
    hasLocalPath,
  });
  const showVersionManager = hasVersionManager && hasLocalPath;
  const [isTruncated, setIsTruncated] = useState(false);
  const [openAbout, setOpenAbout] = useState(false);
  const [openMenuBook, setOpenMenuBook] = useState(false);
  const [openExportMenu, setOpenExportMenu] = useState(false);
  const [openPreviewText, setOpenPreviewText] = useState(false);
  const flavorPrintButton = metadata?.flavor === "textTranslation";

  useEffect(() => {
    setOpenMenuBook(false);
  }, [metadata?.local_path, metadata?.flavor]);

  const {
    dialogOpen,
    isCreating,
    handleEdit,
    createLocalProject,
    closeDialog,
    unsavedDialogOpen,
    confirmDiscardChanges,
    closeUnsavedDialog,
  } = useEditableLocalProject({
    metadata,
    editing,
    localCopyPath,
    summaries,
    onSelectSource,
    onEdit,
    onMetadataSaved,
    modified,
  });

  const bookOptions = Object.entries(clientInterfaces ?? {}).flatMap(
    ([clientId, categoryValue]) =>
      Object.entries(categoryValue?.endpoints || {})
        .filter(
          ([endpointKey]) =>
            endpointKey === metadata?.flavor || endpointKey === "all",
        )
        .flatMap(([, endpointValue]) =>
          ["delete_book", "import_book", "new_book"].flatMap((action) =>
            (Array.isArray(endpointValue?.[action])
              ? endpointValue[action]
              : []
            ).map((item) => ({ ...item, clientId })),
          ),
        ),
  );

  const groups = [
    {
      key: "edit",
      divider: false,
      width: 86,
      nodes: [
        <EditButton
          key="edit"
          editing={editing}
          onEdit={handleEdit}
          metadata={metadata}
          EditorMuncher={EditorMuncher}
        />,
        <ArrowMenu
          key="arrow"
          editing={editing}
          selected={hasLocalPath ? "local" : "downloaded"}
          downloadedPath={downloadedPath}
          localPath={localCopyPath}
          metadata={metadata}
          isSelectable={(path) => (summaries?.[path] ? path : null)}
          onSelect={onSelectSource}
        />,
        <SaveButton
          key="save"
          unsavedChanges={unsavedChanges}
          onClick={onSave}
          disabled={!onSave || !unsavedChanges}
        />,
      ],
    },
    {
      key: "export",
      divider: true,
      width: 52 + (flavorPrintButton ? 34 : 0) + (showVersionManager ? 34 : 0),
      nodes: [
        flavorPrintButton && (
          <PrintButton
            key="print"
            open={openPreviewText}
            setOpenModalPreviewText={setOpenPreviewText}
            metadata={metadata}
          />
        ),
        <ExportButton
          key="export"
          repoPath={metadata?.local_path}
          flavor={metadata?.flavor}
          open={openExportMenu}
          close={() => setOpenExportMenu(false)}
          onClick={() => setOpenExportMenu(true)}
        />,
        showVersionManager && (
          <VersionManagerButton
            metadata={metadata}
            key="version"
            onClick={() =>
              (window.location.href = `${hasVersionManager.url}#/versionManager/?repoPath=${metadata.local_path}`)
            }
          />
        ),
      ],
    },
    bookOptions.length > 0 && {
      key: "book",
      divider: true,
      width: 52,
      nodes: [
        <BookButton
          key="book"
          open={openMenuBook}
          close={() => setOpenMenuBook(false)}
          onClick={() => setOpenMenuBook(true)}
          repoPath={metadata?.local_path}
          bookOptions={bookOptions}
        />,
      ],
    },
    {
      key: "about",
      divider: true,
      width: 52,
      nodes: [
        <AboutButton
          key="about"
          metadata={metadata}
          onMetadataSaved={onMetadataSaved}
          open={openAbout}
          close={() => setOpenAbout(false)}
          onClick={() => setOpenAbout(true)}
        />,
      ],
    },
  ].filter(Boolean);

  return (
    <Box
      sx={{
        height: 60,
        display: "flex",
        minWidth: 0,
      }}
    >
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          height: 60,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Toolbar
          disableGutters
          sx={{
            height: 20,
            minHeight: "20px !important",
            backgroundColor: theme.palette.grey[200],
            justifyContent: "center",
          }}
        >
          <Tooltip title={isTruncated && title}>
            <Typography
              variant="caption"
              sx={{
                display: "block",
                maxWidth: "100%",
                textAlign: "center",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
              onMouseEnter={(e) =>
                setIsTruncated(
                  e.currentTarget.scrollWidth > e.currentTarget.clientWidth,
                )
              }
            >
              {title}
            </Typography>
          </Tooltip>
        </Toolbar>
        <ResponsiveToolbarGroups groups={groups} active={active} />
        {!active && modified && (
          <Toolbar
            disableGutters
            sx={{
              height: 40,
              minHeight: "40px !important",
              backgroundColor: theme.palette.grey[200],
              px: 1,
              gap: "2px",
            }}
          >
            <SaveButtonError />
          </Toolbar>
        )}
      </Box>
      {onRemove && (
        <Box
          sx={{
            width: 40,
            height: 60,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.palette.grey[200],
          }}
        >
          <RemoveTileButton onRemove={onRemove} editing={editing} />
        </Box>
      )}
      <DialogCreateLocalProject
        open={dialogOpen}
        projectName={metadata?.name ?? metadata?.local_path}
        onClose={closeDialog}
        onConfirm={createLocalProject}
        isLoading={isCreating}
      />
      <DialogUnsavedChanges
        open={unsavedDialogOpen}
        onClose={closeUnsavedDialog}
        onConfirm={confirmDiscardChanges}
      />
    </Box>
  );
}
