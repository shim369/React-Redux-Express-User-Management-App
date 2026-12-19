import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router";
import App from "./App";
import "./index.css";
import { restoreSession, watchSession } from "./redux/session";
import { store } from "./redux/store";
import { applyTextSize, loadTextSize } from "./utils/textSize";

applyTextSize(loadTextSize());
watchSession(store);
void restoreSession(store);

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </Provider>
);
