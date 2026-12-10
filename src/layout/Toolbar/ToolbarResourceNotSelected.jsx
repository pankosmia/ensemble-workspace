import { useState } from "react";
import { Typography, Box, Toolbar, Tooltip, useTheme } from "@mui/material";
import { Stack } from "@mui/system";
import { SaveButtonError } from "./Icons/SaveButton";

export default function ToolbarResourceNotSelected({
  metadata,
  unsavedChanges = false, // from the editor (via PanWorkspaceTileFrame)
}) {
  const theme = useTheme();
  const [isTruncated, setIsTruncated] = useState(false);
  const title = metadata?.name;
  const abbreviation = metadata?.abbreviation;

  const handleMouseEnter = (e) =>
    setIsTruncated(e.currentTarget.scrollWidth > e.currentTarget.clientWidth);

  // Unsaved changes: same layout as ToolbarResourceSelected when not active
  // (20px title row + 40px warning row = same 60px height, no layout jump)
  if (unsavedChanges) {
    const fullTitle = abbreviation ? `${abbreviation} · ${title}` : title;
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
            px: 1,
          }}
        >
          <Tooltip title={isTruncated ? fullTitle : ""}>
            <Typography
              variant="caption"
              onMouseEnter={handleMouseEnter}
              sx={{
                display: "block",
                maxWidth: "100%",
                textAlign: "center",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {fullTitle}
            </Typography>
          </Tooltip>
        </Toolbar>
        <Toolbar
          disableGutters
          sx={{
            height: 40,
            minHeight: "40px !important",
            backgroundColor: theme.palette.grey[200],
            px: 1,
            gap: "2px",
          }}
        >
          <SaveButtonError />
        </Toolbar>
      </Box>
    );
  }

  return (
    <Toolbar
      sx={{
        height: 60,
        minHeight: "60px !important",
        backgroundColor: theme.palette.grey[200],
        justifyContent: "center",
        paddingLeft: 1,
        paddingRight: 1,
      }}
    >
      <Stack
        display="flex"
        flexDirection="column"
        justifyContent="center"
        alignItems="center"
        sx={{ minWidth: 0, maxWidth: "100%", px: 1 }}
      >
        <Typography
          sx={{ alignSelf: "center", lineHeight: 1.2 }}
          variant="body1"
        >
          {abbreviation}
        </Typography>
        <Tooltip title={isTruncated ? title : ""}>
          <Typography
            variant="caption"
            onMouseEnter={handleMouseEnter}
            sx={{
              display: "block",
              maxWidth: "100%",
              lineHeight: 1.2,
              textAlign: "center",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title}
          </Typography>
        </Tooltip>
      </Stack>
    </Toolbar>
  );
}
