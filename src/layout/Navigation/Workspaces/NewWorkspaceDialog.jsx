import { useContext } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext } from "pankosmia-rcl";

export default function NewWorkspaceDialog({ open, onClose, onStart }) {
  const { i18nRef } = useContext(i18nContext);
  const t = (key) => doI18n(`pages:ensemble-workspace:${key}`, i18nRef.current);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{t("new_workspace_title")}</DialogTitle>
      <DialogContent>
        <DialogContentText>{t("new_workspace_text")}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          {doI18n("library:pankosmia-rcl:cancel", i18nRef.current)}
        </Button>
        <Button onClick={onStart}>{t("start")}</Button>
      </DialogActions>
    </Dialog>
  );
}
