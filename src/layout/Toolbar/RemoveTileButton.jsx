import { useContext } from "react";
import { IconButton, Tooltip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext } from "pankosmia-rcl";

/**
 * Small X button that removes a tile from its zone.
 * Shared by ToolbarResourceSelected and ToolbarResourceNotSelected.
 *
 * `data-no-select`: the tile frame and the zone select on pointerdown (capture).
 * Selecting swaps NotSelected → Selected toolbar, which unmounts this button
 * between pointerdown and pointerup, so the click never fires. Both handlers
 * skip pointerdowns coming from an element carrying this attribute.
 */
export default function RemoveTileButton({ onRemove, sx, editing }) {
  const { i18nRef } = useContext(i18nContext);
  const label = editing
    ? doI18n("pages:ensemble-workspace:editing-tile", i18nRef.current)
    : doI18n("pages:ensemble-workspace:remove-tile", i18nRef.current);
  return (
    <Tooltip title={label}>
      <span style={{ display: "block", width: "100%", height: "100%" }}>
        <IconButton
          size="small"
          aria-label={label}
          data-no-select
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          sx={{ width: "100%", height: "100%", p: 0, borderRadius: 0, ...sx }}
          disabled={editing}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </span>
    </Tooltip>
  );
}
