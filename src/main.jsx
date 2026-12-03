import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import "leaflet/dist/leaflet.css";
import "./index.css";
import App from "./App.jsx";
import store from "./store.js";
import { LanguageProvider } from "./i18n/LanguageContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </Provider>
  </React.StrictMode>,
);
