import { useContext, useMemo } from "react";
import { DialogContentText, List } from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import {
  i18nContext,
  PanBasicDialog,
  PanDialogActionsArray,
} from "pankosmia-rcl";
import WorkspaceListItem from "./WorkspaceListItem";
import {
  describeLayout,
  newWorkspaceId,
  useResourceNames,
  workspaceLabel,
} from "./workspaces";

/**
 * Save the current layout as a workspace.
 * No workspace open → "Save workspace" (new UUID);
 * a saved workspace is open → "Update existing workspace?" (same UUID).
 */
export default function SaveWorkspaceDialog({
  open,
  onClose,
  currentLayout,
  workspaces,
  currentWorkspaceId = null, // id of the open workspace, or null
  loaded = true, // false while the saved workspaces are being fetched
  onSave,
  metadataSummaries,
}) {
  const { i18nRef } = useContext(i18nContext);
  const t = (key) => doI18n(`pages:ensemble-workspace:${key}`, i18nRef.current);

  const { editor, resources } = useMemo(
    () => describeLayout(currentLayout),
    [currentLayout],
  );
  const srcs = useMemo(
    () => [editor, ...resources].filter(Boolean),
    [editor, resources],
  );
  const { names, ready } = useResourceNames(srcs, open);

  // the open workspace, if it is still saved (it may have been deleted)
  const current = workspaces.find((w) => w.id === currentWorkspaceId);
  const exists = Boolean(current);
  const label = ready
    ? workspaceLabel(
        { editor, resources, names },
        { one: t("resource"), many: t("resources") },
      )
    : "…";

  const handleSave = () =>
    onSave({
      // update the open workspace, or create a new one
      id: current?.id ?? newWorkspaceId(),
      createdAt: current?.createdAt ?? new Date().toISOString(),
      editor,
      resources,
      names,
      layout: currentLayout,
      updatedAt: new Date().toISOString(),
    });

  return (
    <PanBasicDialog
      titleLabel={exists ? t("update_workspace_title") : t("save_workspace")}
      isOpen={open}
      closeFn={onClose}
      actionsButtonArray={PanDialogActionsArray({
        actionFn: handleSave,
        actionLabel: exists ? t("update") : t("save"),
        closeFn: onClose,
        closeLabel: doI18n("library:pankosmia-rcl:cancel", i18nRef.current),
        // wait for the saved list: it decides between Save and Update
        isDisabled: !ready || !loaded || srcs.length === 0,
        closeOnAction: false, // as before: the parent closes after onSave
      })}
    >
      {exists && (
        <DialogContentText>{t("update_workspace_text")}</DialogContentText>
      )}
      <List dense>
        <WorkspaceListItem
          label={label}
          layout={currentLayout}
          summaries={metadataSummaries}
        />
      </List>
    </PanBasicDialog>
  );
}
