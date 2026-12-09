import { useContext, useState } from "react";
import { enqueueSnackbar } from "notistack";
import { postEmpty } from "pankosmia-lib/http";
import { doI18n } from "pankosmia-lib/i18n";
import { debugContext, i18nContext } from "pankosmia-rcl";

export default function useEditableLocalProject({
  metadata,
  editing,
  localCopyPath,
  summaries,
  onSelectSource,
  onEdit,
  onMetadataSaved,
}) {
  const { debugRef } = useContext(debugContext);
  const { i18nRef } = useContext(i18nContext);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const getExistingLocalPath = () => {
    const projectName = metadata?.local_path?.split("/")[2];
    return (
      localCopyPath ??
      (projectName && summaries?.[`_local_/_local_/${projectName}`]
        ? `_local_/_local_/${projectName}`
        : undefined)
    );
  };

  const enableEditing = async (localPath) => {
    const response = await postEmpty(
      `/api/app-state/current-project/${localPath}`,
      debugRef.current,
    );
    if (!response.ok) {
      throw new Error(`Could not set the local project (${response.status}).`);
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
      setDialogOpen(true);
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
    setIsCreating(true);
    let incompleteCopyPath;

    try {
      const sourcePath = metadata?.local_path;
      const projectName = sourcePath?.split("/")[2];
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

      if (!(await onMetadataSaved(localPath))) {
        throw new Error("Could not load the local copy metadata.");
      }
      incompleteCopyPath = undefined;

      await enableEditing(localPath);
      setDialogOpen(false);
    } catch (error) {
      if (incompleteCopyPath) {
        try {
          const response = await postEmpty(
            `/api/git/delete/${incompleteCopyPath}`,
            debugRef.current,
          );
          if (!response.ok) {
            console.error(
              "Could not remove the incomplete local copy:",
              response.status,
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
      setIsCreating(false);
    }
  };

  const closeDialog = () => {
    if (!isCreating) setDialogOpen(false);
  };

  return {
    dialogOpen,
    isCreating,
    handleEdit,
    createLocalProject,
    closeDialog,
  };
}
