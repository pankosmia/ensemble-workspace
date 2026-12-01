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

export default function LayoutSelectionDialog({
  setCurrentLayout,
  currentLayout,
  layoutDialogOpen,
  setLayoutDialogOpen,
}) {
  const { i18nRef } = useContext(i18nContext);
  const [selected, setSelected] = useState(null);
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

    template.zones = [
      { ...oldEditor, id: editorId },
      ...others.map((z, i) => ({ ...z, id: freeIds[i] })),
    ].sort((a, b) => a.id - b.id); // zones[i].id === i again

    setCurrentLayout(template);
    setLayoutDialogOpen(false);
  }
  // key "N" in LayoutLib = N resource zones + the editor
  const availableLayouts = layouts.filter(
    ({ key }) => key[0] === String(currentLayout.zones.length - 1),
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
              exclusive
              value={selected}
              onChange={(_, value) => {
                if (!value) return;
                setSelected(value);
                goToNewLayout(value.split("-"));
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
