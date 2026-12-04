import { IconButton, Tooltip } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext } from "pankosmia-rcl";
import { useContext } from "react";
import {
  PanRepoInfo,
  PanAdvancedDialog,
  PanDialogActionsArray,
} from "pankosmia-rcl";
export default function AboutButton({
  onClick,
  open,
  close,
  metadata,
  onMetadataSaved,
}) {
  const { i18nRef } = useContext(i18nContext);

  const repoSummary = useMemo(() => metadata, [open, metadata?.local_path]);

  return (
    <>
      <Tooltip
        title={doI18n("pages:ensemble-workspace:about_button", i18nRef.current)}
      >
        <IconButton
          sx={{
            padding: "4px",
            borderRadius: "4px",
          }}
          onClick={onClick}
        >
          <InfoOutlinedIcon />
        </IconButton>
      </Tooltip>
      <PanAdvancedDialog
        titleLabel={metadata?.name}
        isOpen={open}
        closeFn={close}
        actionsButtonArray={PanDialogActionsArray({
          onlyCloseButton: true,
          closeFn: close,
          closeLabel: doI18n("pages:ensemble-workspace:close", i18nRef.current),
        })}
      >
        <PanRepoInfo
          defaultEditMode={false}
          repoSummary={metadata}
          onSaved={(updated) => onMetadataSaved?.(updated)}
        />
      </PanAdvancedDialog>
    </>
  );
}
