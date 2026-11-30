import { useContext, useState } from "react";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import { netContext, debugContext, i18nContext } from "pankosmia-rcl";
import { postEmpty } from "pankosmia-lib/http";
import { doI18n } from "pankosmia-lib/i18n";
import PanDialogInternetRequired from "../DialogInternet";
import NavMenuItem from "./NavMenuItem";
import { useFirefoxInstalled } from "./hooks";

const CLIENT_ID = "core-client_pdf_publisher";

export default function PdfPublisherMenuItem({ goToClient, nameProduct }) {
  const { enabledRef } = useContext(netContext);
  const { debugRef } = useContext(debugContext);
  const { i18nRef } = useContext(i18nContext);
  const firefoxInstalled = useFirefoxInstalled();
  const [internetRequired, setInternetRequired] = useState(false);

  const handleClick = () => {
    if (!firefoxInstalled && !enabledRef.current) {
      setInternetRequired(true);
    } else {
      goToClient(CLIENT_ID);
    }
  };

  const enableInternetAndGo = async () => {
    try {
      await postEmpty("/api/net/enable", debugRef.current);
    } catch (e) {
      console.error(
        doI18n(
          "pages:ensemble-workspace:internet_enable_error",
          i18nRef.current,
        ),
        e,
      );
      return;
    }
    goToClient(CLIENT_ID);
  };

  return (
    <>
      <NavMenuItem
        icon={<PictureAsPdfOutlinedIcon />}
        label={doI18n("library:pankosmia-rcl:pdf_publisher", i18nRef.current)}
        onClick={handleClick}
      />
      <PanDialogInternetRequired
        internetRequired={internetRequired}
        setInternetRequired={setInternetRequired}
        ActionButton={enableInternetAndGo}
        nameProduct={nameProduct}
      />
    </>
  );
}
