import { MenuItem, ListItemIcon, ListItemText } from "@mui/material";

export default function NavMenuItem({ icon, label, onClick }) {
  return (
    <MenuItem onClick={onClick}>
      <ListItemIcon>{icon}</ListItemIcon>
      <ListItemText>{label}</ListItemText>
    </MenuItem>
  );
}
