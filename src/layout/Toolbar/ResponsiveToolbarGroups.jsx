import { Box, Divider, Toolbar, useTheme } from "@mui/material";
import { useLayoutEffect, useRef, useState } from "react";
import OverflowButton from "./Icons/OverflowButton";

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

    if (!groupFits) return index;
    usedWidth += group.width;
  }
  return groups.length;
}

export default function ResponsiveToolbarGroups({ groups, active }) {
  const theme = useTheme();
  const toolbarRef = useRef(null);
  const [overflowMenu, setOverflowMenu] = useState(false);
  const [availableWidth, setAvailableWidth] = useState(null);

  useLayoutEffect(() => {
    if (!active || !toolbarRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(toolbarRef.current);
    return () => observer.disconnect();
  }, [active]);

  if (!active) return null;

  const visibleCount =
    availableWidth === null
      ? groups.length
      : countVisibleGroups(groups, availableWidth);
  const visibleGroups = groups.slice(0, visibleCount);
  const hiddenGroups = groups.slice(visibleCount);
  const hasHiddenGroups = hiddenGroups.length > 0;

  return (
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
          {visibleGroups.length > 0 && <ToolbarDivider />}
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
  );
}
