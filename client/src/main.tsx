import { createRoot } from "react-dom/client";
import App from "./App";
import Auth0ProviderWrapper from "./components/auth0-provider";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <Auth0ProviderWrapper>
    <App />
  </Auth0ProviderWrapper>
);
