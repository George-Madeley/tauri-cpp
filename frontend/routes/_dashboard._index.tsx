import { Button, Grid, Stack, TextField, Typography } from "@mui/material";
import { invoke } from "@tauri-apps/api/core";
import { useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const formSchema = z.object({
  value: z.coerce
    .number<number>()
    .refine((val) => z.float32().parse(val), "Value must be a valid float32"),
});

export default function Page() {
  const [returnValue, setReturnValue] = useState<number>();

  const { control, handleSubmit, formState } = useForm<
    z.infer<typeof formSchema>
  >({
    defaultValues: {
      value: 0,
    },
    resolver: zodResolver(formSchema),
  });

  const onSubmit: SubmitHandler<z.infer<typeof formSchema>> = (data) => {
    invoke("rust_test_call", { v: data.value }).then((res) => {
      if (typeof res === "number") setReturnValue(res);
      else console.dir(res);
    });
  };

  return (
    <Stack
      gap={1}
      justifyContent="space-between"
      sx={{ width: "100%", height: "100%" }}
    >
      <Typography>Value from C++ {returnValue}</Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid
          container
          direction="row"
          justifyContent="center"
          alignItems="center"
          spacing={2}
        >
          <Grid size="grow">
            <Controller
              control={control}
              name="value"
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  fullWidth
                  sx={{ flex: 1 }}
                />
              )}
            />
          </Grid>
          <Grid size="auto">
            <Button
              type="submit"
              loading={formState.isSubmitting}
              fullWidth
              sx={{ flex: "auto", height: "100%" }}
            >
              Submit
            </Button>
          </Grid>
        </Grid>
      </form>
    </Stack>
  );
}
