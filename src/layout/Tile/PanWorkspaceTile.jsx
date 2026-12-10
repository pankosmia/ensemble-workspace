import PanWorkspaceTileEditor from "./PanWorkspaceTileEditor";
import PanWorkspaceTileViewer from "./PanWorskpaceTileViewer";

export default function PanWorkspaceTile({
  editorRef,
  onModifiedChange,
  metadata,
  bcvRef,
  debugRef,
  i18nRef,
  currentProjectRef,
  product,
  isEditor,
}) {
  return isEditor ? (
    <PanWorkspaceTileEditor
      editorRef={editorRef}
      onModifiedChange={onModifiedChange}
      metadata={metadata}
      bcvRef={bcvRef}
      product={product}
      debugRef={debugRef}
      i18nRef={i18nRef}
      currentProjectRef={currentProjectRef}
    />
  ) : (
    <PanWorkspaceTileViewer
      metadata={metadata}
      bcvRef={bcvRef}
      debugRef={debugRef}
      i18nRef={i18nRef}
      currentProjectRef={currentProjectRef}
    />
  );
}
