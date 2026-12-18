import { Box, Fab, Typography } from "@mui/material";
import { getJson } from "pankosmia-lib/http";
import { doI18n } from "pankosmia-lib/i18n";
import {
  PanAdvancedDialog,
  PanDialogActionsArray,
  i18nContext,
  PanListTable,
  SelectRessourcesHeader,
} from "pankosmia-rcl";
import { useContext, useEffect, useMemo, useState } from "react";

/* ------------------------------------------------------------------ */
/* Which flavors belong to which selection mode                        */
/* ------------------------------------------------------------------ */
export const obsFlavors = [
  "textStories",
  "x-obsarticles",
  "x-obsquestions",
  "x-obsnotes",
];

/* ------------------------------------------------------------------ */
/* Which flavors are not shown in any mode                            */
/* ------------------------------------------------------------------ */
const hiddenFlavors = [
  "x-obsimages",
  "x-printspec",
  "?",
  "x-peripheralArticles",
];

// Stable empty array, so a missing `excludeSources` doesn't change identity each render
const NO_EXCLUDED = [];

export const isObsFlavor = (flavor) => obsFlavors.includes(flavor);

/* ------------------------------------------------------------------ */
/* Dialog                                                              */
/*                                                                     */
/* Two ways to use it:                                                 */
/*  - Workspace (AddRessourceWrapper): pass setLayoutDialogOpen →      */
/*    picking a resource opens the layout dialog, and the "Add" Fab    */
/*    is shown.                                                        */
/*  - Zone menu (MenuZone): omit setLayoutDialogOpen → picking a       */
/*    resource only calls setNewRessource(path) and closes; no Fab.    */
/*                                                                     */
/* obsMode:                                                            */
/*  - false (default): every flavor except OBS ones                    */
/*  - true: OBS flavors only                                           */
/*  - null: every flavor (new/empty workspace); the pick then decides  */
/*    the mode and is reported through onObsModeChange(isObs)          */
/* hiddenFlavors are never shown.                                      */
/*                                                                     */
/* Search and filter chips: SelectRessourcesHeader (pankosmia-rcl).    */
/* ------------------------------------------------------------------ */
export default function SelectRessourceDialog({
  selectDialogRessourceOpen,
  setSelectDialogRessourceOpen,
  setLayoutDialogOpen, // optional
  setNewRessource, // optional
  obsMode = false, // true | false | null (see above)
  onObsModeChange, // optional: (isObs) => void, called when obsMode is null
  excludeSources, // optional: local paths to hide (e.g. already in the zone)
}) {
  const [summaries, setSummaries] = useState(null);
  // filtered list reported by the header; null until it has reported once
  const [filtered, setFiltered] = useState(null);
  const { i18nRef } = useContext(i18nContext);

  const excluded = Array.isArray(excludeSources) ? excludeSources : NO_EXCLUDED;
  const hasLayoutStep = typeof setLayoutDialogOpen === "function";

  const closeDialog = () => setSelectDialogRessourceOpen?.(false);

  const handleItemClick = (entry) => {
    if (!entry?.local_path) return;
    // set the mode first, so the layout step already sees it
    if (obsMode === null) onObsModeChange?.(isObsFlavor(entry.flavor));
    setNewRessource?.(entry.local_path);
    closeDialog();
    if (hasLayoutStep) setLayoutDialogOpen(true);
  };

  useEffect(() => {
    if (!selectDialogRessourceOpen) return;
    // the header (and its filters) is rebuilt on each opening:
    // drop the list it reported last time
    setFiltered(null);
    let cancelled = false;

    async function getSummaries() {
      try {
        const sum = await getJson("/api/burrito/metadata/summaries");
        if (!cancelled && sum?.ok && sum.json) {
          setSummaries(
            Object.entries(sum.json).map(([path, content]) => ({
              ...content,
              local_path: path,
            })),
          );
        }
      } catch (err) {
        console.error("SelectRessourceDialog: could not load summaries", err);
      }
    }

    getSummaries();
    return () => {
      cancelled = true;
    };
  }, [selectDialogRessourceOpen]);

  // What this mode may show; the header filters within it
  const modeSummaries = useMemo(
    () =>
      (summaries ?? []).filter((r) => {
        if (hiddenFlavors.includes(r.flavor)) return false;
        if (excluded.includes(r.local_path)) return false;
        if (obsMode === null) return true; // new workspace: any flavor
        return obsMode ? isObsFlavor(r.flavor) : !isObsFlavor(r.flavor);
      }),
    [summaries, obsMode, excluded],
  );

  // until the header reports, show everything (no "empty list" flash)
  const shown = filtered ?? modeSummaries;

  // Forces PanListTable to remount when the shown result changes
  const listKey = shown.map((r) => r.local_path).join("|");

  /* Fixed at the top of the dialog: add button, search and filters */
  const header = (
    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
      <SelectRessourcesHeader list={modeSummaries} onFilter={setFiltered} />
    </Box>
  );

  return (
    <PanAdvancedDialog
      titleLabel={doI18n(
        "pages:ensemble-workspace:add_to_workspace",
        i18nRef.current,
      )}
      isOpen={Boolean(selectDialogRessourceOpen)}
      closeFn={closeDialog}
      fullHeight
      header={header}
      actionsButtonArray={PanDialogActionsArray({
        onlyCloseButton: true,
        closeFn: closeDialog,
        closeLabel: doI18n("library:pankosmia-rcl:cancel", i18nRef.current),
      })}
    >
      {summaries && (
        <PanListTable
          key={listKey}
          list={shown}
          onItemClick={handleItemClick}
        />
      )}
    </PanAdvancedDialog>
  );
}
