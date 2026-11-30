import { Group } from "react-resizable-panels";
import { Tabs, Tab } from "@mui/material";
import PanWorkspaceTile from "../Tile/PanWorkspaceTile";
import { Separator } from "react-resizable-panels";
import { Panel } from "react-resizable-panels";
import { useEffect, useState, useContext } from "react";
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
export default function PanWorkspaceZone({
  zone,
  summaries,
  zoneID,
  layout,
  onRemoveZone,
  onUpdateZone,
  setModified,
  modified,
  activeZoneId,
  setActiveZoneId,
}) {
  const { bcvRef } = useContext(bcvContext);
  const { debugRef } = useContext(debugContext);
  const { i18nRef } = useContext(i18nContext);
  const { currentProjectRef } = useContext(currentProjectContext);
  const { product } = useContext(productContext);
  const [tileUi, setTileUi] = useState(null);
  const [activeTileId, setActiveTileId] = useState(zone.tiles[0].id);

  useEffect(() => {
    async function test() {
      let { tiles } = zone;
      setTileUi([...tiles]);
    }
    test();
  }, [zone]);

  function addTile() {
    setTileUi((prev) => [
      ...prev,
      { name: "bla", id: prev.length + 1, src: "local" },
    ]);
  }
  function removeTile(id) {
    let removeIndexTile = tileUi.findIndex((e) => e.id === id);
    setTileUi((prev) => {
      let prev2 = [...prev];
      prev2.splice(removeIndexTile, 1);
      return prev2;
    });
  }

  const displayMode = zone.displayMode ?? "Columns";
  const visibleTiles =
    displayMode === "Tabs" && tileUi
      ? tileUi.filter((tile) => tile.id === activeTileId)
      : tileUi;
  const groupOrientation = displayMode === "Rows" ? "vertical" : "horizontal";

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
      onPointerDownCapture={() => setActiveZoneId(zoneID)}
    >
      {displayMode === "Tabs" && tileUi && (
        <Tabs
          value={activeTileId}
          onChange={(_, value) => setActiveTileId(value)}
          variant="scrollable"
          sx={{
            minHeight: 36,
            flexShrink: 0,
            background: "white",
            borderRadius: "4px 4px 0 0",
          }}
        >
          {tileUi.map((tile) => (
            <Tab
              key={tile.id}
              value={tile.id}
              label={summaries[tile.src]?.name ?? tile.name}
              sx={{ minHeight: 36, textTransform: "none" }}
            />
          ))}
        </Tabs>
      )}
      <Group
        style={{
          flex: 1,
          minHeight: 0,
          width: "100%",
        }}
        orientation={groupOrientation}
      >
        {visibleTiles &&
          visibleTiles.flatMap((tile, index) => [
            index > 0 && (
              <Separator key={`sep-${tile.id}`} className="tiles-separator" />
            ),
            <Panel
              minSize={30}
              key={tile.id}
              id={tile.id}
              style={{
                background: "white",
                borderStartStartRadius:
                  displayMode !== "Tabs" && index === 0 ? 4 : 0,
                borderEndStartRadius: index === 0 ? 4 : 0,
                borderStartEndRadius:
                  displayMode !== "Tabs" && index === visibleTiles.length - 1
                    ? 4
                    : 0,
                borderEndEndRadius: index === visibleTiles.length - 1 ? 4 : 0,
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
                  onPointerDownCapture={() => setActiveTileId(tile.id)}
                >
                  {activeZoneId === zoneID && activeTileId === tile.id ? (
                    <ToolbarResourceSelected
                      active
                      metadata={{
                        ...summaries[tile.src],
                        local_path: tile.src,
                      }}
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
                    style={{
                      flex: 1,
                      minHeight: 0,
                      overflowY: "auto",
                      scrollbarWidth: "thin",
                      marginBottom: index === visibleTiles.length - 1 ? 34 : 0,
                    }}
                  >
                    <PanWorkspaceTile
                      product={product}
                      setModified={setModified}
                      metadata={{
                        ...summaries[tile.src],
                        local_path: tile.src,
                      }}
                      bcvRef={bcvRef}
                      debugRef={debugRef}
                      i18nRef={i18nRef}
                      currentProjectRef={currentProjectRef}
                      isEditor={layout.editor === zoneID}
                    />
                  </div>
                </div>
              )}
            </Panel>,
          ])}
      </Group>
      {currentProjectRef.current && (
        <MenuZone
          tiles={tileUi}
          displayMode={displayMode}
          onChangeDisplayMode={(mode) =>
            onUpdateZone(zoneID, { displayMode: mode })
          }
        />
      )}
    </div>
  );
}
