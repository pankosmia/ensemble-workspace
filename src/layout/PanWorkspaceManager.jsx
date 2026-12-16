import { useState, useEffect, Fragment, useContext, useMemo } from "react";
import { Group, Panel } from "react-resizable-panels";
import { Separator } from "react-resizable-panels";
import { getJson } from "pankosmia-lib/http";
import ZoneWithoutSeparator from "./Zone/ZoneWithoutSeparator";
import ZoneWithSeparator from "./Zone/ZoneWithSeparator";
import { useTheme } from "@mui/material";
import { enqueueSnackbar } from "notistack";
import { doI18n } from "pankosmia-lib/i18n";
import MoreHorizOutlinedIcon from "@mui/icons-material/MoreHorizOutlined";
import MoreVertOutlinedIcon from "@mui/icons-material/MoreVertOutlined";
import { i18nContext } from "pankosmia-rcl";

// Swap two zone ids wherever they appear in layout.zoneId, at any depth
function swapIdsIn(node, a, b) {
  if (Array.isArray(node)) return node.map((n) => swapIdsIn(n, a, b));
  if (node === a) return b;
  if (node === b) return a;
  return node;
}

export default function PanWorkspaceManager({
  setModified,
  modified,
  currentLayout,
  setCurrentLayout,
  EditorMuncher,
  editorUnavailable,
}) {
  const { i18nRef } = useContext(i18nContext);
  const theme = useTheme();

  // Derived from the single source of truth, no local copies
  const zones = currentLayout.zones;
  const layoutOrder = currentLayout.layout.order;
  const layoutZoneId = currentLayout.layout.zoneId;
  const initLayout = currentLayout.layout.init;

  const [activeZoneId, setActiveZoneId] = useState(currentLayout.layout.editor);
  // The editing tile is always the first tile of the editor zone, so it is
  // DERIVED from the layout instead of being kept in state. A state copy went
  // stale whenever the layout was rebuilt from outside (e.g. adding a zone
  // from the "Add to workspace" dialog): it kept pointing at the old
  // zone/tile, no tile matched it any more, and the editor disappeared.
  const editorZoneId = currentLayout.layout.editor;
  const editorTileId = currentLayout.zones.find(
    (zone) => zone.id === editorZoneId,
  )?.tiles[0]?.id;
  const editingTile = useMemo(
    () =>
      editorZoneId !== undefined &&
      editorZoneId !== null &&
      editorTileId !== undefined
        ? { zoneId: editorZoneId, tileId: editorTileId }
        : null,
    [editorZoneId, editorTileId],
  );
  // Only reset the active zone when the editor actually changes,
  // not on every layout edit (otherwise changing displayMode would reset it)
  useEffect(() => {
    setActiveZoneId(currentLayout.layout.editor);
  }, [currentLayout.layout.editor]);

  const [metadataSummaries, setMetadataSummaries] = useState(null);

  /* ---------------------------------------------------------------- */
  /* Swap zone                                                          */
  /* ---------------------------------------------------------------- */
  // id of the zone the user started swapping from, or null.
  // Zone ids start at 0: always compare with null, never test truthiness.
  const [swappingZoneId, setSwappingZoneId] = useState(null);

  // Moving a zone remounts it, which would throw away the editor's unsaved
  // changes: while there are some, the editor zone can't be swapped.
  const isSwapLocked = (zoneId) =>
    Boolean(modified) && zoneId === currentLayout.layout.editor;
  const canSwap = zones.length > 1;

  const startSwap = (zoneId) => setSwappingZoneId(zoneId);
  const cancelSwap = () => setSwappingZoneId(null);

  const swapWith = (targetId) => {
    const sourceId = swappingZoneId;
    setSwappingZoneId(null);
    if (sourceId === null || sourceId === targetId) return;
    setCurrentLayout((prev) => ({
      ...prev,
      layout: {
        ...prev.layout,
        // positions are swapped; each zone keeps its tiles, display mode
        // and editor role (layout.editor / editingTile follow the zone id)
        zoneId: swapIdsIn(prev.layout.zoneId, sourceId, targetId),
      },
    }));
  };

  // Leave swap mode if the source zone disappears, or becomes locked
  useEffect(() => {
    if (swappingZoneId === null) return;
    const sourceExists = zones.some((z) => z.id === swappingZoneId);
    if (!sourceExists || isSwapLocked(swappingZoneId)) {
      setSwappingZoneId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zones, swappingZoneId, modified, currentLayout.layout.editor]);

  const swapPropsFor = (zoneId) => ({
    swappingZoneId,
    onStartSwap: canSwap && !isSwapLocked(zoneId) ? startSwap : undefined,
    onSwapWith: isSwapLocked(zoneId) ? undefined : swapWith,
    onCancelSwap: cancelSwap,
  });

  /* ---------------------------------------------------------------- */

  const handleMetadataSaved = async (updated) => {
    // summaries are keyed by path, the entries don't carry local_path themselves
    const newSummary = await getJson(
      `/api/burrito/metadata/summary/${updated}`,
    );
    if (newSummary.ok) {
      setMetadataSummaries((prev) => ({
        ...prev,
        [updated]: newSummary.json,
      }));
      return true;
    } else {
      enqueueSnackbar(
        doI18n(
          "pages:content:metadata_summary_reload_error",
          i18nRef.current,
        ).replace("{path}", updated),
        { variant: "error" },
      );
      return false;
    }
  };

  const updateZone = (id, newZoneData) => {
    setCurrentLayout((prev) => ({
      ...prev,
      zones: prev.zones.map((zone) =>
        zone.id === id ? { ...zone, ...newZoneData } : zone,
      ),
    }));
  };

  const setEditorResource = (zoneId, tileId) => {
    const editorZone = currentLayout.zones.find(
      (zone) => zone.id === currentLayout.layout.editor,
    );
    const editorTile = editorZone?.tiles[0];
    if (!editorZone || !editorTile) {
      throw new Error("Could not find the editor tile.");
    }

    setCurrentLayout((prev) => {
      const previousEditorZone = prev.zones.find(
        (zone) => zone.id === prev.layout.editor,
      );
      const previousEditorTile = previousEditorZone?.tiles[0];
      const selectedZone = prev.zones.find((zone) => zone.id === zoneId);
      const selectedTile = selectedZone?.tiles.find(
        (tile) => tile.id === tileId,
      );
      if (!previousEditorZone || !previousEditorTile || !selectedTile) {
        throw new Error("Could not find the selected or editor tile.");
      }

      if (
        previousEditorZone.id === zoneId &&
        previousEditorTile.id === tileId
      ) {
        return prev;
      }

      return {
        ...prev,
        zones: prev.zones.map((zone) => {
          if (
            zone.id !== previousEditorZone.id &&
            zone.id !== selectedZone.id
          ) {
            return zone;
          }

          return {
            ...zone,
            tiles: zone.tiles.map((tile) => {
              if (
                zone.id === previousEditorZone.id &&
                tile.id === previousEditorTile.id
              ) {
                return { ...tile, src: selectedTile.src };
              }
              if (zone.id === selectedZone.id && tile.id === tileId) {
                return { ...tile, src: previousEditorTile.src };
              }
              return tile;
            }),
          };
        }),
      };
    });
    // editingTile follows automatically (derived from the layout)
    setActiveZoneId(editorZone.id);
  };

  const removeZone = (id) => {
    setCurrentLayout((prev) => ({
      ...prev,
      zones: prev.zones.filter((zone) => zone.id !== id),
      layout: {
        ...prev.layout,
        // also drop the id from the grid, and remove slots that become empty
        zoneId: prev.layout.zoneId
          .map((slot) => slot.filter((zId) => zId !== id))
          .filter((slot) => slot.length > 0),
      },
    }));
  };

  const getZone = (id) => zones.find((z) => z.id === id);

  useEffect(() => {
    async function getSummaries() {
      const fullMetadataResponse = await getJson(
        `/api/burrito/metadata/summaries`,
      );
      if (fullMetadataResponse.ok) {
        setMetadataSummaries(fullMetadataResponse.json);
      } else {
        throw new Error("test");
      }
    }
    getSummaries();
  }, []);

  // Props shared by every zone, whichever wrapper renders it
  const zonePropsFor = (zone) => ({
    summaries: metadataSummaries,
    zone,
    zoneID: zone.id,
    layout: currentLayout.layout,
    removeZone,
    activeZoneId,
    setActiveZoneId,
    editingTile,
    updateZone,
    setEditorResource,
    setModified,
    modified,
    onMetadataSaved: handleMetadataSaved,
    EditorMuncher,
    editorUnavailable,
    ...swapPropsFor(zone.id),
  });

  return (
    metadataSummaries && (
      <div
        style={{
          height: "100%",
          width: "100%",
          background: theme.palette.primary.main,
        }}
      >
        <Group
          style={{ height: "100%", width: "100%" }}
          orientation={initLayout}
        >
          {layoutZoneId.map((arrayIds, idArr) => {
            if (arrayIds.length > 1) {
              let posibleSeparator;
              if (idArr > 0) {
                posibleSeparator =
                  initLayout === "vertical" ? (
                    <Separator
                      key={`sep-${idArr}`}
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
                      key={`sep-${idArr}`}
                      className="workspace-separator"
                      style={{ background: theme.palette.primary.light }}
                    >
                      <MoreVertOutlinedIcon
                        fontSize="small"
                        sx={{ color: theme.palette.primary.contrastText }}
                      />
                    </Separator>
                  );
              }
              return (
                <Fragment key={`slot-${idArr}`}>
                  {posibleSeparator}
                  <Panel id={`inside-${String(idArr)}`}>
                    <Group
                      style={{ height: "100%" }}
                      orientation={layoutOrder[idArr] ?? "horizontal"}
                    >
                      {arrayIds.map((idZ, id2) => {
                        const zone = getZone(idZ);
                        if (!zone) return null;
                        if (id2 > 0) {
                          return (
                            <ZoneWithSeparator
                              key={`zone-${zone.id}`}
                              orientation={layoutOrder[idArr] ?? "horizontal"}
                              {...zonePropsFor(zone)}
                            />
                          );
                        }
                        return (
                          <ZoneWithoutSeparator
                            key={`zone-${zone.id}`}
                            {...zonePropsFor(zone)}
                          />
                        );
                      })}
                    </Group>
                  </Panel>
                </Fragment>
              );
            }

            const zone = getZone(arrayIds[0]);
            if (!zone) return null;
            if (idArr > 0) {
              return (
                <ZoneWithSeparator
                  key={`zone-${zone.id}`}
                  orientation={initLayout}
                  {...zonePropsFor(zone)}
                />
              );
            }
            return (
              <ZoneWithoutSeparator
                key={`zone-${zone.id}`}
                {...zonePropsFor(zone)}
              />
            );
          })}
        </Group>
      </div>
    )
  );
}
