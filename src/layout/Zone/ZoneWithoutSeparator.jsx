import PanWorkspaceZone from "./PanWorkspaceZone";
import { Panel } from "react-resizable-panels";

export default function ZoneWithoutSeparator({
  zone,
  zoneID,
  removeZone,
  updateZone,
  setEditorResource,
  summaries,
  layout,
  modified,
  setModified,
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
  return (
    <Panel
      key={zoneID}
      id={String(zoneID)}
      minSize={10}
      style={{ padding: "4px" }}
    >
      <PanWorkspaceZone
        zone={zone}
        summaries={summaries}
        zoneID={zoneID}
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
  );
}
