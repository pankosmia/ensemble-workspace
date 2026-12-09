import { Typography } from "@mui/material";
import { PanBasicDialog, PanDialogActionsArray } from "pankosmia-rcl";

export default function DialogCreateLocalProject({
  open,
  projectName,
  onClose,
  onConfirm,
  isLoading = false,
}) {
  return (
    <PanBasicDialog
      titleLabel="Create editable copy?"
      isOpen={open}
      closeFn={onClose}
      actionsButtonArray={PanDialogActionsArray({
        actionLabel: "Create",
        closeFn: onClose,
        closeLabel: "Cancel",
        closeOnAction: false,
        isDisabled: isLoading,
        actionFn: onConfirm,
      })}
    >
      <Typography variant="body1">
        {`${projectName} will be duplicated as a local project you can edit.`}
      </Typography>
    </PanBasicDialog>
  );
}
