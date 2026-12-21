import { MenuItem, ListItemIcon, ListItemText } from "@mui/material";

export default function NavMenuItem({ icon, label, onClick, disabled }) {
  return (
    <MenuItem onClick={onClick} disabled={disabled}>
      <ListItemIcon>{icon}</ListItemIcon>
      <ListItemText>{label}</ListItemText>
    </MenuItem>
  );
}
