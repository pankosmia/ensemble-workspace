import { useContext, useState } from "react";
import { IconButton, useTheme } from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import { PanMenuWrapper, i18nContext } from "pankosmia-rcl";
import { doI18n } from "pankosmia-lib/i18n";
import IconLayout from "../Icons/IconLayout";
import NavMenuItem from "./NavMenuItem";
import LayoutSelectionDialog from "../AddToWorkspace/Layout/LayoutSelectionDialog";

///test

export default function LayoutMenu({ menu, currentLayout, setCurrentLayout }) {
  const theme = useTheme();
  const { i18nRef } = useContext(i18nContext);
  const secondary = theme.palette.secondary.main;

  const [layoutDialogOpen, setLayoutDialogOpen] = useState(false);
  const newRessource = "_local_/_local_/en_bsb";

  return (
    <>
      <IconButton
        color="inherit"
        onClick={menu.open}
        sx={{
          backgroundColor: secondary,
          "&:hover": { backgroundColor: secondary },
        }}
      >
        <IconLayout />
      </IconButton>
      <PanMenuWrapper
        anchorEl={menu.anchorEl}
        setIsOpen={menu.setIsOpen}
        isOpen={menu.isOpen}
      >
        <NavMenuItem
          icon={<AddOutlinedIcon />}
          label={doI18n("library:pankosmia-rcl:add_workspace", i18nRef.current)}
          onClick={() => {
            menu.close();
            setLayoutDialogOpen(true);
          }}
        />
      </PanMenuWrapper>
      <LayoutSelectionDialog
        currentLayout={currentLayout}
        setCurrentLayout={setCurrentLayout}
        layoutDialogOpen={layoutDialogOpen}
        setLayoutDialogOpen={setLayoutDialogOpen}
        newRessource={newRessource}
      />
    </>
  );
}
