import {
  Box,
  Chip,
  Fab,
  InputAdornment,
  ListItemIcon,
  ListItemText,
  MenuItem,
  MenuList,
  Popover,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import { getJson } from "pankosmia-lib/http";
import { doI18n } from "pankosmia-lib/i18n";
import {
  PanAdvancedDialog,
  PanDialogActionsArray,
  i18nContext,
  PanListTable,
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

/* ------------------------------------------------------------------ */
/* Each getter returns an ARRAY of values for one record               */
/* ------------------------------------------------------------------ */
const asArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);

const getLanguages = (r) => asArray(r.language_codes ?? r.language_code);
// value is "flavor_type/flavor", e.g. "scripture/textTranslation",
// which matches the i18n key  flavors:names:<flavor_type>/<flavor>
const getTypes = (r) =>
  r.flavor_type && r.flavor ? [`${r.flavor_type}/${r.flavor}`] : [];
// path looks like "git.door43.org/BurritoTruck/fr_psle" or "_local_/_local_/MyProject"
const getCreators = (r) => {
  const parts = r.local_path?.split("/") ?? [];
  return parts.length > 1 ? [parts[1]] : [];
};
const isMyProject = (r) => r.local_path?.startsWith("_local_") ?? false;

// Text used by the search bar
const getSearchText = (r) =>
  [r.name, r.abbreviation, r.description, r.local_path]
    .filter((v) => typeof v === "string")
    .join(" ")
    .toLowerCase();

const creatorLabel = (v) => (v === "_local_" ? "Local" : v);

/* ------------------------------------------------------------------ */
/* Filter chip: left side opens the menu, right side (X) resets        */
/* ------------------------------------------------------------------ */
function FilterChip({
  label,
  options,
  selected,
  onChange,
  searchable = false,
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [query, setQuery] = useState("");
  const active = selected.length > 0;

  const labelOf = (v) => options.find((o) => o.value === v)?.label ?? v;
  const chipText = active
    ? labelOf(selected[0]) +
      (selected.length > 1 ? `, +${selected.length - 1}` : "")
    : label;

  const visibleOptions = options.filter((o) =>
    String(o.label).toLowerCase().includes(query.trim().toLowerCase()),
  );

  const toggle = (value) =>
    onChange(
      selected.includes(value)
        ? selected.filter((v) => v !== value)
        : [...selected, value],
    );

  const close = () => {
    setAnchorEl(null);
    setQuery("");
  };

  return (
    <>
      <Chip
        color="secondary"
        variant={active ? "filled" : "outlined"}
        icon={active ? <CheckIcon /> : undefined}
        label={
          <Box
            component="span"
            sx={{ display: "inline-flex", alignItems: "center" }}
          >
            {chipText}
            <ArrowDropDownIcon fontSize="small" sx={{ ml: 0.5, mr: -0.5 }} />
          </Box>
        }
        onClick={(e) => setAnchorEl(e.currentTarget)}
        onDelete={active ? () => onChange([]) : undefined}
        deleteIcon={<CloseIcon />}
      />

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{
          paper: {
            sx: {
              minWidth: 220,
              maxHeight: 360,
              display: "flex",
              flexDirection: "column",
            },
          },
        }}
      >
        {searchable && (
          <Box
            sx={{
              px: 2,
              pt: 1.5,
              pb: 1,
              borderBottom: 1,
              borderColor: "divider",
              flexShrink: 0,
            }}
          >
            <TextField
              fullWidth
              variant="standard"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              // keep MenuList keyboard navigation from stealing keystrokes
              onKeyDown={(e) => e.stopPropagation()}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>
        )}

        <MenuList sx={{ overflowY: "auto" }}>
          {visibleOptions.length === 0 && (
            <MenuItem disabled>
              <ListItemText>No results</ListItemText>
            </MenuItem>
          )}

          {visibleOptions.map((o) => {
            const isSelected = selected.includes(o.value);
            return (
              <MenuItem
                key={o.value}
                selected={isSelected}
                onClick={() => toggle(o.value)}
              >
                <ListItemIcon sx={{ minWidth: 32 }}>
                  {isSelected && <CheckIcon fontSize="small" />}
                </ListItemIcon>
                <ListItemText>{o.label}</ListItemText>
              </MenuItem>
            );
          })}
        </MenuList>
      </Popover>
    </>
  );
}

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
/* ------------------------------------------------------------------ */
export const isObsFlavor = (flavor) => obsFlavors.includes(flavor);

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
  const [search, setSearch] = useState("");
  const [languages, setLanguages] = useState([]);
  const [types, setTypes] = useState([]);
  const [creators, setCreators] = useState([]);
  const [myProjectsOnly, setMyProjectsOnly] = useState(false);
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

  // Build the menu options from the data
  const options = useMemo(() => {
    const languageNames = (() => {
      try {
        return new Intl.DisplayNames([navigator.language || "en"], {
          type: "language",
        });
      } catch {
        return null;
      }
    })();

    const build = (getter, labelFn) => {
      const values = [
        ...new Set(modeSummaries.flatMap(getter).filter(Boolean)),
      ];
      return values
        .map((value) => ({ value, label: String(labelFn(value) ?? value) }))
        .sort((a, b) => a.label.localeCompare(b.label));
    };

    return {
      languages: build(getLanguages, (code) => {
        let name;
        try {
          name = languageNames?.of(code);
        } catch {
          name = undefined;
        }
        return name && name !== code ? `${name} (${code})` : code;
      }),
      types: build(getTypes, (v) =>
        doI18n(`flavors:names:${v}`, i18nRef.current),
      ),
      creators: build(getCreators, creatorLabel),
    };
  }, [modeSummaries, i18nRef]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matches = (selected, values) =>
      selected.length === 0 || values.some((v) => selected.includes(v));

    return modeSummaries.filter(
      (r) =>
        (!q || getSearchText(r).includes(q)) &&
        matches(languages, getLanguages(r)) &&
        matches(types, getTypes(r)) &&
        matches(creators, getCreators(r)) &&
        (!myProjectsOnly || isMyProject(r)),
    );
  }, [modeSummaries, search, languages, types, creators, myProjectsOnly]);

  // Forces PanListTable to remount when the filtered result changes
  const listKey = filtered.map((r) => r.local_path).join("|");

  /* Fixed at the top of the dialog: add button, search and filters */
  const header = (
    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
      {hasLayoutStep && (
        <Fab
          color="primary"
          variant="extended"
          onClick={() => {
            setLayoutDialogOpen(true);
            closeDialog();
          }}
        >
          <AddIcon />
          <Typography>
            {doI18n("pages:ensemble-workspace:add", i18nRef.current)}
          </Typography>
        </Fab>
      )}

      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <TextField
          fullWidth
          variant="filled"
          size="small"
          placeholder="Search by name or abbreviation"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <FilterChip
            label="Language"
            options={options.languages}
            selected={languages}
            onChange={setLanguages}
            searchable
          />
          <FilterChip
            label="Type"
            options={options.types}
            selected={types}
            onChange={setTypes}
          />
          <FilterChip
            label="All creators"
            options={options.creators}
            selected={creators}
            onChange={setCreators}
          />
          <Chip
            label="My projects"
            color="secondary"
            variant={myProjectsOnly ? "filled" : "outlined"}
            icon={myProjectsOnly ? <CheckIcon /> : undefined}
            onClick={() => setMyProjectsOnly((v) => !v)}
            onDelete={
              myProjectsOnly ? () => setMyProjectsOnly(false) : undefined
            }
            deleteIcon={<CloseIcon />}
          />
        </Box>
      </Box>
    </Box>
  );

  return (
    <PanAdvancedDialog
      titleLabel={doI18n(
        "pages:ensemble-workspace:add_to_workspacer",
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
          list={filtered}
          onItemClick={handleItemClick}
        />
      )}
    </PanAdvancedDialog>
  );
}
