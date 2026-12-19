
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { supabase } from "./lib/supabase.js";

supabase.auth.getSession().then(({ data, error }) => {
  if (error) {
    console.error("Supabase connection error:", error.message);
  } else {
    console.log("TIMEVERSE connected to Supabase!", data);
  }
});

import App from "./App.jsx";
import "./index.css";
import { AnimationProvider } from "./AnimationContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AnimationProvider>
        <App />
      </AnimationProvider>
    </BrowserRouter>
  </StrictMode>
);
