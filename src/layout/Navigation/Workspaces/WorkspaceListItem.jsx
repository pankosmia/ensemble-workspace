import { useContext, useMemo } from "react";
import {
  Box,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  Typography,
} from "@mui/material";
import ViewQuiltOutlinedIcon from "@mui/icons-material/ViewQuiltOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { i18nContext, PanPillTypography } from "pankosmia-rcl";
import { doI18n } from "pankosmia-lib/i18n";
import { findLayoutIcon } from "../AddToWorkspace/Layout/LayoutSelectionUtils";

/**
 * Resource paths of a workspace, editor first, each once.
 * The editor is the first tile of the editor zone (same rule as App);
 * the other tiles follow zone by zone, in each zone's tab order.
 */
function workspaceResources(layout) {
  const zones = layout?.zones ?? [];
  const editorZone = zones.find((z) => z.id === layout?.layout?.editor);
  const srcs = [];
  const add = (src) => src && !srcs.includes(src) && srcs.push(src);

  add(editorZone?.tiles[0]?.src);
  for (const zone of zones) {
    const byId = new Map(zone.tiles.map((t) => [t.id, t]));
    const order = zone.order ?? zone.tiles.map((t) => t.id);
    order.forEach((id) => add(byId.get(id)?.src));
    zone.tiles.forEach((t) => add(t.src)); // tiles missing from `order`
  }
  return srcs;
}

/**
 * One workspace row, styled like PanListTable:
 *   [layout icon]  PSLE +3 (Scripture)               [delete]
 *                  Pain Sur Les Eaux, Title_2, …
 * `summaries`: { [src]: burrito summary }; without it, `label` is shown.
 * Clickable only when `onClick` is given; delete shown only when `onDelete` is given.
 */
export default function WorkspaceListItem({
  label,
  layout,
  summaries = {},
  selected = false, // highlight (the workspace currently open)
  onClick,
  onDelete,
  deleteLabel,
}) {
  const { i18nRef } = useContext(i18nContext);
  const LayoutIcon = findLayoutIcon(layout?.layout);

  const srcs = useMemo(() => workspaceResources(layout), [layout]);
  const main = summaries[srcs[0]];
  const others = srcs.length - 1;

  const title = main
    ? `${(main.abbreviation ?? "").toUpperCase()}${others > 0 ? ` +${others}` : ""}`
    : label;
  const flavorLabel =
    main &&
    doI18n(`flavors:names:${main.flavor_type}/${main.flavor}`, i18nRef.current);
  const names = srcs
    .map((src) => summaries[src]?.name)
    .filter(Boolean)
    .join(", ");

  const content = (
    <>
      <ListItemIcon sx={{ minWidth: 40, color: "action.active" }}>
        {LayoutIcon ? <LayoutIcon /> : <ViewQuiltOutlinedIcon />}
      </ListItemIcon>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: "1 1 0%",
          minWidth: 0,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          <Typography variant="body2" sx={{ flexShrink: 0, fontWeight: 500 }}>
            {title}
          </Typography>
          {flavorLabel && <PanPillTypography text={flavorLabel} truncate />}
        </Box>

        {names && (
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            title={names}
            sx={{ display: "block" }}
          >
            {names}
          </Typography>
        )}
      </Box>
    </>
  );

  return (
    <ListItem
      disablePadding
      secondaryAction={
        onDelete && (
          <IconButton edge="end" aria-label={deleteLabel} onClick={onDelete}>
            <DeleteOutlinedIcon />
          </IconButton>
        )
      }
    >
      {onClick ? (
        <ListItemButton selected={selected} onClick={onClick} sx={{ py: 1 }}>
          {content}
        </ListItemButton>
      ) : (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            minWidth: 0,
            px: 2,
            py: 1,
          }}
        >
          {content}
        </Box>
      )}
    </ListItem>
  );
}
