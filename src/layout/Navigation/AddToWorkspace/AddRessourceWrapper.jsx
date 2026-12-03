import { useState } from "react";
import SelectRessourceDialog from "./SelectRessourcesDialog";
import LayoutSelectionDialog from "./Layout/LayoutSelectionDialog";

export default function AddRessourceWrapper({
  setCurrentLayout,
  currentLayout,
  selectDialogRessourceOpen,
  setSelectDialogRessourceOpen,
  layoutDialogOpen,
  setLayoutDialogOpen,
}) {
  const [newRessource, setNewRessource] = useState(null);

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
