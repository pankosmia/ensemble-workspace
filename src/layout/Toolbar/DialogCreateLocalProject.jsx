import { Typography } from "@mui/material";
import {
  PanBasicDialog,
  PanDialogActionsArray,
  i18nContext,
} from "pankosmia-rcl";
import { doI18n } from "pankosmia-lib/i18n";
import { useContext } from "react";

export default function DialogCreateLocalProject({
  open,
  projectName,
  onClose,
  onConfirm,
  isLoading = false,
}) {
  const { i18nRef } = useContext(i18nContext);
  return (
    <PanBasicDialog
      titleLabel={doI18n(
        "pages:ensemble-workspace:create_editable_copy",
        i18nRef.current,
      )}
      isOpen={open}
      closeFn={onClose}
      actionsButtonArray={PanDialogActionsArray({
        actionLabel: doI18n(
          "pages:ensemble-workspace:create_editable_copy_title",
          i18nRef.current,
        ),
        closeFn: onClose,
        closeLabel: doI18n("pages:ensemble-workspace:cancel", i18nRef.current),
        closeOnAction: false,
        isDisabled: isLoading,
        actionFn: onConfirm,
      })}
    >
      <Typography variant="body1">
        {doI18n(
          "pages:ensemble-workspace:duplicate_project",
          i18nRef.current,
        ).replace("{document_name}", projectName)}
      </Typography>
    </PanBasicDialog>
  );
}
