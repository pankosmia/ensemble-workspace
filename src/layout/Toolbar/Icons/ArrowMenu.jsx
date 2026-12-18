import ArrowDropDownOutlinedIcon from "@mui/icons-material/ArrowDropDownOutlined";
import {
  Box,
  IconButton,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  ListSubheader,
  styled,
} from "@mui/material";
import { PanMenuWrapper, PanPillTypography, i18nContext } from "pankosmia-rcl";
import { useState, useContext } from "react";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import RadioButtonChecked from "@mui/icons-material/RadioButtonChecked";
import RadioButtonUnchecked from "@mui/icons-material/RadioButtonUnchecked";
import { doI18n } from "pankosmia-lib/i18n";
import { EditButtonPill, NoEditButtonPill } from "./EditButton";

export default function ArrowMenu({
  editing,
  selected,
  downloadedPath,
  localPath,
  isSelectable,
  onSelect,
  metadata,
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const { i18nRef } = useContext(i18nContext);

  const StyledListHeader = styled(ListSubheader)({
    backgroundImage: "var(--Paper-overlay)",
  });

  const option = [
    {
      value: "downloaded",
      path: downloadedPath,
      labelKey: "pages:ensemble-workspace:read_only_publish_copy",
    },
    {
      value: "local",
      path: localPath,
      labelKey: "pages:ensemble-workspace:editable_source",
    },
  ];
  const onChangeSource = (opt) => {
    const target = isSelectable(opt.path);
    if (target) onSelect(target);
    setAnchorEl(null);
  };
  return (
    <>
      <IconButton
        onClick={(e) => setAnchorEl(e.currentTarget)}
        aria-haspopup="true"
        aria-expanded={open}
        disabled={!metadata.flavor}
        sx={{
          width: 16,
          padding: "4px",
          borderRadius: 0,
          borderStartEndRadius: "4px",
          borderEndEndRadius: "4px",
        }}
      >
        <ArrowDropDownOutlinedIcon
          sx={{ fontSize: 24, stroke: "none", flexShrink: 0 }}
        />
      </IconButton>
      <PanMenuWrapper
        anchorEl={anchorEl}
        isOpen={Boolean(anchorEl)}
        setIsOpen={() => setAnchorEl(null)}
      >
        <Box
          sx={{
            paddingBottom: "8px",
            display: "flex",
            alignItems: "center",
            px: 2,
          }}
        >
          <PanPillTypography
            text={doI18n(
              "pages:ensemble-workspace:workspace_actions",
              i18nRef.current,
            )}
            icon={editing ? <EditButtonPill /> : <NoEditButtonPill />}
          />
        </Box>
        <Divider />

        <StyledListHeader sx={{ paddingLeft: "52px" }}>
          {doI18n("pages:ensemble-workspace:source", i18nRef.current)}
        </StyledListHeader>
        {option.map((option) => (
          <MenuItem
            key={option.value}
            role="menuitemradio"
            selected={selected === option.value}
            onClick={() => onChangeSource(option)}
            disabled={
              editing ||
              (selected !== option.value && !isSelectable(option.path))
            }
          >
            <ListItemIcon>
              {selected === option.value ? (
                <RadioButtonChecked fontSize="small" />
              ) : (
                <RadioButtonUnchecked fontSize="small" />
              )}
            </ListItemIcon>
            <ListItemText>
              {doI18n(option.labelKey, i18nRef.current)}
            </ListItemText>
          </MenuItem>
        ))}
      </PanMenuWrapper>
    </>
  );
}
