import {
  JuxtaDraftingEditor,
  useJuxtaNavigationContext,
} from "pankosmia-juxta-muncher";

import { TextTranslationEditorMuncher } from "pankosmia-text_translation-muncher";
import { useContext } from "react";

import { typographyContext, bcvContext } from "pankosmia-rcl";
import { Box } from "@mui/system";

export default function PanWorkspaceTileEditor({
  editorRef,
  onModifiedChange,
  metadata,
  bcvRef,
  product,
  debugRef,
  i18nRef,
  currentProjectRef,
}) {
  const { typographyRef } = useContext(typographyContext);
  const { systemBcv } = useContext(bcvContext);
  const navigation = useJuxtaNavigationContext();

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
          navigation={navigation}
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

  return null;
}
