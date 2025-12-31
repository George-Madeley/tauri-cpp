import { Stack, Typography } from "@mui/material";
import { useState } from "react";

export default function Page() {
  return (
    <Stack
      gap={1}
      justifyContent="space-between"
      sx={{ width: "100%", height: "100%" }}
    >
      <Typography>Hello from TypeScript/React</Typography>
    </Stack>
  );
}
