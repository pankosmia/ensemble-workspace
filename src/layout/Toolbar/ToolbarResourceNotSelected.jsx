import { useContext, useState } from "react";
import { Typography, Box, Toolbar, Tooltip, useTheme } from "@mui/material";
import { Stack } from "@mui/system";
import { SaveButtonError } from "./Icons/SaveButton";
import RemoveTileButton from "./RemoveTileButton";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext } from "pankosmia-rcl";
export default function ToolbarResourceNotSelected({
  metadata,
  unsavedChanges = false, // from the editor (via PanWorkspaceTileFrame)
  onRemove, // () => void; undefined → no X (tile can't be removed right now)
}) {
  const theme = useTheme();
  const { i18nRef } = useContext(i18nContext);
  const [isTruncated, setIsTruncated] = useState(false);
  const title = metadata?.name
    ? metadata?.name
    : doI18n("pages:ensemble-workspace:missing_project", i18nRef.current);
  const abbreviation = metadata?.abbreviation ? (
    metadata.abbreviation
  ) : (
    <>
      <Typography
        component="span"
        sx={{ color: "warning.main", display: "inline" }}
      >
        {"\u26A0"}
      </Typography>{" "}
      {metadata?.local_path?.split("/")[2]?.toUpperCase() ?? ""}
    </>
  );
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
          {onRemove && (
            <>
              <Box sx={{ flexGrow: 1 }} />
              <RemoveTileButton onRemove={onRemove} />
            </>
          )}
        </Toolbar>
      </Box>
    );
  }

  return (
    <Toolbar
      sx={{
        position: "relative",
        height: 60,
        minHeight: "60px !important",
        backgroundColor: theme.palette.grey[200],
        justifyContent: "center",
        // symmetric padding keeps the title centred and clear of the X
        paddingLeft: onRemove ? 5 : 1,
        paddingRight: onRemove ? 5 : 1,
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
              alignSelf: "center",
            }}
          >
            {title}
          </Typography>
        </Tooltip>
      </Stack>
      {onRemove && (
        <RemoveTileButton
          onRemove={onRemove}
          sx={{
            position: "absolute",
            right: 4,
            top: "50%",
            transform: "translateY(-50%)",
          }}
        />
      )}
    </Toolbar>
  );
}
