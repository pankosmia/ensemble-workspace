import {
  JuxtaDraftingEditor,
  useJuxtaNavigationContext,
} from "pankosmia-juxta-muncher";
import { OBSEditorMuncher } from "pankosmia-obs-muncher";
import { TextTranslationEditorMuncher } from "pankosmia-text_translation-muncher";
import { useContext } from "react";
import {
  typographyContext,
  bcvContext,
  currentProjectContext,
  i18nContext,
  debugContext,
} from "pankosmia-rcl";
import { Box } from "@mui/system";
import OBSContext from "../Navigation/Context/obsContext";
import { useBCVNavigation, BcvNotesEditorMuncher } from "pankosmia-bcv-muncher";
import { Typography } from "@mui/material";

export default function PanWorkspaceTileEditor({
  editorRef,
  onModifiedChange,
  metadata,
  product,
}) {
  const { typographyRef } = useContext(typographyContext);
  const { systemBcv, bcvRef } = useContext(bcvContext);
  const { currentProjectRef } = useContext(currentProjectContext);
  const { i18nRef } = useContext(i18nContext);
  const { debugRef } = useContext(debugContext);
  const { obs, setObs } = useContext(OBSContext);

  const navigationJuxta = useJuxtaNavigationContext();
  const navigationBCV = useBCVNavigation();

  if (!metadata) return null;

  if (metadata.flavor === "textTranslation") {
    return (
      <TextTranslationEditorMuncher
        ref={editorRef}
        onModifiedChange={onModifiedChange}
        showSaveButton={false}
        metadata={metadata}
        systemBcv={systemBcv}
        debugRef={debugRef}
        i18nRef={i18nRef}
        product={product}
        typographyRef={typographyRef}
        currentProjectRef={currentProjectRef}
        bcvRef={bcvRef}
        navigation={false}
      />
    );
  }

  if (metadata.flavor?.toLowerCase() === "x-juxtalinear") {
    return (
      <Box sx={{ paddingTop: 2, paddingBottom: 2 }}>
        <JuxtaDraftingEditor
          ref={editorRef}
          key={metadata.local_path}
          onModifiedChange={onModifiedChange}
          showSaveButton={false}
          navigation={navigationJuxta}
          metadata={metadata}
          bcvRef={bcvRef}
          debugRef={debugRef}
          i18nRef={i18nRef}
          currentProjectRef={currentProjectRef}
          navigationEnable={false}
        />
      </Box>
    );
  }

  // This component has TW and MUI lineHeights and fonts interfering!
  if (metadata.flavor === "textStories") {
    return (
      <OBSEditorMuncher
        ref={editorRef}
        key={metadata.local_path}
        onModifiedChange={onModifiedChange}
        metadata={metadata}
        debugRef={debugRef}
        i18nRef={i18nRef}
        obs={obs}
        setObs={setObs}
        navigationEnable={false}
        showSaveButton={false}
      />
    );
  }
  if (
    metadata.flavor === "x-bcvnotes" ||
    metadata.flavor === "x-notes" ||
    metadata.flavor === "x-bcvquestions" ||
    metadata.flavor === "x-questions"
  ) {
    return (
      <BcvNotesEditorMuncher
        ref={editorRef}
        onModifiedChange={onModifiedChange}
        showSaveButton={false}
        metadata={metadata}
        debugRef={debugRef}
        systemBcv={systemBcv}
        i18nRef={i18nRef}
        bcvRef={bcvRef}
        currentProjectRef={currentProjectRef}
        navigation={navigationBCV}
        showNavigation={false}
      />
    );
  }
  return <Typography>Nothing to edit {metadata.local_path}</Typography>;
}
