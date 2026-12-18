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
  modified = false, // the current editor has unsaved changes
}) {
  const { debugRef } = useContext(debugContext);
  const { i18nRef } = useContext(i18nContext);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [unsavedDialogOpen, setUnsavedDialogOpen] = useState(false);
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

  const startEditing = async () => {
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

  const handleEdit = async () => {
    if (editing) {
      return;
    }
    if (modified) {
      setUnsavedDialogOpen(true);
      return;
    }
    await startEditing();
  };

  const confirmDiscardChanges = async () => {
    setUnsavedDialogOpen(false);
    await startEditing();
  };

  const closeUnsavedDialog = () => setUnsavedDialogOpen(false);

  const createLocalProject = async () => {
    const repo_path = metadata?.local_path;
    if (!repo_path) {
      enqueueSnackbar(
        doI18n("pages:content:could_not_copy_repo", i18nRef.current),
        { variant: "error" },
      );
      return;
    }
    setIsCreating(true);
    try {
      const copyRepoPath = `_local_/_local_/${repo_path.split("/")[2]}`;
      const copyUrl = `/api/git/copy/${repo_path}?target_path=${copyRepoPath}&add_ignore`;
      const copyResponse = await postEmpty(copyUrl, debugRef.current);
      if (copyResponse.ok) {
        let remote = repo_path.split("/").find((e) => e === "_sideloaded_")
          ? "sideloaded"
          : "downloaded";
        // Set up remote for copy (pulls from downloaded) - assume there's no 'downloaded' remote
        const addUrl = `/api/git/remote/add/${copyRepoPath}?remote_name=${remote}&remote_url=${repo_path}`;
        const addResponse = await postEmpty(addUrl, debugRef.current);
        if (!addResponse.ok) {
          enqueueSnackbar(
            doI18n("pages:content:could_not_add_remote_repo", i18nRef.current),
            {
              variant: "error",
            },
          );
          return;
        }
        const updatesPath = `_local_/_updates_/${repo_path.split("/")[2]}`;
        const addUrl2 = `/api/git/remote/add/${copyRepoPath}?remote_name=updates&remote_url=${updatesPath}`;
        const addResponse2 = await postEmpty(addUrl2, debugRef.current);
        if (!addResponse2.ok) {
          enqueueSnackbar(
            doI18n("pages:content:could_not_add_remote_repo", i18nRef.current) +
              "2",
            {
              variant: "error",
            },
          );
          return;
        }
        const summaryLoaded = await onMetadataSaved(copyRepoPath);
        if (!summaryLoaded) {
          throw new Error("Could not load the local copy metadata.");
        }

        await enableEditing(copyRepoPath);
        setDialogOpen(false);
        enqueueSnackbar(doI18n("pages:content:repo_copied", i18nRef.current), {
          variant: "success",
        });
      } else {
        enqueueSnackbar(
          `${doI18n("pages:content:could_not_copy_repo", i18nRef.current)}: ${JSON.parse(copyResponse?.error).reason}`,
          {
            variant: "error",
          },
        );
      }
    } catch (error) {
      console.error("Could not create or edit the local project:", error);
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
    unsavedDialogOpen,
    confirmDiscardChanges,
    closeUnsavedDialog,
  };
}
