import layoutLib from "./LayoutLib.json";

import WorkspaceOne from "./icons_one_ressources/WorkspaceOne.jsx";

import WorkspaceTwoColumns from "./Icons_two_resources/WorkspaceTwoColumns.jsx";
import WorkspaceTwoRows from "./Icons_two_resources/WorkspaceTwoRows.jsx";

import WorkspaceThreeColumns from "./Icons_three_resources/WorkspaceThreeColumns.jsx";
import WorkspaceThreeRows from "./Icons_three_resources/WorkspaceThreeRows.jsx";
import WorkspaceThreeEditorTop from "./Icons_three_resources/WorkspaceThreeEditorTop.jsx";
import WorkspaceThreeEditorBottom from "./Icons_three_resources/WorkspaceThreeEditorBottom.jsx";
import WorkspaceThreeEditorLeft from "./Icons_three_resources/WorkspaceThreeEditorLeft.jsx";
import WorkspaceThreeEditorRight from "./Icons_three_resources/WorkspaceThreEditorRight.jsx";

import WorkspaceFourColumns from "./Icons_four_resources/WorkspaceFourColumns.jsx";
import WorkspaceFourRows from "./Icons_four_resources/WorkspaceFourRows.jsx";
import WorkspaceFourSquare from "./Icons_four_resources/WorkspaceFourSquare.jsx";
import WorkspaceFourEditorTop from "./Icons_four_resources/WorkspaceFourEditorTop.jsx";
import WorkspaceFourEditorBottom from "./Icons_four_resources/WorkspaceFourEditorBottom.jsx";
import WorkspaceFourEditorLeft from "./Icons_four_resources/WorkspaceFourEditorLeft.jsx";
import WorkspaceFourEditorRight from "./Icons_four_resources/WorkspaceFourEditorRight.jsx";
import WorkspaceFourTwoTopRow from "./Icons_four_resources/WorkspaceFourTwoTopRow.jsx";
import WorkspaceFourTwoCenterRow from "./Icons_four_resources/WorkspaceFourTwoCenterRow.jsx";
import WorkspaceFourTwoBottomRow from "./Icons_four_resources/WorkspaceFourTwoBottomRow.jsx";
import WorkspaceFourTwoLeftColumn from "./Icons_four_resources/WorkspaceFourTwoLeftColumn.jsx";
import WorkspaceFourTwoCenterColumn from "./Icons_four_resources/WorkspaceFourTwoCenterColumn.jsx";
import WorkspaceFourTwoRightColumn from "./Icons_four_resources/WorkspaceFourTwoRightColumn.jsx";

// Layout keys are "count-variant". `count` is the number of zones - 1
// ("1" = 2 zones, "2" = 3 zones…), except for a single zone, which is "-1".
const SINGLE_ZONE_COUNT = "-1";
const SINGLE_ZONE_KEY = `${SINGLE_ZONE_COUNT}-0`;

// One-zone layout, used when LayoutLib.json has no "-1" entry
const SINGLE_ZONE_TEMPLATE = {
  layout: { editor: 0, init: "horizontal", zoneId: [[0]], order: [null] },
  zones: [{ id: 0 }],
};

/** `count` part of the layout keys for a number of zones (null: no layout). */
export function layoutCountKey(zoneCount) {
  if (zoneCount < 1) return null;
  return zoneCount === 1 ? SINGLE_ZONE_COUNT : String(zoneCount - 1);
}

/** Template (copy) of a layout key ["count", variant], or null. */
export function getLayoutTemplate([count, variant]) {
  const template =
    layoutLib[count]?.[variant] ??
    (count === SINGLE_ZONE_COUNT ? SINGLE_ZONE_TEMPLATE : null);
  return template ? structuredClone(template) : null;
}

export const layouts = [
  { key: ["-1", 0], Icon: WorkspaceOne },

  { key: ["1", 0], Icon: WorkspaceTwoColumns },
  { key: ["1", 1], Icon: WorkspaceTwoRows },

  { key: ["2", 0], group: 1, Icon: WorkspaceThreeEditorRight },
  { key: ["2", 1], group: 1, Icon: WorkspaceThreeEditorLeft },
  { key: ["2", 2], group: 1, Icon: WorkspaceThreeEditorTop },
  { key: ["2", 3], group: 1, Icon: WorkspaceThreeEditorBottom },
  { key: ["2", 4], group: 2, Icon: WorkspaceThreeColumns },
  { key: ["2", 5], group: 2, Icon: WorkspaceThreeRows },

  { key: ["3", 0], group: 1, Icon: WorkspaceFourSquare },
  { key: ["3", 1], group: 2, Icon: WorkspaceFourEditorRight },
  { key: ["3", 2], group: 2, Icon: WorkspaceFourEditorLeft },
  { key: ["3", 3], group: 2, Icon: WorkspaceFourEditorTop },
  { key: ["3", 4], group: 2, Icon: WorkspaceFourEditorBottom },
  { key: ["3", 5], group: 3, Icon: WorkspaceFourTwoLeftColumn },
  { key: ["3", 6], group: 3, Icon: WorkspaceFourTwoCenterColumn },
  { key: ["3", 7], group: 3, Icon: WorkspaceFourTwoRightColumn },
  { key: ["3", 8], group: 3, Icon: WorkspaceFourTwoTopRow },
  { key: ["3", 9], group: 3, Icon: WorkspaceFourTwoCenterRow },
  { key: ["3", 10], group: 3, Icon: WorkspaceFourTwoBottomRow },
  { key: ["3", 11], group: 4, Icon: WorkspaceFourColumns },
  { key: ["3", 12], group: 4, Icon: WorkspaceFourRows },
];

// What defines a layout: main orientation, zones per slot,
// and the orientation inside a slot (only when it holds 2+ zones)
export const layoutShape = (l) =>
  JSON.stringify({
    init: l.init,
    slots: l.zoneId.map((slot) => slot.length),
    order: l.zoneId.map((slot, i) =>
      slot.length > 1 ? (l.order?.[i] ?? "horizontal") : null,
    ),
  });

/** Key ("count-index") of the template matching a layout, or null. */
export function findLayoutKey(layout) {
  if (!Array.isArray(layout?.zoneId)) return null;
  const count = layoutCountKey(layout.zoneId.flat().length);
  if (count === null) return null;
  // one zone: there is only one possible shape
  if (count === SINGLE_ZONE_COUNT) return SINGLE_ZONE_KEY;
  const target = layoutShape(layout);
  const i = (layoutLib[count] ?? []).findIndex(
    (t) => layoutShape(t.layout) === target,
  );
  return i === -1 ? null : `${count}-${i}`;
}

/** Icon component of a layout (the `layout` part of a workspace), or null. */
export function findLayoutIcon(layout) {
  const key = findLayoutKey(layout);
  if (!key) return null;
  return layouts.find((l) => l.key.join("-") === key)?.Icon ?? null;
}
