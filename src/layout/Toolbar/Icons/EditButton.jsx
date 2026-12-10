import { SvgIcon, ToggleButton, Tooltip } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import EditOffOutlinedIcon from "@mui/icons-material/EditOffOutlined";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext } from "pankosmia-rcl";
import { useContext } from "react";

function EditButton({ editing, onEdit, metadata, disabled = false }) {
  const { i18nRef } = useContext(i18nContext);
  const flavorEditor = ["x-juxtalinear", "textTranslation"];
  return (
    <Tooltip
      title={doI18n("pages:ensemble-workspace:edit_button", i18nRef.current)}
    >
      <ToggleButton
        value="edit"
        selected={editing}
        onChange={onEdit}
        sx={{
          padding: "4px",
          borderStartEndRadius: 0,
          borderEndEndRadius: 0,
          border: "none",
          "&.Mui-disabled": {
            border: "none",
          },
        }}
        disabled={disabled || !flavorEditor.includes(metadata?.flavor)}
      >
        <EditOutlinedIcon sx={{ stroke: "none" }} />
      </ToggleButton>
    </Tooltip>
  );
}

function NoEditButtonPill() {
  return <EditOffOutlinedIcon />;
}
function EditButtonPill() {
  return <EditOutlinedIcon />;
}

export { EditButton, NoEditButtonPill, EditButtonPill };
