import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

window.addEventListener(
  "error",
  (event) => {
    const stack = event.error?.stack ?? event.message ?? "";
    if (
      stack.includes("moz-extension://") ||
      stack.includes("chrome-extension://") ||
      stack.includes("safari-extension://")
    ) {
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  },
  true
);

window.addEventListener(
  "unhandledrejection",
  (event) => {
    const stack =
      (event.reason instanceof Error ? event.reason.stack : "") ?? "";
    if (
      stack.includes("moz-extension://") ||
      stack.includes("chrome-extension://") ||
      stack.includes("safari-extension://")
    ) {
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  },
  true
);

createRoot(document.getElementById("root")!).render(<App />);
