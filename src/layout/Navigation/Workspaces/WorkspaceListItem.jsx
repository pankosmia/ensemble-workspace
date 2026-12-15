import {
  Box,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import ViewQuiltOutlinedIcon from "@mui/icons-material/ViewQuiltOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { findLayoutIcon } from "../AddToWorkspace/Layout/LayoutSelectionUtils";

/**
 * One workspace row: layout icon + label (+ delete button).
 * `layout` is the workspace's whole layout ({ layout, zones }); its icon is the
 * one of the matching layout in the layout dialog. A layout with no icon there
 * (a single zone, or a shape not in LayoutLib) gets a generic icon.
 * Clickable only when `onClick` is given; delete shown only when `onDelete` is given.
 */
export default function WorkspaceListItem({
  label,
  layout,
  selected = false, // highlight (the workspace currently open)
  onClick,
  onDelete,
  deleteLabel,
}) {
  const LayoutIcon = findLayoutIcon(layout?.layout);

  const content = (
    <>
      <ListItemIcon sx={{ minWidth: 40 }}>
        {LayoutIcon ? (
          <LayoutIcon />
        ) : (
          <ViewQuiltOutlinedIcon fontSize="small" />
        )}
      </ListItemIcon>
      <ListItemText
        primary={label}
        primaryTypographyProps={{
          variant: "body2",
          noWrap: true,
          title: label,
        }}
      />
    </>
  );

  return (
    <ListItem
      disablePadding
      secondaryAction={
        onDelete && (
          <IconButton
            edge="end"
            size="small"
            aria-label={deleteLabel}
            onClick={onDelete}
          >
            <DeleteOutlinedIcon fontSize="small" />
          </IconButton>
        )
      }
    >
      {onClick ? (
        <ListItemButton selected={selected} onClick={onClick}>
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
