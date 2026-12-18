import { useContext, useState } from "react";
import {
  IconButton,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from "@mui/material";
import MoreVertOutlinedIcon from "@mui/icons-material/MoreVertOutlined";
import Check from "@mui/icons-material/Check";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import LibraryBooksOutlinedIcon from "@mui/icons-material/LibraryBooksOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  PanMenuWrapper,
  netContext,
  debugContext,
  betaContext,
  i18nContext,
  ButtonInfo,
  AdvancedAppBarMenuDebug,
  AdvancedAppBarMenuBeta,
} from "pankosmia-rcl";
import { doI18n } from "pankosmia-lib/i18n";
import IconSetting from "../Icons/IconSetting";
import NavMenuItem from "./NavMenuItem";
import PdfPublisherMenuItem from "./PdfPublisherMenuItem";
import StartDialog from "../../StartDialog/StartDialog";

export default function MoreMenu({
  menu,
  clients,
  hasClient,
  goToClient,
  isSmallScreen,
  nameProduct,
  onToggleInternet,
}) {
  const { enabledRef } = useContext(netContext);
  const { debugRef } = useContext(debugContext);
  const { betaRef } = useContext(betaContext);
  const { i18nRef } = useContext(i18nContext);
  const t = (key) => doI18n(key, i18nRef.current);

  // Welcome dialog, opened again on demand (App shows it on the first launch)
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  return (
    <>
      <IconButton color="inherit" onClick={menu.open}>
        <MoreVertOutlinedIcon />
      </IconButton>
      <PanMenuWrapper
        anchorEl={menu.anchorEl}
        setIsOpen={menu.setIsOpen}
        isOpen={menu.isOpen}
      >
        {isSmallScreen && (
          <NavMenuItem
            icon={<IconSetting />}
            label={t("library:pankosmia-rcl:setting")}
            onClick={() => goToClient("core-settings")}
          />
        )}

        <MenuItem onClick={onToggleInternet} selected={enabledRef.current}>
          <ListItemIcon>
            {enabledRef.current ? <Check fontSize="small" /> : null}
          </ListItemIcon>
          <ListItemText>{t("library:pankosmia-rcl:online_mode")}</ListItemText>
          <ListItemIcon>
            <ButtonInfo
              color="primary"
              title={t("components:header:tooltip_offline_mode").replace(
                "{1}",
                nameProduct,
              )}
            />
          </ListItemIcon>
        </MenuItem>
        <Divider />

        {hasClient("core-dashboard") && (
          <NavMenuItem
            icon={<EditOutlinedIcon />}
            label={t("library:pankosmia-rcl:my_project")}
            onClick={() => goToClient("core-dashboard")}
          />
        )}
        {hasClient("core-client_pdf_publisher") && (
          <PdfPublisherMenuItem
            goToClient={goToClient}
            nameProduct={nameProduct}
          />
        )}
        {hasClient("content") && (
          <NavMenuItem
            icon={<LibraryBooksOutlinedIcon />}
            label={t("library:pankosmia-rcl:content_manager")}
            onClick={() => goToClient("content")}
          />
        )}

        <AdvancedAppBarMenuBeta
          debugRef={debugRef}
          i18nRef={i18nRef}
          betaRef={betaRef}
        />
        <AdvancedAppBarMenuDebug
          listClients={clients}
          debugRef={debugRef}
          i18nRef={i18nRef}
        />

        <Divider />
        <NavMenuItem
          icon={<InfoOutlinedIcon />}
          label={t("pages:ensemble-workspace:welcome_message")}
          onClick={() => {
            menu.close();
            setWelcomeOpen(true);
          }}
        />
      </PanMenuWrapper>

      {/* outside the menu: the menu unmounts its content when it closes */}
      <StartDialog
        open={welcomeOpen}
        onClose={() => setWelcomeOpen(false)}
        nameProduct={nameProduct}
      />
    </>
  );
}
