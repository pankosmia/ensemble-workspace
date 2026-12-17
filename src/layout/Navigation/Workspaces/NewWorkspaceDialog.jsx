import { useContext } from "react";
import { DialogContentText } from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import {
  i18nContext,
  PanBasicDialog,
  PanDialogActionsArray,
} from "pankosmia-rcl";

export default function NewWorkspaceDialog({ open, onClose, onStart }) {
  const { i18nRef } = useContext(i18nContext);
  const t = (key) => doI18n(`pages:ensemble-workspace:${key}`, i18nRef.current);

  return (
    <PanBasicDialog
      titleLabel={t("new_workspace_title")}
      isOpen={open}
      closeFn={onClose}
      actionsButtonArray={PanDialogActionsArray({
        actionFn: onStart,
        actionLabel: t("start"),
        closeFn: onClose,
        closeLabel: doI18n("library:pankosmia-rcl:cancel", i18nRef.current),
        closeOnAction: false, // as before: the parent decides what onStart closes
      })}
    >
      <DialogContentText>{t("new_workspace_text")}</DialogContentText>
    </PanBasicDialog>
  );
}
