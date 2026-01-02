import { Button, Stack, Typography } from "@mui/material";
import { invoke } from "@tauri-apps/api/core";

export default function Page() {
  return (
    <Stack
      gap={1}
      justifyContent="space-between"
      sx={{ width: "100%", height: "100%" }}
    >
      <Typography>Hello from TypeScript/React</Typography>
      <Button onClick={() => invoke("rust_test_call", { v: 7.2 })}>
        Invoke
      </Button>
    </Stack>
  );
}
