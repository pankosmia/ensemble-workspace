import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PanWorkspaceTile from "../Tile/PanWorkspaceTile";
import ToolbarResourceNotSelected from "../Toolbar/ToolbarResourceNotSelected";
import ToolbarResourceSelected from "../Toolbar/ToolbarResourceSelected";

/**
 * One tile: its toolbar + its content.
 * Owns the editor ref, so the toolbar's save button can call editorRef.current.save().
 */
export default function PanWorkspaceTileFrame({
  tile,
  summary,
  summaries,
  isSelected,
  isLast,
  isEditor,
  editing,
  onEdit,
  onSelectSource,
  onSelect,
  onModifiedChange,
  onMetadataSaved,
  product,
  bcvRef,
  debugRef,
  i18nRef,
  currentProjectRef,
  EditorMuncher,
}) {
  const editorRef = useRef(null);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const isEditing = isEditor && editing;

  const metadata = useMemo(
    () => ({ ...summary, local_path: tile.src }),
    [summary, tile.src],
  );

  useEffect(() => {
    setUnsavedChanges(false);
    onModifiedChange?.(tile.id, false);
  }, [metadata.local_path, onModifiedChange, tile.id]);

  // Called by the editor muncher when its saved/modified state flips
  const handleModifiedChange = useCallback(
    (isModified) => {
      setUnsavedChanges(isModified);
      onModifiedChange?.(tile.id, isModified);
    },
    [onModifiedChange, tile.id],
  );

  const handleSave = useCallback(() => editorRef.current?.save(), []);

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
      }}
      onPointerDownCapture={onSelect}
    >
      {isSelected ? (
        <ToolbarResourceSelected
          active
          editing={editing}
          onEdit={onEdit}
          onMetadataSaved={onMetadataSaved}
          metadata={metadata}
          summaries={summaries}
          onSelectSource={onSelectSource}
          unsavedChanges={unsavedChanges}
          onSave={isEditing ? handleSave : undefined}
          EditorMuncher={EditorMuncher}
        />
      ) : (
        <ToolbarResourceNotSelected
          metadata={metadata}
          unsavedChanges={unsavedChanges}
        />
      )}
      <div
        className={`tile-scroll${isLast ? " tile-scroll--menu" : ""}`}
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
        }}
      >
        <div style={{ paddingBottom: isLast ? 34 : 0 }}>
          <PanWorkspaceTile
            key={metadata.local_path}
            product={product}
            editorRef={editorRef}
            onModifiedChange={handleModifiedChange}
            metadata={metadata}
            bcvRef={bcvRef}
            debugRef={debugRef}
            i18nRef={i18nRef}
            currentProjectRef={currentProjectRef}
            isEditor={isEditing}
          />
        </div>
      </div>
    </div>
  );
}
