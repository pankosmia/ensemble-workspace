import { useContext, useState } from "react";
import { Divider, IconButton, useTheme } from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import { enqueueSnackbar } from "notistack";
import { PanMenuWrapper, i18nContext } from "pankosmia-rcl";
import { doI18n } from "pankosmia-lib/i18n";
import IconLayout from "../Icons/IconLayout";
import NavMenuItem from "./NavMenuItem";
import AddRessourceWrapper from "../AddToWorkspace/AddRessourceWrapper";
import WorkspaceThreeEditorRight from "../AddToWorkspace/Layout/Icons_three_resources/WorkspaceThreEditorRight";
import NewWorkspaceDialog from "../Workspaces/NewWorkspaceDialog";
import OpenWorkspaceDialog from "../Workspaces/OpenWorkspaceDialog";
import SaveWorkspaceDialog from "../Workspaces/SaveWorkspaceDialog";
import BrokenWorkspaceDialog from "../Workspaces/BrokenWorkspaceDialog";
import { EMPTY_LAYOUT } from "../Workspaces/workspaces";
import { editorPathOf, resourceExists } from "../Workspaces/editorResource";

export default function LayoutMenu({
  menu,
  currentLayout,
  metadataSummaries,
  setCurrentLayout,
  modified = false, // unsaved changes in the editor
  savedWorkspaces, // from useSavedWorkspaces(), owned by App
  editorMissing = false, // from App: the open workspace's editor project is gone
}) {
  const theme = useTheme();
  const { i18nRef } = useContext(i18nContext);
  const secondary = theme.palette.secondary.main;
  const t = (key) => doI18n(`pages:ensemble-workspace:${key}`, i18nRef.current);

  const [selectDialogRessourceOpen, setSelectDialogRessourceOpen] =
    useState(false);
  const [layoutDialogOpen, setLayoutDialogOpen] = useState(false);

  // Workspaces (list + open workspace id are stored in the client settings)
  const {
    workspaces,
    currentWorkspaceId,
    loaded,
    saveWorkspace,
    deleteWorkspace,
    setCurrentWorkspaceId,
  } = savedWorkspaces;
  const [workspaceDialog, setWorkspaceDialog] = useState(null); // "new" | "open" | "save" | null
  const closeWorkspaceDialog = () => setWorkspaceDialog(null);

  // "Workspace cannot be opened" (its editor project is not installed):
  //  - the open one (editorMissing, e.g. on arrival): shown whenever no other
  //    workspace dialog is up, so cancelling "New workspace" comes back to it;
  //    it goes away once New sets an empty layout
  //  - a saved one picked in Open (brokenPicked): not loaded, Cancel keeps
  //    the current workspace
  const [brokenPicked, setBrokenPicked] = useState(false);

  const startNewFromBroken = () => {
    setBrokenPicked(false);
    // no "save changes first" check: it was passed to reach Open, and a
    // broken workspace has nothing to save
    setWorkspaceDialog("new");
  };

  const openWorkspaceDialog = (name) => {
    menu.close();
    // New and Open replace the layout: the editor's unsaved text would be lost
    if ((name === "new" || name === "open") && modified) {
      enqueueSnackbar(t("save_changes_first"), { variant: "warning" });
      return;
    }
    setWorkspaceDialog(name);
  };

  const storageError = (error) => {
    console.error(error);
    enqueueSnackbar(t("workspace_storage_error"), { variant: "error" });
  };

  // New: empty layout, none open (the next save creates a new workspace),
  // then pick a resource to add
  const handleStartNew = () => {
    closeWorkspaceDialog();
    setCurrentLayout(structuredClone(EMPTY_LAYOUT));
    setSelectDialogRessourceOpen(true);
    setCurrentWorkspaceId(null).catch(storageError);
  };

  // Open: show it now, and remember it for the next visit
  const handleOpen = async (workspace) => {
    closeWorkspaceDialog();
    const editorPath = editorPathOf(workspace.layout);
    if (editorPath) {
      let exists = true;
      try {
        exists = await resourceExists(editorPath);
      } catch (error) {
        // can't tell (network): open it, App reports what goes wrong
        console.error(error);
      }
      if (!exists) {
        setBrokenPicked(true);
        return;
      }
    }
    setCurrentLayout(structuredClone(workspace.layout));
    setCurrentWorkspaceId(workspace.id).catch(storageError);
  };

  // Save: also makes it the open workspace (later saves update this one)
  const handleSave = async (workspace) => {
    closeWorkspaceDialog();
    try {
      await saveWorkspace(workspace);
      enqueueSnackbar(t("workspace_saved"), { variant: "success" });
    } catch (error) {
      storageError(error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteWorkspace(id);
    } catch (error) {
      storageError(error);
    }
  };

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
          label={t("layout")}
          onClick={() => {
            menu.close();
            setLayoutDialogOpen(true);
          }}
        />
        <Divider />
        <NavMenuItem
          label={t("new_workspace")}
          onClick={() => openWorkspaceDialog("new")}
        />
        <NavMenuItem
          label={t("open_workspace")}
          onClick={() => openWorkspaceDialog("open")}
        />
        <NavMenuItem
          label={t("save_workspace")}
          onClick={() => openWorkspaceDialog("save")}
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
      <NewWorkspaceDialog
        open={workspaceDialog === "new"}
        onClose={closeWorkspaceDialog}
        onStart={handleStartNew}
      />
      <OpenWorkspaceDialog
        open={workspaceDialog === "open"}
        onClose={closeWorkspaceDialog}
        workspaces={workspaces}
        currentWorkspaceId={currentWorkspaceId}
        loaded={loaded}
        onOpen={handleOpen}
        onDelete={handleDelete}
        metadataSummaries={metadataSummaries}
      />
      <SaveWorkspaceDialog
        open={workspaceDialog === "save"}
        onClose={closeWorkspaceDialog}
        currentLayout={currentLayout}
        workspaces={workspaces}
        currentWorkspaceId={currentWorkspaceId}
        loaded={loaded}
        onSave={handleSave}
      />
      <BrokenWorkspaceDialog
        open={brokenPicked || (editorMissing && workspaceDialog === null)}
        canCancel={brokenPicked}
        onCancel={() => setBrokenPicked(false)}
        onStartNew={startNewFromBroken}
      />
    </>
  );
}
