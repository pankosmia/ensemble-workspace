import {
  PanBasicDialog,
  i18nContext,
  PanDialogActionsArray,
} from "pankosmia-rcl";
import Box from "@mui/material/Box";
import ToggleButton from "@mui/material/ToggleButton";
import layoutLib from "./LayoutLib.json";
import { useContext, useState } from "react";
import { doI18n } from "pankosmia-lib/i18n";
import { layouts } from "./LayoutSelectionUtils";
import { ToggleButtonGroup } from "@mui/material";

// Accepts a src string, a tile-like object, or an array of either
function toTiles(res) {
  return (Array.isArray(res) ? res : [res])
    .filter(Boolean)
    .map((r, i) =>
      typeof r === "string" ? { id: i, src: r } : { ...r, id: i },
    );
}

// What defines a layout: main orientation, zones per slot,
// and the orientation inside a slot (only when it holds 2+ zones)
const layoutShape = (l) =>
  JSON.stringify({
    init: l.init,
    slots: l.zoneId.map((slot) => slot.length),
    order: l.zoneId.map((slot, i) =>
      slot.length > 1 ? (l.order?.[i] ?? "horizontal") : null,
    ),
  });

function findLayoutKey(layout) {
  const target = layoutShape(layout);
  const count = String(layout.zoneId.flat().length - 1);
  const i = (layoutLib[count] ?? []).findIndex(
    (t) => layoutShape(t.layout) === target,
  );
  return i === -1 ? null : `${count}-${i}`;
}
export default function LayoutSelectionDialog({
  setCurrentLayout,
  currentLayout,
  layoutDialogOpen,
  setLayoutDialogOpen,
  newRessource,
}) {
  const { i18nRef } = useContext(i18nContext);

  const newTiles = newRessource ? toTiles(newRessource) : [];
  const hasNew = newTiles.length > 0;
  const iconSelected = hasNew ? null : findLayoutKey(currentLayout.layout);
  const targetCount = currentLayout.zones.length + (hasNew ? 1 : 0);
  console.log(iconSelected);
  function goToNewLayout([count, variant]) {
    const template = structuredClone(layoutLib[count][variant]);
    const editorId = template.layout.editor;

    const oldEditor = currentLayout.zones.find(
      (z) => z.id === currentLayout.layout.editor,
    );
    const others = currentLayout.zones.filter((z) => z !== oldEditor);

    // ids the template has, minus the editor's
    const freeIds = template.zones
      .map((z) => z.id)
      .filter((id) => id !== editorId);

    const zones = [
      { ...oldEditor, id: editorId },
      ...others.map((z, i) => ({ ...z, id: freeIds[i] })),
    ];

    // The new zone takes the last free id of the template
    if (hasNew) {
      const newId = freeIds[others.length];
      const shell = template.zones.find((z) => z.id === newId);

      zones.push({
        id: newId,
        orientation:
          newTiles.length > 1 ? (shell?.orientation ?? "vertical") : null,
        order: newTiles.map((t) => t.id),
        tiles: newTiles,
      });
    }

    template.zones = zones.sort((a, b) => a.id - b.id);
    setCurrentLayout(template);
    setLayoutDialogOpen(false);
    console.log(template);
  }

  const availableLayouts = layouts.filter(
    ({ key }) => key[0] === String(targetCount - 1),
  );
  const groups = Object.entries(
    Object.groupBy(availableLayouts, ({ group }) => group),
  );

  return (
    <PanBasicDialog
      titleLabel={doI18n(
        "pages:ensemble-workspace:select_layout",
        i18nRef.current,
      )}
      isOpen={layoutDialogOpen}
      closeFn={() => setLayoutDialogOpen(false)}
      actionsButtonArray={PanDialogActionsArray({
        onlyCloseButton: true,
        closeFn: () => setLayoutDialogOpen(false),
        closeLabel: doI18n("library:pankosmia-rcl:cancel", i18nRef.current),
      })}
    >
      <Box
        sx={{
          display: "grid",
          justifyContent: "center",
          justifyItems: "start",
        }}
      >
        {groups.map(([name, items]) => (
          <Box key={name} sx={{ paddingBottom: 1 }}>
            <ToggleButtonGroup
              value={iconSelected}
              exclusive
              onChange={(_, value) => value && goToNewLayout(value.split("-"))}
            >
              {items.map(({ key, Icon }) => (
                <ToggleButton key={key.join("-")} value={key.join("-")}>
                  <Icon />
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>
        ))}
      </Box>
    </PanBasicDialog>
  );
}
