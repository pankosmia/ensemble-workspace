import { useState, useEffect, Fragment } from "react";
import PanWorkspaceZone from "./Zone/PanWorkspaceZone";
import { Group, Panel } from "react-resizable-panels";
import { Separator } from "react-resizable-panels";
import { getJson } from "pankosmia-lib/http";
import ZoneWithoutSeparator from "./Zone/ZoneWithoutSeparator";
import ZoneWithSeparator from "./Zone/ZoneWithSeparator";
//   const rotateRight = () => {
//     if (!modulo % 2 === 0) {
//       setLayoutZoneId((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.reverse();
//         return prev2;
//       });
//       setLayoutOrder((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.reverse();
//         return prev2;
//       });
//     } else {
//       setLayoutZoneId((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.map((e) => [...e.reverse()]);
//         return prev2;
//       });
//     }
//     setLayoutOrder((prev) => prev.map((e) => reverseOrientation(e)));
//     setInitLayout((prev) => reverseOrientation(prev));
//     setModulo((prev) => (prev + 1) % 2);
//   };
//   const rotaterLeft = () => {
//     if (modulo % 2 === 0) {
//       setLayoutZoneId((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.reverse();
//         return prev2;
//       });
//       setLayoutOrder((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.reverse();
//         return prev2;
//       });
//     } else {
//       setLayoutZoneId((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.map((e) => [...e.reverse()]);
//         return prev2;
//       });
//     }
//     setLayoutOrder((prev) => prev.map((e) => reverseOrientation(e)));
//     setInitLayout((prev) => reverseOrientation(prev));
//     setModulo((prev) => (prev + 1) % 2);
//   };
//   const flipV = () => {
//     if (initLayout === "horizontal") {
//       setLayoutZoneId((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.reverse();
//         prev2 = prev2.map((e, id) => {
//           if (layoutOrder[id] === "horizontal") {
//             return [...e.reverse()];
//           } else {
//             return e;
//           }
//         });
//         return prev2;
//       });
//       setLayoutOrder((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.reverse();
//         return prev2;
//       });
//     } else {
//       setLayoutZoneId((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.map((e, id) => {
//           if (layoutOrder[id] === "horizontal") {
//             return [...e.reverse()];
//           } else {
//             return e;
//           }
//         });
//         return prev2;
//       });
//     }
//   };
//   const flipH = () => {
//     if (initLayout === "vertical") {
//       setLayoutZoneId((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.reverse();
//         prev2 = prev2.map((e, id) => {
//           if (layoutOrder[id] === "vertical") {
//             return [...e.reverse()];
//           } else {
//             return e;
//           }
//         });
//         return prev2;
//       });
//       setLayoutOrder((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.reverse();
//         return prev2;
//       });
//     } else {
//       setLayoutZoneId((prev) => {
//         let prev2 = [...prev];
//         prev2 = prev2.map((e, id) => {
//           if (layoutOrder[id] === "vertical") {
//             return [...e.reverse()];
//           } else {
//             return e;
//           }
//         });
//         return prev2;
//       });
//     }
//   };

// const reverseOrientation = (current) => {
//   if (current === "horizontal") {
//     return "vertical";
//   }
//   return "horizontal";
// };
export default function PanWorkspaceManager({
  setModified,
  modified,
  currentLayout,
  setCurrentLayout,
}) {
  const [zones, setZones] = useState(currentLayout.zones);
  const [layoutOrder, setLayoutOrder] = useState(currentLayout.layout.order);
  const [layoutZoneId, setLayoutZoneId] = useState(currentLayout.layout.zoneId);
  const [initLayout, setInitLayout] = useState(currentLayout.layout.init);
  const [activeZoneId, setActiveZoneId] = useState(currentLayout.layout.editor);
  console.log(currentLayout);
  useEffect(() => {
    setZones(currentLayout.zones);
    setLayoutOrder(currentLayout.layout.order);
    setLayoutZoneId(currentLayout.layout.zoneId);
    setInitLayout(currentLayout.layout.init);
    setActiveZoneId(currentLayout.layout.editor);
  }, [currentLayout]);

  const [metadataSummaries, setMetadataSummaries] = useState(null);

  const removeZone = (id) => {
    const newZones = zones.filter((zone) => {
      if (zone.id === id) {
        return false;
      }
      return true;
    });

    setZones(newZones);
  };
  const updateZone = (id, newZoneData) => {
    const newZones = zones.map((zone) => {
      if (zone.id === id) {
        return {
          ...zone,
          ...newZoneData,
        };
      }
      return zone;
    });
    setZones(newZones);
  };

  const getZone = (id) => zones.find((z) => z.id === id);

  useEffect(() => {
    async function getSummaries() {
      const fullMetadataResponse = await getJson(
        `/api/burrito/metadata/summaries`,
      );
      if (fullMetadataResponse.ok) {
        setMetadataSummaries(fullMetadataResponse.json);
      } else {
        throw new Error("test");
      }
    }
    getSummaries();
  }, []);
  return (
    metadataSummaries && (
      <div style={{ height: "100%", width: "100%" }}>
        <Group
          style={{ height: "100%", width: "100%" }}
          orientation={initLayout}
        >
          {layoutZoneId.map((arrayIds, idArr) => {
            if (arrayIds.length > 1) {
              let posibleSeparator;
              if (idArr > 0) {
                posibleSeparator =
                  initLayout === "vertical" ? (
                    <Separator
                      key={`sep-${idArr}`}
                      style={{ height: 4, background: "green" }}
                    />
                  ) : (
                    <Separator
                      key={`sep-${idArr}`}
                      style={{ width: 4, background: "green" }}
                    />
                  );
              }
              return (
                <Fragment key={`slot-${idArr}`}>
                  {posibleSeparator}
                  <Panel id={`inside-${String(idArr)}`}>
                    <Group
                      style={{ height: "100%" }}
                      orientation={layoutOrder[idArr] ?? "horizontal"}
                    >
                      {arrayIds.map((idZ, id2) => {
                        const zone = getZone(idZ);
                        if (!zone) return null;
                        if (id2 > 0) {
                          return (
                            <ZoneWithSeparator
                              key={`zone-${zone.id}`}
                              summaries={metadataSummaries}
                              zone={zone}
                              zoneID={zone.id}
                              layout={currentLayout.layout}
                              orientation={layoutOrder[idArr] ?? "horizontal"}
                              removeZone={removeZone}
                              activeZoneId={activeZoneId}
                              setActiveZoneId={setActiveZoneId}
                              updateZone={updateZone}
                              setModified={setModified}
                              modified={modified}
                            />
                          );
                        } else {
                          return (
                            <ZoneWithoutSeparator
                              key={`zone-${zone.id}`}
                              summaries={metadataSummaries}
                              zone={zone}
                              zoneID={zone.id}
                              layout={currentLayout.layout}
                              removeZone={removeZone}
                              activeZoneId={activeZoneId}
                              setActiveZoneId={setActiveZoneId}
                              updateZone={updateZone}
                              setModified={setModified}
                              modified={modified}
                            />
                          );
                        }
                      })}
                    </Group>
                  </Panel>
                </Fragment>
              );
            } else {
              const zone = getZone(arrayIds[0]);
              if (!zone) return null;
              if (idArr > 0) {
                return (
                  <ZoneWithSeparator
                    key={`zone-${zone.id}`}
                    summaries={metadataSummaries}
                    zone={zone}
                    zoneID={zone.id}
                    orientation={initLayout}
                    layout={currentLayout.layout}
                    activeZoneId={activeZoneId}
                    setActiveZoneId={setActiveZoneId}
                    removeZone={removeZone}
                    updateZone={updateZone}
                    setModified={setModified}
                    modified={modified}
                  />
                );
              } else {
                return (
                  <ZoneWithoutSeparator
                    key={`zone-${zone.id}`}
                    summaries={metadataSummaries}
                    zone={zone}
                    layout={currentLayout.layout}
                    zoneID={zone.id}
                    removeZone={removeZone}
                    activeZoneId={activeZoneId}
                    setActiveZoneId={setActiveZoneId}
                    updateZone={updateZone}
                    setModified={setModified}
                    modified={modified}
                  />
                );
              }
            }
          })}
        </Group>
      </div>
    )
  );
}
