import { Separator } from "react-resizable-panels";
import { Panel } from "react-resizable-panels";
import PanWorkspaceZone from "./PanWorkspaceZone";
import { useTheme } from "@mui/material";
import MoreHorizOutlinedIcon from "@mui/icons-material/MoreHorizOutlined";
import MoreVertOutlinedIcon from "@mui/icons-material/MoreVertOutlined";
export default function ZoneWithSeparator({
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
  setEditingTile,
  onMetadataSaved,
}) {
  const theme = useTheme();
  return (
    <>
      {orientation === "vertical" ? (
        <Separator
          key={`sep-${zoneID}`}
          className="workspace-separator"
          style={{ background: theme.palette.primary.light }}
        >
          <MoreHorizOutlinedIcon
            fontSize="small"
            sx={{ color: theme.palette.primary.contrastText }}
          />
        </Separator>
      ) : (
        <Separator
          key={`sep-${zoneID}`}
          className="workspace-separator"
          style={{ background: theme.palette.primary.light }}
        >
          <MoreVertOutlinedIcon
            fontSize="small"
            sx={{ color: theme.palette.primary.contrastText }}
          />
        </Separator>
      )}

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
          setEditingTile={setEditingTile}
          onMetadataSaved={onMetadataSaved}
        />
      </Panel>
    </>
  );
}
