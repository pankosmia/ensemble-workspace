import { useContext, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
} from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext } from "pankosmia-rcl";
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
}) {
  const { i18nRef } = useContext(i18nContext);
  const t = (key) => doI18n(`pages:ensemble-workspace:${key}`, i18nRef.current);
  const cancel = doI18n("library:pankosmia-rcl:cancel", i18nRef.current);

  // workspace waiting for delete confirmation
  const [toDelete, setToDelete] = useState(null);
  const label = (ws) =>
    workspaceLabel(ws, { one: t("resource"), many: t("resources") });

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>{t("open_workspace")}</DialogTitle>
        <DialogContent sx={{ px: 1 }}>
          {!loaded ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
              <CircularProgress size={24} />
            </Box>
          ) : workspaces.length ? (
            <List dense>
              {workspaces.map((ws) => (
                <WorkspaceListItem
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
            <DialogContentText sx={{ px: 2 }}>
              {t("no_saved_workspace")}
            </DialogContentText>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{cancel}</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>{t("delete_workspace_title")}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t("delete_workspace_text")}</DialogContentText>
          {toDelete && (
            <List dense>
              <WorkspaceListItem
                label={label(toDelete)}
                layout={toDelete.layout}
              />
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setToDelete(null)}>{cancel}</Button>
          <Button
            onClick={() => {
              onDelete(toDelete.id);
              setToDelete(null);
            }}
          >
            {t("delete")}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
