import { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  Tooltip,
  Typography,
} from "@mui/material";
import ViewQuiltOutlinedIcon from "@mui/icons-material/ViewQuiltOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { i18nContext, PanPillTypography } from "pankosmia-rcl";
import { doI18n } from "pankosmia-lib/i18n";
import { findLayoutIcon } from "../AddToWorkspace/Layout/LayoutSelectionUtils";
import { obsFlavors } from "../AddToWorkspace/SelectRessourcesDialog";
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
 * true when the element's text is cut off (ellipsis shown).
 * Re-checked when the text changes and when the element is resized.
 */
function useIsTruncated(text) {
  const ref = useRef(null);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setTruncated(el.scrollWidth > el.clientWidth);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text]);

  return [ref, truncated];
}

/**
 * One workspace row, styled like PanListTable:
 *   [layout icon]  PSLE +3 (Scripture)               [delete]
 *                  Pain Sur Les Eaux, Title_2, …
 * When the second line is cut off, hovering it shows the full list.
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
  const flavorLabel = main?.flavor
    ? obsFlavors.includes(main.flavor)
      ? doI18n(`pages:ensemble-workspace:obs`, i18nRef.current)
      : doI18n(`pages:ensemble-workspace:scriptures`, i18nRef.current)
    : doI18n(`pages:ensemble-workspace:missing_project`, i18nRef.current);

  // resources with a known summary, editor first
  const items = srcs
    .filter((src) => summaries[src])
    .map((src) => ({ src, ...summaries[src] }));

  const names = items.map((s) => s.name).join(", ");

  const [namesRef, namesTruncated] = useIsTruncated(names);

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
          <Tooltip
            placement="bottom-start"
            // empty title = no tooltip: only shown when the line is cut off
            title={
              namesTruncated ? (
                <Box component="ul" sx={{ m: 0, pl: 2 }}>
                  {items.map((s) => (
                    <li key={s.src}>{s.name}</li>
                  ))}
                </Box>
              ) : (
                ""
              )
            }
          >
            <Typography
              ref={namesRef}
              variant="caption"
              color="text.secondary"
              noWrap
              sx={{ display: "block" }}
            >
              {names}
            </Typography>
          </Tooltip>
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
