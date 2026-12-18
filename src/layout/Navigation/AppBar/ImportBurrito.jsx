import { useContext, useState, useEffect } from "react";
import { Box, Button, DialogContent, Typography } from "@mui/material";
import { enqueueSnackbar } from "notistack";
import { doI18n } from "pankosmia-lib/i18n";
import { i18nContext } from "pankosmia-rcl";
import DriveFolderUploadOutlinedIcon from "@mui/icons-material/DriveFolderUploadOutlined";
import { PanBasicDialog, PanDialogActionsArray } from "pankosmia-rcl";
import { useFilePicker } from "use-file-picker";
import { getJson, postEmpty } from "pankosmia-lib/http";

function ImportBurrito({ open, closeFn, reposModCount, setReposModCount }) {
  const { i18nRef } = useContext(i18nContext);
  // labels from the workspace page i18n (copied from the content page)
  const t = (key) => doI18n(`pages:ensemble-workspace:${key}`, i18nRef.current);
  const [loading, setLoading] = useState(false);
  const [filePicked, setFilePicked] = useState(null);

  const { openFilePicker, plainFiles } = useFilePicker({
    accept: [".zip"],
    readFilesContent: false,
  });
  const isZip = filePicked?.name?.toLowerCase().endsWith(".zip");
  useEffect(() => {
    if (plainFiles.length > 0) {
      const file = plainFiles[0];

      setFilePicked(file);
    }
  }, [plainFiles]);

  const handleImport = async (file) => {
    const formData = new FormData();

    formData.append("file", file, file.name);
    const fileName = file?.name?.replace(/\.[^/.]+$/, "");
    const response = await fetch(
      `/api/burrito/zipped/_local_/_sideloaded_/${encodeURIComponent(fileName)}`,
      {
        method: "POST",
        body: formData,
      },
    );

    if (response.ok) {
      setFilePicked(null);
      enqueueSnackbar(t("burrito_imported"), { variant: "success" });
      const remotes = await getJson(
        `/api/git/remotes/_local_/_sideloaded_/${encodeURIComponent(fileName)}`,
      );
      if (remotes.ok) {
        for (let r of remotes.json.payload.remotes) {
          let removeRemote = await postEmpty(
            `/api/git/remote/delete/_local_/_sideloaded_/${encodeURIComponent(fileName)}?remote_name=${r.name}`,
          );
          if (!removeRemote.ok) {
            enqueueSnackbar(
              `${t("could_not_import_burrito")}: ${removeRemote.reason}`,
              { variant: "error" },
            );
          }
        }
      } else {
        enqueueSnackbar(`${t("could_not_import_burrito")}: ${remotes.reason}`, {
          variant: "error",
        });
      }
      setReposModCount(reposModCount + 1);
    } else {
      const error = await response.json();
      enqueueSnackbar(`${t("could_not_import_burrito")}: ${error.reason}`, {
        variant: "error",
      });
    }
  };

  const closeDialog = () => {
    setFilePicked(null);
    closeFn();
  };

  return (
    <PanBasicDialog
      titleLabel={t("import")}
      isOpen={open}
      closeFn={closeDialog}
      actionsButtonArray={PanDialogActionsArray({
        actionFn: () => {
          handleImport(filePicked);
          closeDialog();
        },
        isDisabled: !filePicked || !isZip,
        actionLabel: t("import"),
        closeFn: closeDialog,
        closeLabel: doI18n("library:pankosmia-rcl:cancel", i18nRef.current),
        closeOnAction: false,
      })}
    >
      <DialogContent>
        <Box
          sx={{
            width: "fit-content",
            gap: 2,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
          }}
        >
          <Typography variant="body1">{t("import_content")}</Typography>
          <Button
            onClick={openFilePicker}
            type="button"
            disabled={loading}
            variant="contained"
            color="primary"
            component="span"
            startIcon={<DriveFolderUploadOutlinedIcon />}
          >
            {loading
              ? "Reading File..."
              : filePicked?.name
                ? filePicked?.name
                : t("import")}
          </Button>
          {filePicked && !isZip && (
            <Typography variant="caption" color="textSecondary">
              {t("file_invalid")}
            </Typography>
          )}
        </Box>
      </DialogContent>
    </PanBasicDialog>
  );
}

export default ImportBurrito;
