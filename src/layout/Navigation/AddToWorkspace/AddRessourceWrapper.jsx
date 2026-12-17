import { useMemo, useState } from "react";
import SelectRessourceDialog, { isObsFlavor } from "./SelectRessourcesDialog";
import LayoutSelectionDialog from "./Layout/LayoutSelectionDialog";
import { describeLayout } from "../Workspaces/workspaces";

// metadataSummaries is either { [local_path]: summary } or [{ local_path, ... }]
function flavorOf(summaries, path) {
  if (!summaries) return undefined;
  if (Array.isArray(summaries))
    return summaries.find((s) => s.local_path === path)?.flavor;
  return summaries[path]?.flavor;
}

export default function AddRessourceWrapper({
  setCurrentLayout,
  currentLayout,
  selectDialogRessourceOpen,
  setSelectDialogRessourceOpen,
  layoutDialogOpen,
  setLayoutDialogOpen,
  metadataSummaries,
}) {
  const [newRessource, setNewRessource] = useState(null);

  // The workspace's mode comes from what is already in it:
  //  - empty (new workspace)   → null: every flavor can be picked
  //  - holds an OBS resource   → true: OBS flavors only
  //  - anything else           → false: non-OBS flavors only
  // So the first pick sets the mode, and a saved workspace keeps it.
  const obsMode = useMemo(() => {
    const { editor, resources } = describeLayout(currentLayout);
    const srcs = [editor, ...resources].filter(Boolean);
    if (srcs.length === 0) return null;
    return srcs.some((path) => isObsFlavor(flavorOf(metadataSummaries, path)));
  }, [currentLayout, metadataSummaries]);

  // Clear the pending resource so a later layout-only change doesn't add it
  function handleLayoutDialogOpen(open) {
    if (!open) setNewRessource(null);
    setLayoutDialogOpen(open);
  }

  return (
    <>
      <SelectRessourceDialog
        selectDialogRessourceOpen={selectDialogRessourceOpen}
        setSelectDialogRessourceOpen={setSelectDialogRessourceOpen}
        setLayoutDialogOpen={handleLayoutDialogOpen}
        setNewRessource={setNewRessource}
        obsMode={obsMode}
      />
      <LayoutSelectionDialog
        setCurrentLayout={setCurrentLayout}
        currentLayout={currentLayout}
        layoutDialogOpen={layoutDialogOpen}
        setLayoutDialogOpen={handleLayoutDialogOpen}
        newRessource={newRessource}
      />
    </>
  );
}
