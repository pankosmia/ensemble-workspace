import { useCallback, useEffect, useState } from "react";

// Swap two zone ids wherever they appear in layout.zoneId, at any depth
function swapIdsIn(node, a, b) {
  if (Array.isArray(node)) return node.map((n) => swapIdsIn(n, a, b));
  if (node === a) return b;
  if (node === b) return a;
  return node;
}

/**
 * "Swap zone" state for the workspace.
 *
 *   const swap = useZoneSwap(currentLayout, setCurrentLayout);
 *   <PanWorkspaceZone {...otherProps} {...swap.zoneProps} />
 *
 * Zone ids start at 0, so "not swapping" is null, never a falsy check.
 */
export default function useZoneSwap(currentLayout, setCurrentLayout) {
  const [swappingZoneId, setSwappingZoneId] = useState(null);

  const zones = currentLayout?.zones ?? [];
  const canSwap = zones.length > 1;

  const cancelSwap = useCallback(() => setSwappingZoneId(null), []);

  const startSwap = useCallback((zoneId) => setSwappingZoneId(zoneId), []);

  const swapWith = useCallback(
    (targetId) => {
      const sourceId = swappingZoneId;
      setSwappingZoneId(null);
      if (sourceId === null || sourceId === targetId) return;
      setCurrentLayout((prev) => ({
        ...prev,
        layout: {
          ...prev.layout,
          zoneId: swapIdsIn(prev.layout?.zoneId ?? [], sourceId, targetId),
        },
      }));
    },
    [swappingZoneId, setCurrentLayout],
  );

  // If the source zone disappears mid-swap (removed), leave swap mode
  useEffect(() => {
    if (
      swappingZoneId !== null &&
      !zones.some((z) => z.id === swappingZoneId)
    ) {
      setSwappingZoneId(null);
    }
  }, [zones, swappingZoneId]);

  return {
    swappingZoneId,
    cancelSwap,
    // Spread onto every <PanWorkspaceZone />
    zoneProps: {
      swappingZoneId,
      onStartSwap: canSwap ? startSwap : undefined,
      onSwapWith: swapWith,
      onCancelSwap: cancelSwap,
    },
  };
}
