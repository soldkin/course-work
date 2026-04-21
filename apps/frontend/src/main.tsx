import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import "./index.css";
import App from "./App.tsx";
import { AuthProvider } from "./auth";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#6d28d9" },
    secondary: { main: "#0ea5e9" },
    background: {
      default: "#f6f7fb",
      paper: "#ffffff"
    }
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: `"Inter", "Segoe UI", Roboto, Arial, sans-serif`,
    h3: { fontWeight: 800, letterSpacing: "-0.02em" },
    h4: { fontWeight: 800, letterSpacing: "-0.01em" },
    button: { textTransform: "none", fontWeight: 600 }
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          borderColor: "rgba(15, 23, 42, 0.08)",
          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)"
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, paddingInline: 16 }
      }
    },
    MuiTextField: {
      defaultProps: {
        size: "small"
      }
    }
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>
)
