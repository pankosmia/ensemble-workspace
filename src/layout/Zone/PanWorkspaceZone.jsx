import { Group } from "react-resizable-panels";
import { Tabs, Tab } from "@mui/material";
import PanWorkspaceTile from "../Tile/PanWorkspaceTile";
import { Separator } from "react-resizable-panels";
import { Panel } from "react-resizable-panels";
import { useEffect, useState, useContext, useMemo } from "react";
import ToolbarResourceNotSelected from "../Toolbar/ToolbarResourceNotSelected";
import ToolbarResourceSelected from "../Toolbar/ToolbarResourceSelected";
import {
  bcvContext,
  debugContext,
  i18nContext,
  currentProjectContext,
  productContext,
} from "pankosmia-rcl";
import MenuZone from "./MenuZone";

// function addTile() {
//   setTileUi((prev) => [
//     ...prev,
//     { name: "bla", id: prev.length + 1, src: "local" },
//   ]);
// }
// function removeTile(id) {
//   let removeIndexTile = tileUi.findIndex((e) => e.id === id);
//   setTileUi((prev) => {
//     let prev2 = [...prev];
//     prev2.splice(removeIndexTile, 1);
//     return prev2;
//   });
// }

// CSS order: top-left, top-right, bottom-right, bottom-left
function tileRadius(isFirst, isLast, isVertical, isTabs) {
  const r = (on) => (on ? 4 : 0);
  // tab bar sits above the single panel: square top, rounded bottom
  if (isTabs) return `0 0 ${r(true)}px ${r(true)}px`;
  return isVertical
    ? `${r(isFirst)}px ${r(isFirst)}px ${r(isLast)}px ${r(isLast)}px`
    : `${r(isFirst)}px ${r(isLast)}px ${r(isLast)}px ${r(isFirst)}px`;
}

export default function PanWorkspaceZone({
  zone,
  summaries,
  zoneID,
  layout,
  onRemoveZone,
  onUpdateZone,
  setEditorZone,
  //setModified,
  activeZoneId,
  setActiveZoneId,
  editingTile,
  setEditingTile,
  onMetadataSaved,
}) {
  const { bcvRef } = useContext(bcvContext);
  const { debugRef } = useContext(debugContext);
  const { i18nRef } = useContext(i18nContext);
  const { currentProjectRef } = useContext(currentProjectContext);
  const { product } = useContext(productContext);

  const [tileUi, setTileUi] = useState(null);
  const [activeTileId, setActiveTileId] = useState(zone.tiles[0].id);
  const [modified, setModified] = useState(false);
  const orderedTiles = useMemo(() => {
    const order = zone.order ?? zone.tiles.map((t) => t.id);
    const byId = new Map(zone.tiles.map((t) => [t.id, t]));

    // tiles listed in `order`, in that order (unknown ids are ignored)
    const sorted = order.map((id) => byId.get(id)).filter(Boolean);
    // safety net: tiles missing from `order` are appended instead of disappearing
    const missing = zone.tiles.filter((t) => !order.includes(t.id));

    return [...sorted, ...missing];
  }, [zone.tiles, zone.order]);

  useEffect(() => {
    async function test() {
      let { tiles } = zone;
      setTileUi([...tiles]);
    }
    test();
  }, [zone]);

  // the paired resource is derived from the path, only src changes
  const switchTileSource = (tile, path) => {
    onUpdateZone(zoneID, {
      tiles: zone.tiles.map((t) =>
        t.id === tile.id ? { ...t, src: path } : t,
      ),
    });
  };

  const displayMode =
    zone.displayMode ?? (zone.orientation === "vertical" ? "Rows" : "Columns");
  const isRows = displayMode === "Rows";
  // Tabs shows only the active tile; order still comes from orderedTiles
  const visibleTiles =
    displayMode === "Tabs"
      ? orderedTiles.filter((t) => t.id === activeTileId)
      : orderedTiles;
  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        overflow: "hidden",
        outlineOffset: -2,
        position: "relative",
        display: "flex",
        flexDirection: "column",
      }}
      onPointerDownCapture={(event) => {
        setActiveZoneId(zoneID);
        const clickedTile = event.target.closest("[data-workspace-tile-id]");
        if (
          clickedTile &&
          (clickedTile.dataset.workspaceZoneId !==
            String(editingTile?.zoneId) ||
            clickedTile.dataset.workspaceTileId !== String(editingTile?.tileId))
        ) {
          setEditingTile(null);
        }
      }}
    >
      {displayMode === "Tabs" && tileUi && (
        <Tabs
          value={activeTileId}
          onChange={(_, value) => {
            setActiveTileId(value);
            if (
              editingTile &&
              (editingTile.zoneId !== zoneID || editingTile.tileId !== value)
            ) {
              setEditingTile(null);
            }
          }}
          variant="scrollable"
          sx={{
            minHeight: 36,
            flexShrink: 0,
            background: "white",
            borderRadius: "4px 4px 0 0",
          }}
        >
          {orderedTiles.map((tile) => (
            <Tab
              key={tile.id}
              value={tile.id}
              label={summaries[tile.src]?.abbreviation}
              sx={{ minHeight: 36, textTransform: "none" }}
            />
          ))}
        </Tabs>
      )}
      <Group
        orientation={isRows ? "vertical" : "horizontal"}
        style={{ flex: 1, minHeight: 0, width: "100%" }}
      >
        {tileUi &&
          visibleTiles.flatMap((tile, index) => {
            const active = activeZoneId === zoneID && activeTileId === tile.id;
            return [
              index > 0 && (
                <Separator key={`sep-${tile.id}`} className="tiles-separator" />
              ),
              <Panel
                minSize={30}
                key={tile.id}
                id={tile.id}
                style={{
                  background: "white",
                  borderRadius: tileRadius(
                    index === 0,
                    index === visibleTiles.length - 1,
                    isRows,
                    displayMode === "Tabs",
                  ),
                }}
              >
                {currentProjectRef.current && (
                  <div
                    style={{
                      height: "100%",
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                    }}
                    data-workspace-zone-id={zoneID}
                    data-workspace-tile-id={tile.id}
                    onPointerDownCapture={() => setActiveTileId(tile.id)}
                  >
                    {active || modified ? (
                      <ToolbarResourceSelected
                        modified={modified}
                        setModified={setModified}
                        active={active}
                        editing={
                          editingTile?.zoneId === zoneID &&
                          editingTile?.tileId === tile.id
                        }
                        isEditorTile={
                          layout?.editor === zoneID &&
                          zone.tiles[0]?.id === tile.id
                        }
                        onEdit={() => {
                          if (
                            editingTile?.zoneId === zoneID &&
                            editingTile?.tileId === tile.id
                          ) {
                            setEditingTile(null);
                          } else {
                            setEditingTile({ zoneId: zoneID, tileId: tile.id });
                          }
                        }}
                        onMetadataSaved={onMetadataSaved}
                        onSelectSource={(path) => switchTileSource(tile, path)}
                        metadata={{
                          ...summaries[tile.src],
                          local_path: tile.src,
                        }}
                        summaries={summaries}
                      />
                    ) : (
                      <ToolbarResourceNotSelected
                        metadata={{
                          ...summaries[tile.src],
                          local_path: tile.src,
                        }}
                      />
                    )}
                    <div
                      className={`tile-scroll${
                        index === visibleTiles.length - 1
                          ? " tile-scroll--menu"
                          : ""
                      }`}
                      style={{
                        flex: 1,
                        minHeight: 0,
                        overflowY: "auto",
                      }}
                    >
                      <div
                        style={{
                          paddingBottom:
                            index === visibleTiles.length - 1 ? 34 : 0,
                        }}
                      >
                        <PanWorkspaceTile
                          product={product}
                          modified={modified}
                          setModified={setModified}
                          metadata={{
                            ...summaries[tile.src],
                            local_path: tile.src,
                          }}
                          bcvRef={bcvRef}
                          debugRef={debugRef}
                          i18nRef={i18nRef}
                          currentProjectRef={currentProjectRef}
                          isEditor={
                            editingTile?.zoneId === zoneID &&
                            editingTile?.tileId === tile.id
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}
              </Panel>,
            ];
          })}
      </Group>
      {currentProjectRef.current && (
        <MenuZone
          tiles={orderedTiles}
          displayMode={displayMode}
          onChangeDisplayMode={(mode) =>
            onUpdateZone(zoneID, { displayMode: mode })
          }
          onRemoveZone={() => onRemoveZone(zoneID)}
        />
      )}
    </div>
  );
}
