import { Group } from "react-resizable-panels";
import { Alert, Button, Snackbar, Tabs, Tab, Typography } from "@mui/material";
import { Separator } from "react-resizable-panels";
import { Panel } from "react-resizable-panels";
import { useEffect, useState, useContext, useMemo, useCallback } from "react";
import MoveDownOutlinedIcon from "@mui/icons-material/MoveDownOutlined";
import { doI18n } from "pankosmia-lib/i18n";
import {
  currentProjectContext,
  productContext,
  i18nContext,
} from "pankosmia-rcl";
import MenuZone from "./MenuZone";
import PanWorkspaceTileFrame from "./PanWorkspaceTileFrame";
import { useClients, useClientInterfaces } from "../Navigation/AppBar/hooks";
import { alpha } from "@mui/material/styles";
import { Box } from "@mui/system";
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
  setEditorResource,
  setModified,
  activeZoneId,
  setActiveZoneId,
  editingTile,
  onMetadataSaved,
  EditorMuncher,
  // Swap zone: owned by the workspace, because it involves two zones
  swappingZoneId = null, // id of the zone the user started swapping from, or null
  onStartSwap, // (zoneId) => void; undefined → swap disabled in the menu
  onSwapWith, // (targetZoneId) => void; undefined → this zone can't be a target
  onCancelSwap, // () => void
  editorUnavailable,
}) {
  const { currentProjectRef } = useContext(currentProjectContext);
  const { product } = useContext(productContext);
  const { i18nRef } = useContext(i18nContext);

  // Loaded once per zone (the zone stays mounted), then passed down to the
  // toolbars. If each toolbar loaded them itself, a freshly mounted toolbar
  // would render once without the version-manager and book buttons → jitter.
  const clients = useClients();
  const clientInterfaces = useClientInterfaces();

  const [tileUi, setTileUi] = useState(null);
  const [activeTileId, setActiveTileId] = useState(zone.tiles[0]?.id);

  const isEditorZone = layout.editor === zoneID;

  // zone ids start at 0, so compare with null instead of testing truthiness
  const isSwapping = swappingZoneId !== null && swappingZoneId !== undefined;
  const isSwapSource = isSwapping && swappingZoneId === zoneID;
  // onSwapWith is left undefined for a zone that can't be swapped right now
  // (the editor zone with unsaved changes), so it gets no overlay
  const isSwapTarget =
    isSwapping && swappingZoneId !== zoneID && typeof onSwapWith === "function";

  // Unsaved state of each editor tile of this zone: { [tileId]: boolean }
  const [modifiedTiles, setModifiedTiles] = useState({});

  const handleTileModifiedChange = useCallback((tileId, isModified) => {
    setModifiedTiles((prev) =>
      prev[tileId] === isModified ? prev : { ...prev, [tileId]: isModified },
    );
  }, []);

  const zoneModified = Object.values(modifiedTiles).some(Boolean);

  // Report to the workspace: modified if ANY editor tile has unsaved changes
  useEffect(() => {
    if (isEditorZone) {
      setModified?.(zoneModified);
    }
  }, [isEditorZone, zoneModified, setModified]);

  const orderedTiles = useMemo(() => {
    const order = zone.order ?? zone.tiles.map((t) => t.id);
    const byId = new Map(zone.tiles.map((t) => [t.id, t]));

    // tiles listed in `order`, in that order (unknown ids are ignored)
    const sorted = order.map((id) => byId.get(id)).filter(Boolean);
    // safety net: tiles missing from `order` are appended instead of disappearing
    const missing = zone.tiles.filter((t) => !order.includes(t.id));

    return [...sorted, ...missing];
  }, [zone.tiles, zone.order]);

  // keep a valid active tile when the tiles change (tile removed, workspace
  // opened or started anew): otherwise Tabs mode would show nothing
  useEffect(() => {
    if (!orderedTiles.some((t) => t.id === activeTileId)) {
      setActiveTileId(orderedTiles[0]?.id);
    }
  }, [orderedTiles, activeTileId]);

  useEffect(() => {
    setTileUi([...zone.tiles]);
  }, [zone]);

  // Add a resource to this zone as a new tile (called from MenuZone's dialog)
  const handleAddToZone = useCallback(
    (src) => {
      if (!src) return;
      // tile ids are only unique inside a zone → next id = max + 1
      const newId = zone.tiles.length
        ? Math.max(...zone.tiles.map((t) => t.id)) + 1
        : 0;
      const currentOrder = zone.order ?? zone.tiles.map((t) => t.id);

      onUpdateZone(zoneID, {
        tiles: [...zone.tiles, { id: newId, src }],
        order: [...currentOrder, newId],
      });
      setActiveTileId(newId); // in Tabs mode, show the tile just added
    },
    [zone.tiles, zone.order, zoneID, onUpdateZone],
  );

  // Remove a tile from this zone (called from the X in the tile's toolbar)
  const handleRemoveTile = useCallback(
    (tileId) => {
      // last tile → remove the whole zone instead of leaving it empty
      if (zone.tiles.length <= 1) {
        onRemoveZone(zoneID);
        return;
      }

      const currentOrder = zone.order ?? zone.tiles.map((t) => t.id);
      onUpdateZone(zoneID, {
        tiles: zone.tiles.filter((t) => t.id !== tileId),
        order: currentOrder.filter((id) => id !== tileId),
      });

      // forget its unsaved flag (the frame unmounts without reporting false)
      setModifiedTiles((prev) => {
        if (!(tileId in prev)) return prev;
        const { [tileId]: _removed, ...rest } = prev;
        return rest;
      });

      // if it was the active tile (always the case in Tabs), select a neighbour
      setActiveTileId((prev) => {
        if (prev !== tileId) return prev;
        const ids = orderedTiles.map((t) => t.id);
        const i = ids.indexOf(tileId);
        return ids[i + 1] ?? ids[i - 1];
      });
    },
    [zone.tiles, zone.order, zoneID, onUpdateZone, onRemoveZone, orderedTiles],
  );

  useEffect(() => {
    if (editingTile?.zoneId === zoneID) {
      setActiveTileId(editingTile.tileId);
    }
  }, [editingTile, zoneID]);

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
  const isTabs = displayMode === "Tabs";
  // Tabs shows only the active tile; order still comes from orderedTiles
  const visibleTiles = isTabs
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
      onPointerDownCapture={(e) => {
        // same as in the tile frame: activating the zone can swap the toolbar
        // under the X (when its tile is already the zone's active tile)
        if (e.target.closest?.("[data-no-select]")) return;
        setActiveZoneId(zoneID);
      }}
    >
      {isTabs && tileUi && (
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
          {orderedTiles.map((tile) => (
            <Tab
              key={tile.id}
              value={tile.id}
              label={
                summaries[tile.src]?.abbreviation ? (
                  summaries[tile.src]?.abbreviation
                ) : (
                  <Box>
                    <Typography
                      component="span"
                      sx={{ color: "warning.main", display: "inline" }}
                    >
                      {"\u26A0"}
                    </Typography>{" "}
                    {tile.src.split("/")[2]?.toUpperCase() ?? ""}
                  </Box>
                )
              }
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
            // the editor is the first tile of the editor zone
            const isEditorTile = isEditorZone && tile.id === zone.tiles[0]?.id;
            // not the editor tile, nothing unsaved
            // (removing the last tile removes the zone, see handleRemoveTile)
            const canRemove = !isEditorTile && !modifiedTiles[tile.id];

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
                    isTabs,
                  ),
                }}
              >
                {currentProjectRef.current && (
                  <PanWorkspaceTileFrame
                    tile={tile}
                    summary={summaries[tile.src]}
                    summaries={summaries}
                    isSelected={
                      activeZoneId === zoneID && activeTileId === tile.id
                    }
                    isLast={index === visibleTiles.length - 1}
                    isEditor={isEditorTile}
                    editing={
                      editingTile?.zoneId === zoneID &&
                      editingTile?.tileId === tile.id
                    }
                    onEdit={() => setEditorResource(zoneID, tile.id)}
                    onSelectSource={(path) => switchTileSource(tile, path)}
                    onSelect={() => setActiveTileId(tile.id)}
                    onRemove={
                      canRemove ? () => handleRemoveTile(tile.id) : undefined
                    }
                    onModifiedChange={handleTileModifiedChange}
                    onMetadataSaved={onMetadataSaved}
                    product={product}
                    clients={clients}
                    clientInterfaces={clientInterfaces}
                    EditorMuncher={EditorMuncher}
                    editorUnavailable={editorUnavailable}
                  />
                )}
              </Panel>,
            ];
          })}
      </Group>
      {currentProjectRef.current && (
        <MenuZone
          tiles={orderedTiles}
          displayMode={displayMode}
          isEditor={isEditorZone}
          onAddToZone={handleAddToZone}
          onSwapZone={onStartSwap ? () => onStartSwap(zoneID) : undefined}
          onChangeDisplayMode={(mode) =>
            onUpdateZone(zoneID, { displayMode: mode })
          }
          onRemoveZone={() => onRemoveZone(zoneID)}
        />
      )}
      {isSwapTarget && (
        <Button
          variant="outlined"
          color="secondary"
          size="large"
          startIcon={<MoveDownOutlinedIcon />}
          onClick={() => onSwapWith?.(zoneID)}
          sx={(theme) => {
            // même voile secondary que le survol d'un bouton outlined de base,
            // posé PAR-DESSUS le gris au lieu de le remplacer
            const tint = (opacity) => {
              const c = alpha(theme.palette.secondary.main, opacity);
              return `linear-gradient(${c}, ${c})`;
            };
            return {
              position: "absolute",
              inset: 0,
              zIndex: 2, // au-dessus des tuiles, de la barre d'onglets et du menu de zone
              borderRadius: "4px",
              borderWidth: 5,
              textTransform: "none",
              color: "common.white",
              backgroundColor: theme.palette.action.active,
              "&:hover": {
                backgroundColor: theme.palette.action.active, // on garde le gris
                backgroundImage: tint(theme.palette.action.hoverOpacity),
              },
              "&.Mui-focusVisible": {
                backgroundImage: tint(theme.palette.action.focusOpacity),
              },
            };
          }}
        >
          {doI18n("pages:ensemble-workspace:swap", i18nRef.current)}
        </Button>
      )}

      {isSwapSource && (
        <Snackbar
          open
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          onClose={(_, reason) => {
            if (reason === "escapeKeyDown") onCancelSwap?.();
          }}
        >
          <Alert
            severity="info"
            action={
              <Button
                size="small"
                variant="outlined"
                color="info"
                onClick={() => onCancelSwap?.()}
              >
                {doI18n("library:pankosmia-rcl:cancel", i18nRef.current)}
              </Button>
            }
          >
            {doI18n("pages:ensemble-workspace:swapping", i18nRef.current)}
          </Alert>
        </Snackbar>
      )}
    </div>
  );
}
