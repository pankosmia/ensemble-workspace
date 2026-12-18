import { getJson } from "pankosmia-lib/http";

// Local path of the editor resource: first tile of the editor zone
export const editorPathOf = (layout) =>
  layout?.zones.find((zone) => zone.id === layout.layout.editor)?.tiles[0]
    ?.src ?? null;

/**
 * false when the project is not installed any more.
 * Checked against the full list of installed projects (keyed by local path),
 * not the single-summary call, which doesn't reliably fail for a missing one.
 * Throws if the list itself can't be loaded: that is not "missing".
 */
export async function resourceExists(path) {
  const response = await getJson("/api/burrito/metadata/summaries");
  if (!response.ok) {
    throw new Error(`Could not load the projects list (${response.status}).`);
  }
  return Object.hasOwn(response.json ?? {}, path);
}
