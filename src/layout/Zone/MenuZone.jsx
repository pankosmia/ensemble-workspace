import {
  Box,
  IconButton,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  ListSubheader,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useState, useContext, useMemo } from "react";
import MoreVertOutlinedIcon from "@mui/icons-material/MoreVertOutlined";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext, PanMenuWrapper } from "pankosmia-rcl";
import RadioButtonChecked from "@mui/icons-material/RadioButtonChecked";
import RadioButtonUnchecked from "@mui/icons-material/RadioButtonUnchecked";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import MoveDownOutlinedIcon from "@mui/icons-material/MoveDownOutlined";
import SelectRessourceDialog from "../Navigation/AddToWorkspace/SelectRessourcesDialog";

// Defined once, outside the component, so React doesn't remount it on every render
const StyledListHeader = styled(ListSubheader)({
  backgroundImage: "var(--Paper-overlay)",
});

const VIEW_OPTIONS = [
  { value: "Columns", labelKey: "pages:ensemble-workspace:view_columns" },
  { value: "Rows", labelKey: "pages:ensemble-workspace:view_rows" },
  { value: "Tabs", labelKey: "pages:ensemble-workspace:view_tabs" },
];

export default function MenuZone({
  tiles,
  displayMode,
  isEditor = false,
  obsMode = false,
  onAddToZone,
  onSwapZone, // undefined → "Swap zone" is disabled (e.g. only one zone)
  onChangeDisplayMode,
  onRemoveZone,
  isOnlyResource = false,
}) {
  const { i18nRef } = useContext(i18nContext);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectDialogOpen, setSelectDialogOpen] = useState(false);

  const closeMenu = () => setAnchorEl(null);

  // Resources already in this zone are hidden in the dialog
  const zoneSources = useMemo(() => (tiles ?? []).map((t) => t.src), [tiles]);

  return (
    <Box
      sx={{
        position: "absolute",
        right: 0,
        bottom: 0,
        display: "inline-flex",
        borderStartStartRadius: "4px",
      }}
    >
      <IconButton
        sx={{
          padding: "7px",
          borderEndEndRadius: "0",
          borderStartStartRadius: "4px",
          borderStartEndRadius: "0",
          borderEndStartRadius: "0",
          background: (theme) => theme.palette.primary.main,
          ":hover": {
            background: (theme) => theme.palette.primary.dark,
          },
        }}
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        <MoreVertOutlinedIcon
          fontSize="small"
          sx={{
            color: (theme) => theme.palette.primary.contrastText,
          }}
        />
      </IconButton>

      <PanMenuWrapper
        anchorEl={anchorEl}
        isOpen={Boolean(anchorEl)}
        setIsOpen={closeMenu}
      >
        <MenuItem
          disabled={isEditor}
          onClick={() => {
            closeMenu();
            setSelectDialogOpen(true);
          }}
        >
          <ListItemIcon>
            <AddOutlinedIcon />
          </ListItemIcon>
          <ListItemText>
            {doI18n(
              "pages:ensemble-workspace:add_to_workspace",
              i18nRef.current,
            )}
          </ListItemText>
        </MenuItem>

        <MenuItem
          disabled={!onSwapZone || isOnlyResource}
          onClick={() => {
            closeMenu();
            onSwapZone?.();
          }}
        >
          <ListItemIcon>
            <MoveDownOutlinedIcon />
          </ListItemIcon>
          <ListItemText>
            {doI18n("pages:ensemble-workspace:swap_zone", i18nRef.current)}
          </ListItemText>
        </MenuItem>

        <Divider />

        <StyledListHeader sx={{ paddingLeft: "52px" }}>
          {doI18n("pages:ensemble-workspace:view", i18nRef.current)}
        </StyledListHeader>
        {VIEW_OPTIONS.map((option) => {
          const isSelected = displayMode === option.value;
          return (
            <MenuItem
              key={option.value}
              role="menuitemradio"
              aria-checked={isSelected}
              selected={isSelected}
              onClick={() => onChangeDisplayMode(option.value)}
              disabled={(tiles?.length ?? 0) < 2 || isOnlyResource}
            >
              <ListItemIcon>
                {isSelected ? (
                  <RadioButtonChecked fontSize="small" />
                ) : (
                  <RadioButtonUnchecked fontSize="small" />
                )}
              </ListItemIcon>
              <ListItemText>
                {doI18n(option.labelKey, i18nRef.current)}
              </ListItemText>
            </MenuItem>
          );
        })}

        <Divider />

        <MenuItem
          disabled={isOnlyResource}
          onClick={() => {
            closeMenu();
            onRemoveZone();
          }}
        >
          <ListItemIcon>
            <CloseOutlinedIcon />
          </ListItemIcon>
          <ListItemText>
            {doI18n("pages:ensemble-workspace:remove_zone", i18nRef.current)}
          </ListItemText>
        </MenuItem>
      </PanMenuWrapper>

      {/* Outside the menu so closing the menu doesn't unmount the dialog */}
      <SelectRessourceDialog
        selectDialogRessourceOpen={selectDialogOpen}
        setSelectDialogRessourceOpen={setSelectDialogOpen}
        setNewRessource={onAddToZone}
        excludeSources={zoneSources}
        obsMode={obsMode}
      />
    </Box>
  );
}
