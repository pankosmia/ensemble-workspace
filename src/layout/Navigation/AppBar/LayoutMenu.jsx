import { useContext, useState } from "react";
import { IconButton, useTheme } from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import { PanMenuWrapper, i18nContext } from "pankosmia-rcl";
import { doI18n } from "pankosmia-lib/i18n";
import IconLayout from "../Icons/IconLayout";
import NavMenuItem from "./NavMenuItem";
import AddRessourceWrapper from "../AddToWorkspace/AddRessourceWrapper";
import WorkspaceThreeEditorRight from "../AddToWorkspace/Layout/Icons_three_resources/WorkspaceThreEditorRight";

///test

export default function LayoutMenu({ menu, currentLayout, setCurrentLayout }) {
  const theme = useTheme();
  const { i18nRef } = useContext(i18nContext);
  const secondary = theme.palette.secondary.main;

  const [selectDialogRessourceOpen, setSelectDialogRessourceOpen] =
    useState(false);
  const [layoutDialogOpen, setLayoutDialogOpen] = useState(false);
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
            setSelectDialogRessourceOpen(true);
          }}
        />
        <NavMenuItem
          icon={<WorkspaceThreeEditorRight />}
          label={doI18n("pages:ensemble-workspace:layout", i18nRef.current)}
          onClick={() => {
            menu.close();
            setLayoutDialogOpen(true);
          }}
        />
      </PanMenuWrapper>
      <AddRessourceWrapper
        currentLayout={currentLayout}
        setCurrentLayout={setCurrentLayout}
        selectDialogRessourceOpen={selectDialogRessourceOpen}
        setSelectDialogRessourceOpen={setSelectDialogRessourceOpen}
        layoutDialogOpen={layoutDialogOpen}
        setLayoutDialogOpen={setLayoutDialogOpen}
      />
    </>
  );
}
