import { useState, useEffect } from "react";
import { getJson } from "pankosmia-lib/http";

const fetchJson = (url) => getJson(url).then((res) => res.json);

export function useProductName() {
  const [productName, setProductName] = useState("");
  useEffect(() => {
    fetchJson("/api/version")
      .then((data) => setProductName(data.product_name))
      .catch((err) => console.error("Error :", err));
  }, []);
  return productName;
}

export function useClients() {
  const [clients, setClients] = useState([]);
  useEffect(() => {
    fetchJson("/api/list-clients")
      .then(setClients)
      .catch((err) => console.error("Error :", err));
  }, []);
  return clients;
}
export function useClientInterfaces() {
  const [clientInterfaces, setClientInterfaces] = useState([]);
  useEffect(() => {
    fetchJson("/api/client-interfaces")
      .then(setClientInterfaces)
      .catch((err) => console.error("Error :", err));
  }, []);
  return clientInterfaces;
}

export function useFirefoxInstalled() {
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    if (!window.electronAPI) return;
    window.electronAPI.checkFirefoxInstalled().then(setInstalled);
  }, []);
  return installed;
}

// Groups the anchor + open state every dropdown menu needs.
export function useMenu() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const open = (event) => {
    setAnchorEl(event.currentTarget);
    setIsOpen(true);
  };
  const close = () => setIsOpen(false);
  return { anchorEl, isOpen, setIsOpen, open, close };
}

export function useGitRemotes(localPath) {
  const [remotes, setRemotes] = useState([]);
  useEffect(() => {
    setRemotes([]);
    if (!localPath) return;
    let active = true;
    fetchJson(`/api/git/remotes/${localPath}`)
      .then((data) => {
        if (active) setRemotes(data?.payload?.remotes ?? []);
      })
      .catch((err) => console.error("Error :", err));
    return () => {
      active = false;
    };
  }, [localPath]);
  return remotes;
}
