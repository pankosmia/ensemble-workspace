import OBSContext from "../Navigation/Context/obsContext";
import { useContext } from "react";
import {
  snippetContext,
  currentProjectContext,
  debugContext,
  wordContext,
  bcvContext,
  typographyContext,
  netContext,
  i18nContext,
} from "pankosmia-rcl";
import { Box } from "@mui/system";
import { JuxtalinearViewerMuncher } from "pankosmia-juxta-muncher";
import { TextTranslationViewerMuncher } from "pankosmia-text_translation-muncher";
import { TranslationPlanViewerMuncher } from "pankosmia-translation_plan-muncher";
import { OBSViewerMuncher } from "pankosmia-obs-muncher";
import { OBSNotesViewerMuncher } from "pankosmia-obs_notes-muncher";
import { OBSQuestionsViewerMuncher } from "pankosmia-obs_questions-muncher";
import { OBSArticlesViewerMuncher } from "pankosmia-obs_articles-muncher";
import {
  BcvNotesViewerMuncher,
  BcvQuestionsViewerMuncher,
} from "pankosmia-bcv-muncher";
import { BcvArticlesViewerMuncher } from "pankosmia-bcv_articles-muncher";
import { BcvImagesViewerMuncher } from "pankosmia-bcv_images-muncher";
import { BcvVideosViewerMuncher } from "pankosmia-bcv_videos-muncher";
import { BookIntroViewerMuncher } from "pankosmia-book_intro-muncher";
import { Typography } from "@mui/material";
import { doI18n } from "pankosmia-lib/i18n";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

export default function PanWorkspaceTileViewer({
  metadata,
  editorUnavailable,
}) {
  const { snippet } = useContext(snippetContext);
  const { word } = useContext(wordContext);
  const { debugRef } = useContext(debugContext);
  const { i18nRef } = useContext(i18nContext);
  const { systemBcv, bcvRef } = useContext(bcvContext);
  const { currentProjectRef } = useContext(currentProjectContext);
  const { obs, setObs } = useContext(OBSContext);
  const { typographyRef } = useContext(typographyContext);
  const { enabledRef } = useContext(netContext);
  if (editorUnavailable) {
    if (!metadata.flavor) {
      return (
        <Typography>
          {doI18n(
            `pages:ensemble-workspace:missing_ressource`,
            i18nRef.current,
          ) + metadata.local_path}
        </Typography>
      );
    }
  }
  if (metadata.flavor) {
    if (metadata.flavor === "textTranslation") {
      return (
        <Box sx={{ paddingTop: 2, paddingBottom: 2 }}>
          <TextTranslationViewerMuncher
            metadata={metadata}
            debugRef={debugRef}
            systemBcv={systemBcv}
            i18nRef={i18nRef}
            snippet={snippet}
            word={word}
          />
        </Box>
      );
    }
    if (metadata.flavor.toLowerCase() === "x-juxtalinear") {
      return (
        <JuxtalinearViewerMuncher
          metadata={metadata}
          bcvRef={bcvRef}
          debugRef={debugRef}
          i18nRef={i18nRef}
          currentProjectRef={currentProjectRef}
        />
      );
    }
    if (metadata.flavor === "textStories") {
      return (
        <OBSViewerMuncher
          metadata={metadata}
          bcvRef={bcvRef}
          debugRef={debugRef}
          i18nRef={i18nRef}
          obs={obs}
          setObs={setObs}
        />
      );
    }
    if (metadata.flavor === "x-bcvnotes" || metadata.flavor === "x-notes") {
      return (
        <BcvNotesViewerMuncher
          metadata={metadata}
          debugRef={debugRef}
          systemBcv={systemBcv}
          i18nRef={i18nRef}
        />
      );
    }
    if (
      metadata.flavor === "x-bcvquestions" ||
      metadata.flavor === "x-questions"
    ) {
      return (
        <BcvQuestionsViewerMuncher
          metadata={metadata}
          debugRef={debugRef}
          systemBcv={systemBcv}
          i18nRef={i18nRef}
        />
      );
    }
    if (metadata.flavor.toLowerCase() === "x-bcvarticles") {
      return (
        <BcvArticlesViewerMuncher
          metadata={metadata}
          debugRef={debugRef}
          i18nRef={i18nRef}
          word={word}
          enabledRef={enabledRef}
          systemBcv={systemBcv}
        />
      );
    }
    if (metadata.flavor.toLowerCase() === "x-bcvimages") {
      return (
        <BcvImagesViewerMuncher
          metadata={metadata}
          debugRef={debugRef}
          i18nRef={i18nRef}
          systemBcv={systemBcv}
        />
      );
    }
    if (metadata.flavor.toLowerCase() === "x-bcvvideo") {
      return (
        <BcvVideosViewerMuncher
          metadata={metadata}
          debugRef={debugRef}
          i18nRef={i18nRef}
          systemBcv={systemBcv}
        />
      );
    }
    if (metadata.flavor.toLowerCase() === "x-bnotes") {
      return (
        <BookIntroViewerMuncher
          metadata={metadata}
          systemBcv={systemBcv}
          debugRef={debugRef}
          i18nRef={i18nRef}
        />
      );
    }
    if (metadata.flavor.toLowerCase() === "x-obsnotes") {
      return (
        <OBSNotesViewerMuncher
          metadata={metadata}
          debugRef={debugRef}
          obs={obs}
        />
      );
    }
    if (metadata.flavor.toLowerCase() === "x-obsquestions") {
      return (
        <OBSQuestionsViewerMuncher
          metadata={metadata}
          debugRef={debugRef}
          obs={obs}
        />
      );
    }
    if (metadata.flavor.toLowerCase() === "x-obsarticles") {
      return (
        <OBSArticlesViewerMuncher
          metadata={metadata}
          debugRef={debugRef}
          obs={obs}
        />
      );
    }
    if (metadata.flavor.toLowerCase() === "x-translationplan") {
      return (
        <TranslationPlanViewerMuncher
          metadata={metadata}
          systemBcv={systemBcv}
          debugRef={debugRef}
          i18nRef={i18nRef}
          typographyRef={typographyRef}
        />
      );
    }
  } else {
    if (metadata.local_path) {
      return (
        <Box sx={{ pt: "4px", px: "12px" }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <InfoOutlinedIcon
              sx={{
                color: "error.main",
                width: "22px",
                height: "22px",
                fontSize: "22px",
                flexShrink: 0,
                mr: "12px",
                my: "7px",
              }}
            />
            <Typography variant="body1" sx={{ fontWeight: "medium" }}>
              {doI18n(
                "pages:ensemble-workspace:missing_ressource",
                i18nRef.current,
              )}
            </Typography>
          </Box>
          <Typography variant="caption" color="textSecondary">
            {metadata.local_path}
          </Typography>
        </Box>
      );
    }
  }
}
