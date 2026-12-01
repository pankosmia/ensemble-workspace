import { Group } from "react-resizable-panels";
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
function tileRadius(isFirst, isLast, isVertical) {
  const r = (on) => (on ? 4 : 0);
  return isVertical
    ? `${r(isFirst)}px ${r(isFirst)}px ${r(isLast)}px ${r(isLast)}px`
    : `${r(isFirst)}px ${r(isLast)}px ${r(isLast)}px ${r(isFirst)}px`;
}

export default function PanWorkspaceZone({
  zone,
  summaries,
  zoneID,
  layout,
  setModified,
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

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        overflow: "hidden",
        outlineOffset: -2,
      }}
      onPointerDownCapture={() => setActiveZoneId(zoneID)}
    >
      <Group
        orientation={zone.orientation}
        style={{ height: "100%", width: "100%" }}
      >
        {tileUi &&
          orderedTiles.flatMap((tile, index) => [
            index > 0 &&
              (zone.orientation === "vertical" ? (
                <Separator key={`sep-${tile.id}`} className="tiles-separator" />
              ) : zone.orientation === "horizontal" ? (
                <Separator key={`sep-${tile.id}`} className="tiles-separator" />
              ) : null), // NULL should be replace by the TAB option and what it means

            <Panel
              minSize={30}
              key={tile.id}
              id={tile.id}
              style={{
                background: "white",
                borderRadius: tileRadius(
                  index === 0,
                  index === orderedTiles.length - 1,
                  zone.orientation === "vertical",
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
                  <div style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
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
    </div>
  );
}
