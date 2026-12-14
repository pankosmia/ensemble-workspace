import { useState, useEffect, Fragment, useContext } from "react";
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

export default function PanWorkspaceManager({
  setModified,
  modified,
  currentLayout,
  setCurrentLayout,
  EditorMuncher,
}) {
  const { i18nRef } = useContext(i18nContext);
  const theme = useTheme();

  // Derived from the single source of truth, no local copies
  const zones = currentLayout.zones;
  const layoutOrder = currentLayout.layout.order;
  const layoutZoneId = currentLayout.layout.zoneId;
  const initLayout = currentLayout.layout.init;

  const [activeZoneId, setActiveZoneId] = useState(currentLayout.layout.editor);
  const [editingTile, setEditingTile] = useState(() => {
    const editorZone = currentLayout.zones.find(
      (zone) => zone.id === currentLayout.layout.editor,
    );
    const firstTile = editorZone?.tiles[0];
    return firstTile ? { zoneId: editorZone.id, tileId: firstTile.id } : null;
  });
  // Only reset the active zone when the editor actually changes,
  // not on every layout edit (otherwise changing displayMode would reset it)
  useEffect(() => {
    setActiveZoneId(currentLayout.layout.editor);
  }, [currentLayout.layout.editor]);

  const [metadataSummaries, setMetadataSummaries] = useState(null);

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
    setEditingTile({ zoneId: editorZone.id, tileId: editorTile.id });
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
                              summaries={metadataSummaries}
                              zone={zone}
                              zoneID={zone.id}
                              layout={currentLayout.layout}
                              orientation={layoutOrder[idArr] ?? "horizontal"}
                              removeZone={removeZone}
                              activeZoneId={activeZoneId}
                              setActiveZoneId={setActiveZoneId}
                              editingTile={editingTile}
                              updateZone={updateZone}
                              setEditorResource={setEditorResource}
                              setModified={setModified}
                              modified={modified}
                              onMetadataSaved={handleMetadataSaved}
                              EditorMuncher={EditorMuncher}
                            />
                          );
                        } else {
                          return (
                            <ZoneWithoutSeparator
                              key={`zone-${zone.id}`}
                              summaries={metadataSummaries}
                              zone={zone}
                              zoneID={zone.id}
                              layout={currentLayout.layout}
                              removeZone={removeZone}
                              activeZoneId={activeZoneId}
                              setActiveZoneId={setActiveZoneId}
                              editingTile={editingTile}
                              updateZone={updateZone}
                              setEditorResource={setEditorResource}
                              setModified={setModified}
                              modified={modified}
                              onMetadataSaved={handleMetadataSaved}
                              EditorMuncher={EditorMuncher}
                            />
                          );
                        }
                      })}
                    </Group>
                  </Panel>
                </Fragment>
              );
            } else {
              const zone = getZone(arrayIds[0]);
              if (!zone) return null;
              if (idArr > 0) {
                return (
                  <ZoneWithSeparator
                    key={`zone-${zone.id}`}
                    summaries={metadataSummaries}
                    zone={zone}
                    zoneID={zone.id}
                    orientation={initLayout}
                    layout={currentLayout.layout}
                    activeZoneId={activeZoneId}
                    setActiveZoneId={setActiveZoneId}
                    editingTile={editingTile}
                    removeZone={removeZone}
                    updateZone={updateZone}
                    setEditorResource={setEditorResource}
                    setModified={setModified}
                    modified={modified}
                    onMetadataSaved={handleMetadataSaved}
                    EditorMuncher={EditorMuncher}
                  />
                );
              } else {
                return (
                  <ZoneWithoutSeparator
                    key={`zone-${zone.id}`}
                    summaries={metadataSummaries}
                    zone={zone}
                    layout={currentLayout.layout}
                    zoneID={zone.id}
                    removeZone={removeZone}
                    activeZoneId={activeZoneId}
                    setActiveZoneId={setActiveZoneId}
                    editingTile={editingTile}
                    updateZone={updateZone}
                    setEditorResource={setEditorResource}
                    setModified={setModified}
                    modified={modified}
                    onMetadataSaved={handleMetadataSaved}
                    EditorMuncher={EditorMuncher}
                  />
                );
              }
            }
          })}
        </Group>
      </div>
    )
  );
}
