import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export default function Home() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        p: 4,
      }}
    >
      <Typography variant="h3" component="h1" fontWeight={700} textAlign="center">
        Welcome to create-nextstack
      </Typography>
      <Typography color="text.secondary">Built with MUI + Emotion</Typography>
      <Stack direction="row" spacing={2}>
        <Button variant="contained">Get started</Button>
        <Button variant="outlined">Documentation</Button>
      </Stack>
    </Box>
  );
}
