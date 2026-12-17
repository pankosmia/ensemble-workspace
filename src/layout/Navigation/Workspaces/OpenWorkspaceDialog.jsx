import { useContext, useState } from "react";
import { Box, CircularProgress, DialogContentText, List } from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import {
  i18nContext,
  PanBasicDialog,
  PanDialogActionsArray,
} from "pankosmia-rcl";
import WorkspaceListItem from "./WorkspaceListItem";
import { workspaceLabel } from "./workspaces";

export default function OpenWorkspaceDialog({
  open,
  onClose,
  workspaces,
  currentWorkspaceId = null, // the open workspace is highlighted
  loaded = true, // false while the saved workspaces are being fetched
  onOpen,
  onDelete,
  metadataSummaries,
}) {
  const { i18nRef } = useContext(i18nContext);
  const t = (key) => doI18n(`pages:ensemble-workspace:${key}`, i18nRef.current);
  const cancel = doI18n("library:pankosmia-rcl:cancel", i18nRef.current);

  // workspace waiting for delete confirmation
  const [toDelete, setToDelete] = useState(null);
  const closeDelete = () => setToDelete(null);
  const label = (ws) =>
    workspaceLabel(ws, { one: t("resource"), many: t("resources") });

  return (
    <>
      <PanBasicDialog
        titleLabel={t("open_workspace")}
        isOpen={open}
        closeFn={onClose}
        dividers={true}
        actionsButtonArray={PanDialogActionsArray({
          closeFn: onClose,
          closeLabel: cancel,
          onlyCloseButton: true,
        })}
      >
        {!loaded ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
            <CircularProgress size={24} />
          </Box>
        ) : workspaces.length ? (
          <List>
            {workspaces.map((ws) => (
              <WorkspaceListItem
                summaries={metadataSummaries}
                key={ws.id}
                label={label(ws)}
                layout={ws.layout}
                selected={ws.id === currentWorkspaceId}
                onClick={() => onOpen(ws)}
                onDelete={() => setToDelete(ws)}
                deleteLabel={t("delete")}
              />
            ))}
          </List>
        ) : (
          <DialogContentText>{t("no_saved_workspace")}</DialogContentText>
        )}
      </PanBasicDialog>

      <PanBasicDialog
        titleLabel={t("delete_workspace_title")}
        isOpen={Boolean(toDelete)}
        closeFn={closeDelete}
        actionsButtonArray={PanDialogActionsArray({
          // guard: Enter can still fire during the closing transition
          actionFn: () => toDelete && onDelete(toDelete.id),
          actionLabel: t("delete"),
          closeFn: closeDelete, // closeOnAction (default) clears toDelete
          closeLabel: cancel,
        })}
      >
        <DialogContentText>{t("delete_workspace_text")}</DialogContentText>
        {toDelete && (
          <List dense>
            <WorkspaceListItem
              summaries={metadataSummaries}
              label={label(toDelete)}
              layout={toDelete.layout}
            />
          </List>
        )}
      </PanBasicDialog>
    </>
  );
}
