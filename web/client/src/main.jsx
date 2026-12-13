
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { LifeOSProvider } from "./context/LifeOSContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LifeOSProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </LifeOSProvider>
  </React.StrictMode>
);
