import { useContext } from "react";
import { DialogContentText } from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import {
  i18nContext,
  PanBasicDialog,
  PanDialogActionsArray,
} from "pankosmia-rcl";

/**
 * "Workspace cannot be opened": the editor's project is missing.
 *  - canCancel = false (the app opened on a broken workspace):
 *    "Start new" only; Escape and the backdrop do nothing.
 *  - canCancel = true (a saved broken workspace was picked):
 *    "Cancel" keeps the current workspace, "Start new" goes on.
 */
export default function BrokenWorkspaceDialog({
  open,
  canCancel = false,
  onCancel,
  onStartNew,
}) {
  const { i18nRef } = useContext(i18nContext);
  const t = (key) => doI18n(`pages:ensemble-workspace:${key}`, i18nRef.current);

  return (
    <PanBasicDialog
      titleLabel={t("broken_workspace_title")}
      isOpen={open}
      closeFn={canCancel ? onCancel : () => {}}
      actionsButtonArray={
        canCancel
          ? PanDialogActionsArray({
              closeFn: onCancel,
              closeLabel: doI18n(
                "library:pankosmia-rcl:cancel",
                i18nRef.current,
              ),
              actionFn: onStartNew,
              actionLabel: t("start_new"),
              closeOnAction: false, // onStartNew moves on to the next dialog
            })
          : PanDialogActionsArray({
              // the only button: use the always-rendered close slot
              closeFn: onStartNew,
              closeLabel: t("start_new"),
              onlyCloseButton: true,
            })
      }
    >
      <DialogContentText>{t("broken_workspace_text")}</DialogContentText>
    </PanBasicDialog>
  );
}
