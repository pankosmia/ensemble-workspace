import {
  PanBasicDialog,
  i18nContext,
  PanDialogActionsArray,
} from "pankosmia-rcl";
import layoutLib from "./LayoutLib.json";
import { Button } from "@mui/material";
import { useContext } from "react";
import { doI18n } from "pankosmia-lib/i18n";

export default function LayoutSelectionDialog({
  setCurrentLayout,
  currentLayout,
  layoutDialogOpen,
  setLayoutDialogOpen,
  newRessource,
}) {
  const { i18nRef } = useContext(i18nContext);

  function goToNewLayout([count, variant]) {
    const template = structuredClone(layoutLib[count][variant]);
    const editorId = template.layout.editor;

    const oldEditor = currentLayout.zones.find(
      (z) => z.id === currentLayout.layout.editor,
    );
    const others = currentLayout.zones.filter((z) => z !== oldEditor);

    const newZone = {
      orientation: null,
      order: [0],
      tiles: [{ id: 0, name: "Tile 1", src: newRessource }],
    };

    // ids the template has, minus the editor's
    const freeIds = template.zones
      .map((z) => z.id)
      .filter((id) => id !== editorId);

    template.zones = [
      { ...oldEditor, id: editorId },
      ...[...others, newZone].map((z, i) => ({ ...z, id: freeIds[i] })),
    ].sort((a, b) => a.id - b.id); // zones[i].id === i again

    setCurrentLayout(template);
    setLayoutDialogOpen(false);
  }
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
      <Button onClick={() => goToNewLayout(["2", 2])}>goto22</Button>
    </PanBasicDialog>
  );
}
