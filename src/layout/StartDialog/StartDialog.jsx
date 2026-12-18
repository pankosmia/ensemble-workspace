import { useContext } from "react";
import { Box, Typography } from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import {
  i18nContext,
  PanBasicDialog,
  PanDialogActionsArray,
} from "pankosmia-rcl";

/**
 * Welcome dialog, shown on a fresh install when the workspace opens.
 * Controlled: the parent decides when it shows (e.g. once, then remembers it).
 *
 * @param {boolean} open
 * @param {() => void} onClose
 * @param {string} nameProduct  product name, replaces {app_name} in the texts
 */
export default function StartDialog({ open, onClose, nameProduct = "" }) {
  const { i18nRef } = useContext(i18nContext);
  const t = (key) =>
    doI18n(`pages:ensemble-workspace:${key}`, i18nRef.current).replace(
      "{app_name}",
      nameProduct,
    );

  // a bold lead line, then its paragraph
  const section = (titleKey, textKey) => (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: "bold" }}>
        {t(titleKey)}
      </Typography>
      <Typography variant="body2">{t(textKey)}</Typography>
    </Box>
  );

  return (
    <PanBasicDialog
      titleLabel={t("start_title")}
      isOpen={open}
      closeFn={onClose}
      actionsButtonArray={PanDialogActionsArray({
        onlyCloseButton: true,
        closeFn: onClose,
        closeLabel: t("close"),
      })}
    >
      {/* design: 552px wide, height hugs the text */}
      <Box
        sx={{
          width: 552,
          maxWidth: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {section("start_offline_title", "start_offline_text")}
        {section("start_workspace_title", "start_workspace_text")}
      </Box>
    </PanBasicDialog>
  );
}
