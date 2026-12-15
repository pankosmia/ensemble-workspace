import { SvgIcon } from "@mui/material";

// One zone: a single rounded frame.
// Inkscape metadata removed; the path inherits the icon colour (currentColor).
export default function WorkspaceOne(props) {
  return (
    <SvgIcon viewBox="0 0 24 24" {...props}>
      <path d="M 4,22 C 2.892,22 2,20.885 2,19.5 V 4.5 C 2,3.115 2.892,2 4,2 h 16 c 1.108,0 2,1.115 2,2.5 v 15 C 22,20.885 21.108,22 20,22 Z M 4,20 H 20 V 4 H 4 Z" />
    </SvgIcon>
  );
}
