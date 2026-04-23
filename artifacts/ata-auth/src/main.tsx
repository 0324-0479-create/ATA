import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setBaseUrl } from "@workspace/api-client-react";

// Configure the API client to point to the backend server
// The backend runs on port 8888 while the frontend runs on 8889
setBaseUrl("http://localhost:8888");

createRoot(document.getElementById("root")!).render(<App />);
