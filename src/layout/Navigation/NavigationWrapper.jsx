import {
  JuxtaNavigation,
  useJuxtaNavigationContext,
} from "pankosmia-juxta-muncher";

import {
  i18nContext,
  currentProjectContext,
  bcvContext,
  debugContext,
} from "pankosmia-rcl";
import { useContext, useState } from "react";
import { TextTranslationNavigation } from "pankosmia-text_translation-muncher";
import { ObsNavigation } from "pankosmia-obs-muncher";
import OBSContext from "./Context/obsContext";
import { useBCVNavigation, BCVNavigation } from "pankosmia-bcv-muncher";

export default function NavigationWrapper({ metadata, modified }) {
  const navigationJuxta = useJuxtaNavigationContext();
  const navigationBCV = useBCVNavigation();

  const { obs, setObs } = useContext(OBSContext);

  const { bcvRef, systemBcv } = useContext(bcvContext);
  const { debugRef } = useContext(debugContext);
  const { i18nRef } = useContext(i18nContext);
  const { currentProjectRef } = useContext(currentProjectContext);
  const [currentBookCode, setCurrentBookCode] = useState("zzz");

  if (metadata.flavor.toLowerCase() === "x-juxtalinear") {
    return (
      <JuxtaNavigation
        metadata={metadata}
        modified={modified}
        {...navigationJuxta}
        bcvRef={bcvRef}
        debugRef={debugRef}
        i18nRef={i18nRef}
        currentProjectRef={currentProjectRef}
      />
    );
  }
  if (metadata.flavor === "textTranslation") {
    return (
      <TextTranslationNavigation
        metadata={metadata}
        systemBcv={systemBcv}
        currentBookCode={currentBookCode}
        setCurrentBookCode={setCurrentBookCode}
        debugRef={debugRef}
        i18nRef={i18nRef}
        currentProjectRef={currentProjectRef}
        bcvRef={bcvRef}
      />
    );
  }
  if (metadata.flavor === "textStories") {
    return <ObsNavigation obs={obs} setObs={setObs} />;
  }
  if (
    metadata.flavor === "x-bcvnotes" ||
    metadata.flavor === "x-notes" ||
    metadata.flavor === "x-bcvquestions" ||
    metadata.flavor === "x-questions"
  ) {
    return (
      <BCVNavigation
        navigation={navigationBCV}
        bcvRef={bcvRef}
        i18nRef={i18nRef}
        currentProjectRef={currentProjectRef}
        debugRef={debugRef}
      />
    );
  }
}
