import { useCallback, useMemo, useRef, useState } from "react";
import PanWorkspaceTile from "../Tile/PanWorkspaceTile";
import ToolbarResourceNotSelected from "../Toolbar/ToolbarResourceNotSelected";
import ToolbarResourceSelected from "../Toolbar/ToolbarResourceSelected";

/**
 * One tile: its toolbar + its content.
 * Owns the editor ref, so the toolbar's save button can call editorRef.current.save().
 * `clients` / `clientInterfaces` are loaded once by the zone and passed to the
 * toolbar, so a newly selected toolbar renders complete on its first frame.
 */
export default function PanWorkspaceTileFrame({
  tile,
  summary,
  isSelected,
  isLast,
  isEditor,
  onSelect,
  onModifiedChange,
  onMetadataSaved,
  product,
  clients,
  clientInterfaces,
}) {
  const editorRef = useRef(null);
  const [unsavedChanges, setUnsavedChanges] = useState(false);

  const metadata = useMemo(
    () => ({ ...summary, local_path: tile.src }),
    [summary, tile.src],
  );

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
          onMetadataSaved={onMetadataSaved}
          metadata={metadata}
          unsavedChanges={unsavedChanges}
          onSave={isEditor ? handleSave : undefined}
          clients={clients}
          clientInterfaces={clientInterfaces}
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
            product={product}
            editorRef={editorRef}
            onModifiedChange={handleModifiedChange}
            metadata={metadata}
            isEditor={isEditor}
          />
        </div>
      </div>
    </div>
  );
}
