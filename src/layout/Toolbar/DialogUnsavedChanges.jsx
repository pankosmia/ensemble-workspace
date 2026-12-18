import { Typography } from "@mui/material";
import {
  PanBasicDialog,
  PanDialogActionsArray,
  i18nContext,
} from "pankosmia-rcl";
import { doI18n } from "pankosmia-lib/i18n";
import { useContext } from "react";

export default function DialogUnsavedChanges({ open, onClose, onConfirm }) {
  const { i18nRef } = useContext(i18nContext);
  return (
    <PanBasicDialog
      titleLabel={doI18n(
        "pages:ensemble-workspace:unsaved_changes_discard",
        i18nRef.current,
      )}
      isOpen={open}
      closeFn={onClose}
      actionsButtonArray={PanDialogActionsArray({
        actionLabel: doI18n(
          "pages:ensemble-workspace:abandon_button",
          i18nRef.current,
        ),
        closeFn: onClose,
        closeLabel: doI18n(
          "pages:ensemble-workspace:cancel_button",
          i18nRef.current,
        ),
        closeOnAction: false,
        actionFn: onConfirm,
      })}
    >
      <Typography variant="body1">
        {doI18n(
          "pages:ensemble-workspace:dialog_unsaved_changes",
          i18nRef.current,
        )}
      </Typography>
    </PanBasicDialog>
  );
}
