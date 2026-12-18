import PanWorkspaceTileEditor from "./PanWorkspaceTileEditor";
import PanWorkspaceTileViewer from "./PanWorskpaceTileViewer";

export default function PanWorkspaceTile({
  editorRef,
  onModifiedChange,
  metadata,
  product,
  isEditor,
  editorUnavailable,
}) {
  return isEditor ? (
    <PanWorkspaceTileEditor
      editorRef={editorRef}
      onModifiedChange={onModifiedChange}
      metadata={metadata}
      product={product}
    />
  ) : (
    <PanWorkspaceTileViewer
      metadata={metadata}
      editorUnavailable={editorUnavailable}
    />
  );
}
