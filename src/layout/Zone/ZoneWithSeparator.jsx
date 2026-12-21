import { Separator } from "react-resizable-panels";
import { Panel } from "react-resizable-panels";
import PanWorkspaceZone from "./PanWorkspaceZone";
import { useTheme } from "@mui/material";
import MoreHorizOutlinedIcon from "@mui/icons-material/MoreHorizOutlined";
import MoreVertOutlinedIcon from "@mui/icons-material/MoreVertOutlined";

export default function z8ZoneWithSeparator({
  zone,
  zoneID,
  layout,
  orientation,
  removeZone,
  updateZone,
  setEditorResource,
  summaries,
  setModified,
  modified,
  activeZoneId,
  setActiveZoneId,
  editingTile,
  onMetadataSaved,
  EditorMuncher,
  swappingZoneId,
  onStartSwap,
  onSwapWith,
  onCancelSwap,
  editorUnavailable,
  isOnlyResource,
}) {
  const theme = useTheme();
  const SeparatorIcon =
    orientation === "vertical" ? MoreHorizOutlinedIcon : MoreVertOutlinedIcon;

  return (
    <>
      <Separator
        key={`sep-${zoneID}`}
        className="workspace-separator"
        style={{ background: theme.palette.primary.light }}
      >
        <SeparatorIcon
          fontSize="small"
          sx={{ color: theme.palette.primary.contrastText }}
        />
      </Separator>

      <Panel
        key={zoneID}
        id={String(zoneID)}
        minSize={10}
        style={{ padding: "4px" }}
      >
        <PanWorkspaceZone
          zone={zone}
          zoneID={zoneID}
          summaries={summaries}
          onRemoveZone={removeZone}
          onUpdateZone={updateZone}
          setEditorResource={setEditorResource}
          layout={layout}
          setModified={setModified}
          modified={modified}
          activeZoneId={activeZoneId}
          setActiveZoneId={setActiveZoneId}
          editingTile={editingTile}
          onMetadataSaved={onMetadataSaved}
          EditorMuncher={EditorMuncher}
          swappingZoneId={swappingZoneId}
          onStartSwap={onStartSwap}
          onSwapWith={onSwapWith}
          onCancelSwap={onCancelSwap}
          editorUnavailable={editorUnavailable}
          isOnlyResource={isOnlyResource}
        />
      </Panel>
    </>
  );
}
