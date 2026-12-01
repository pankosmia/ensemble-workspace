import { useState } from "react";
import SelectRessourceDialog from "./SelectRessourcesDialog";
import LayoutSelectionDialog from "./Layout/LayoutSelectionDialog";

export default function AddRessourceWrapper({
  setCurrentLayout,
  currentLayout,
  selectDialogRessourceOpen,
  setSelectDialogRessourceOpen,
}) {
  const [layoutDialogOpen, setLayoutDialogOpen] = useState(false);
  const [newRessource, setNewRessource] = useState("_local_/_local_/en_bsb");

  return (
    <>
      <SelectRessourceDialog
        selectDialogRessourceOpen={selectDialogRessourceOpen}
        setSelectDialogRessourceOpen={setSelectDialogRessourceOpen}
        setLayoutDialogOpen={setLayoutDialogOpen}
        setNewRessource={setNewRessource}
      />
      <LayoutSelectionDialog
        setCurrentLayout={setCurrentLayout}
        currentLayout={currentLayout}
        layoutDialogOpen={layoutDialogOpen}
        setLayoutDialogOpen={setLayoutDialogOpen}
        newRessource={newRessource}
      />
    </>
  );
}
