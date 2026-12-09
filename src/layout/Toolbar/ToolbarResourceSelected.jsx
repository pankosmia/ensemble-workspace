import { EditButton } from "./Icons/EditButton";
import ArrowMenu from "./Icons/ArrowMenu";
import { SaveButton, SaveButtonError } from "./Icons/SaveButton";
import { Box, Toolbar, Tooltip, Typography, useTheme } from "@mui/material";
import PrintButton from "./Icons/PrintButton";
import ExportButton from "./Icons/ExportButton";
import VersionManagerButton from "./Icons/VersionManagerButton";
import AboutButton from "./Icons/AboutButton";
import BookButton from "./Icons/BookButton";
import { useState, useEffect, useContext } from "react";
import { enqueueSnackbar } from "notistack";
import { postEmpty } from "pankosmia-lib/http";
import { doI18n } from "pankosmia-lib/i18n";
import { debugContext, i18nContext } from "pankosmia-rcl";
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

export default function ToolbarResourceSelected({
  metadata,
  active,
  editing,
  onEdit,
  isEditorTile,
  onMetadataSaved,
  summaries,
  onSelectSource,
}) {
  const theme = useTheme();
  const { debugRef } = useContext(debugContext);
  const { i18nRef } = useContext(i18nContext);
  const [unsavedChanges, setUnsavedChanges] = useState(true);
  const title = metadata?.name;
  const clients = useClients();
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
  const [createLocalProjectOpen, setCreateLocalProjectOpen] = useState(false);
  const [creatingLocalProject, setCreatingLocalProject] = useState(false);
  const flavorPrintButton = metadata?.flavor === "textTranslation";

  useEffect(() => {
    setOpenMenuBook(false);
  }, [metadata?.local_path, metadata?.flavor]);

  const getExistingLocalPath = () => {
    const projectName = metadata?.local_path?.split("/").at(-1);
    return (
      localCopyPath ??
      (projectName && summaries?.[`_local_/_local_/${projectName}`]
        ? `_local_/_local_/${projectName}`
        : undefined)
    );
  };

  const enableEditing = async (localPath) => {
    const currentProjectResponse = await postEmpty(
      `/api/app-state/current-project/${localPath}`,
      debugRef.current,
    );
    if (!currentProjectResponse.ok) {
      throw new Error(
        `Could not set the local project (${currentProjectResponse.status}).`,
      );
    }

    if (localPath !== metadata?.local_path) onSelectSource(localPath);
    onEdit();
  };

  const handleEdit = async () => {
    if (editing) {
      onEdit();
      return;
    }

    const localPath = getExistingLocalPath();
    if (!localPath) {
      setCreateLocalProjectOpen(true);
      return;
    }

    try {
      await enableEditing(localPath);
    } catch (error) {
      console.error("Could not enable editing for this resource:", error);
      enqueueSnackbar(
        `${doI18n("pages:content:could_not_copy_repo", i18nRef.current)}: ${error instanceof Error ? error.message : String(error)}`,
        { variant: "error" },
      );
    }
  };

  const createLocalProject = async () => {
    setCreatingLocalProject(true);
    let incompleteCopyPath;
    try {
      const sourcePath = metadata?.local_path;
      const projectName = sourcePath?.split("/").at(-1);
      if (!sourcePath || !projectName) {
        throw new Error("Cannot determine the resource path to copy.");
      }

      const localPath = `_local_/_local_/${projectName}`;
      const copyResponse = await postEmpty(
        `/api/git/copy/${sourcePath}?target_path=${encodeURIComponent(localPath)}&add_ignore`,
        debugRef.current,
      );
      if (!copyResponse.ok) {
        throw new Error(
          `Could not create a local copy (${copyResponse.status}).`,
        );
      }
      incompleteCopyPath = localPath;

      const downloadRemote = sourcePath.split("/").includes("_sideloaded_")
        ? "sideloaded"
        : "downloaded";
      const remoteResponse = await postEmpty(
        `/api/git/remote/add/${localPath}?remote_name=${downloadRemote}&remote_url=${encodeURIComponent(sourcePath)}`,
        debugRef.current,
      );
      if (!remoteResponse.ok) {
        throw new Error(
          `Could not configure the local copy remote (${remoteResponse.status}).`,
        );
      }

      const updatesPath = `_local_/_updates_/${projectName}`;
      const updatesResponse = await postEmpty(
        `/api/git/remote/add/${localPath}?remote_name=updates&remote_url=${encodeURIComponent(updatesPath)}`,
        debugRef.current,
      );
      if (!updatesResponse.ok) {
        throw new Error(
          `Could not configure the updates remote (${updatesResponse.status}).`,
        );
      }

      const summaryLoaded = await onMetadataSaved(localPath);
      if (!summaryLoaded) {
        throw new Error("Could not load the local copy metadata.");
      }
      incompleteCopyPath = undefined;

      await enableEditing(localPath);
      setCreateLocalProjectOpen(false);
    } catch (error) {
      if (incompleteCopyPath) {
        try {
          const cleanupResponse = await postEmpty(
            `/api/git/delete/${incompleteCopyPath}`,
            debugRef.current,
          );
          if (!cleanupResponse.ok) {
            console.error(
              "Could not remove the incomplete local copy:",
              cleanupResponse.status,
            );
          }
        } catch (cleanupError) {
          console.error(
            "Could not remove the incomplete local copy:",
            cleanupError,
          );
        }
      }
      console.error("Could not create an editable local project:", error);
      enqueueSnackbar(
        `${doI18n("pages:content:could_not_copy_repo", i18nRef.current)}: ${error instanceof Error ? error.message : String(error)}`,
        { variant: "error" },
      );
    } finally {
      setCreatingLocalProject(false);
    }
  };

  const clientInterfaces = useClientInterfaces();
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
          disabled={!isEditorTile}
        />,
        <ArrowMenu
          key="arrow"
          editing={editing}
          selected={hasLocalPath ? "local" : "downloaded"}
          downloadedPath={downloadedPath}
          localPath={localCopyPath}
          isSelectable={(path) => (summaries?.[path] ? path : null)}
          onSelect={onSelectSource}
        />,
        <SaveButton key="save" unsavedChanges={unsavedChanges} />,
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
      <DialogCreateLocalProject
        open={createLocalProjectOpen}
        projectName={metadata?.name ?? metadata?.local_path}
        onClose={() => {
          if (!creatingLocalProject) setCreateLocalProjectOpen(false);
        }}
        onConfirm={createLocalProject}
        isLoading={creatingLocalProject}
      />
      {!active && unsavedChanges && (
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
  );
}
