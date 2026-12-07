import EditButton from "./Icons/EditButton";
import ArrowMenu from "./Icons/ArrowMenu";
import { SaveButton, SaveButtonError } from "./Icons/SaveButton";
import {
  Box,
  Divider,
  Toolbar,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import PrintButton from "./Icons/PrintButton";
import ExportButton from "./Icons/ExportButton";
import VersionManagerButton from "./Icons/VersionManagerButton";
import AboutButton from "./Icons/AboutButton";
import OverflowButton from "./Icons/OverflowButton";
import BookButton from "./Icons/BookButton";
import { getJson } from "pankosmia-lib/http";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

function ToolbarDivider() {
  return (
    <Divider
      orientation="vertical"
      variant="middle"
      flexItem
      sx={{ border: "1px solid rgba(0, 0, 0, 0.12)", mx: "7.5px" }}
    />
  );
}

function ToolbarGroup({ group, showDivider }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        alignSelf: "stretch",
        gap: "2px",
      }}
    >
      {showDivider && <ToolbarDivider />}
      {group.nodes}
    </Box>
  );
}

const overflowWidth = 32;
const dividerWidth = 17;

function countVisibleGroups(groups, availableWidth) {
  const totalWidth = groups.reduce((width, group) => width + group.width, 0);
  if (totalWidth <= availableWidth) return groups.length;

  let usedWidth = 0;
  for (let index = 0; index < groups.length; index++) {
    const group = groups[index];
    const groupFits =
      usedWidth + group.width + dividerWidth + overflowWidth <= availableWidth;

    if (!groupFits) {
      return index;
    }
    usedWidth = usedWidth + group.width;
  }
  return groups.length;
}

export default function ToolbarResourceSelected({ metadata, active }) {
  const theme = useTheme();
  const toolbarRef = useRef(null);
  const [unsavedChanges, setUnsavedChanges] = useState(true);
  const [overflowMenu, setOverflowMenu] = useState(false);
  const title = metadata?.name;
  const [isTruncated, setIsTruncated] = useState(false);
  const [openMenuBook, setOpenMenuBook] = useState(false);
  const [clientInterfaces, setClientInterfaces] = useState({});
  const [availableWidth, setAvailableWidth] = useState(null);

  useEffect(() => {
    let mounted = true;
    getJson("/api/client-interfaces").then((result) => {
      if (!mounted) return;
      if (!result.ok) {
        console.error("Could not load client interfaces:", result.error);
        return;
      }
      setClientInterfaces(result.json);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    setOpenMenuBook(false);
  }, [metadata?.local_path, metadata?.flavor]);

  const bookOptions = Object.entries(clientInterfaces ?? {}).flatMap(
    ([clientId, categoryValue]) =>
      Object.entries(categoryValue?.endpoints || {})
        .filter(
          ([endpointKey]) =>
            endpointKey === metadata?.flavor || endpointKey === "all",
        )
        .flatMap(([, endpointValue]) =>
          ["delete_book", "import_book", "new_book"].flatMap((action) =>
            (Array.isArray(endpointValue?.[action])
              ? endpointValue[action]
              : []
            ).map((item) => ({ ...item, clientId })),
          ),
        ),
  );
  const groups = [
    {
      key: "edit",
      divider: false,
      width: 86,
      nodes: [
        <EditButton key="edit" />,
        <ArrowMenu key="arrow" />,
        <SaveButton key="save" unsavedChanges={unsavedChanges} />,
      ],
    },
    {
      key: "export",
      divider: true,
      width: 120,
      nodes: [
        <PrintButton key="print" />,
        <ExportButton key="export" />,
        <VersionManagerButton key="version" />,
      ],
    },
    bookOptions.length > 0 && {
      key: "book",
      divider: true,
      width: 52,
      nodes: [
        <BookButton
          key="book"
          open={openMenuBook}
          close={() => setOpenMenuBook(false)}
          onClick={() => setOpenMenuBook(true)}
          repoPath={metadata?.local_path}
          bookOptions={bookOptions}
        />,
      ],
    },
    {
      key: "about",
      divider: true,
      width: 52,
      nodes: [<AboutButton key="about" />],
    },
  ].filter(Boolean);

  useLayoutEffect(() => {
    if (!active || !toolbarRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(toolbarRef.current);
    return () => observer.disconnect();
  }, [active]);

  const visibleCount =
    availableWidth === null
      ? groups.length
      : countVisibleGroups(groups, availableWidth);
  const visibleGroups = groups.slice(0, visibleCount);
  const hiddenGroups = groups.slice(visibleCount);
  const hasVisibleGroups = visibleGroups.length > 0;
  const hasHiddenGroups = hiddenGroups.length > 0;

  return (
    <Box
      sx={{
        height: 60,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          height: 20,
          minHeight: "20px !important",
          backgroundColor: theme.palette.grey[200],
          justifyContent: "center",
        }}
      >
        <Tooltip title={isTruncated && title}>
          <Typography
            variant="caption"
            sx={{
              display: "block",
              maxWidth: "100%",
              textAlign: "center",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
            onMouseEnter={(e) =>
              setIsTruncated(
                e.currentTarget.scrollWidth > e.currentTarget.clientWidth,
              )
            }
          >
            {title}
          </Typography>
        </Tooltip>
      </Toolbar>
      {active && (
        <Toolbar
          ref={toolbarRef}
          disableGutters
          sx={{
            height: 40,
            minHeight: "40px !important",
            backgroundColor: theme.palette.grey[100],
            px: 1,
            borderBottom: `2px solid ${theme.palette.secondary.main}`,
          }}
        >
          {visibleGroups.map((group) => (
            <ToolbarGroup
              key={group.key}
              group={group}
              showDivider={group.divider}
            />
          ))}

          {hasHiddenGroups && (
            <>
              {hasVisibleGroups && <ToolbarDivider />}
              <OverflowButton
                overflowMenu={overflowMenu}
                setOverflowMenu={setOverflowMenu}
              >
                {hiddenGroups.map((group, index) => (
                  <ToolbarGroup
                    key={group.key}
                    group={group}
                    showDivider={group.divider && index > 0}
                  />
                ))}
              </OverflowButton>
            </>
          )}
        </Toolbar>
      )}
      {!active && unsavedChanges && (
        <Toolbar
          disableGutters
          sx={{
            height: 40,
            minHeight: "40px !important",
            backgroundColor: theme.palette.grey[100],
            px: 1,
            gap: "2px",
          }}
        >
          <SaveButtonError />
        </Toolbar>
      )}
    </Box>
  );
}
