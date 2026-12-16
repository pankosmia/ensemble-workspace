import {
  PanBasicDialog,
  i18nContext,
  PanDialogActionsArray,
} from "pankosmia-rcl";
import Box from "@mui/material/Box";
import ToggleButton from "@mui/material/ToggleButton";
import { useContext, useEffect } from "react";
import { doI18n } from "pankosmia-lib/i18n";
import {
  layouts,
  findLayoutKey,
  getLayoutTemplate,
  layoutCountKey,
} from "./LayoutSelectionUtils";
import { ToggleButtonGroup } from "@mui/material";

// Accepts a src string, a tile-like object, or an array of either
function toTiles(res) {
  return (Array.isArray(res) ? res : [res])
    .filter(Boolean)
    .map((r, i) =>
      typeof r === "string" ? { id: i, src: r } : { ...r, id: i },
    );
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

  function goToNewLayout(key) {
    const template = getLayoutTemplate(key);
    if (!template) return;
    const editorId = template.layout.editor;

    // undefined when the workspace is empty (first resource)
    const oldEditor = currentLayout.zones.find(
      (z) => z.id === currentLayout.layout.editor,
    );
    const others = currentLayout.zones.filter((z) => z !== oldEditor);

    // ids the template has, minus the editor's
    const freeIds = template.zones
      .map((z) => z.id)
      .filter((id) => id !== editorId);

    const zones = [
      ...(oldEditor ? [{ ...oldEditor, id: editorId }] : []),
      ...others.map((z, i) => ({ ...z, id: freeIds[i] })),
    ];

    if (hasNew) {
      // no editor yet: the new resource becomes the editor zone;
      // otherwise it takes the next free id of the template
      const newId = oldEditor ? freeIds[others.length] : editorId;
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
  }

  // layouts for the number of zones we will have ("-1" for a single zone)
  const countKey = layoutCountKey(targetCount);
  const availableLayouts = layouts.filter(({ key }) => key[0] === countKey);
  const groups = Object.entries(
    Object.groupBy(availableLayouts, ({ group }) => group),
  );

  // Only one layout fits the new resource: apply it without asking.
  // (Not without a new resource: that single layout is already the current one,
  // and the "Layout" menu entry would then seem to do nothing.)
  const onlyKey =
    hasNew && availableLayouts.length === 1
      ? availableLayouts[0].key.join("-")
      : null;

  useEffect(() => {
    if (!layoutDialogOpen || !onlyKey) return;
    const cut = onlyKey.lastIndexOf("-");
    goToNewLayout([onlyKey.slice(0, cut), onlyKey.slice(cut + 1)]);
    // goToNewLayout is rebuilt each render; it only needs to run on opening
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutDialogOpen, onlyKey]);

  return (
    <PanBasicDialog
      titleLabel={doI18n(
        "pages:ensemble-workspace:select_layout",
        i18nRef.current,
      )}
      // stays closed while the single layout is applied, so it doesn't flash
      isOpen={layoutDialogOpen && !onlyKey}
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
              onChange={(_, value) => {
                if (!value) return;
                // "-1-0".split("-") would break the "-1": split on the last dash
                const cut = value.lastIndexOf("-");
                goToNewLayout([value.slice(0, cut), value.slice(cut + 1)]);
              }}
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
