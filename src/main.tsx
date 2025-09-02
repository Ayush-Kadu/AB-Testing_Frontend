import { createRoot } from "react-dom/client";
import "./index.css";
import "swiper/swiper-bundle.css";
import "simplebar-react/dist/simplebar.min.css";
import "flatpickr/dist/flatpickr.css";
import App from "./App.tsx";
import { store } from "./store/store.ts";
import { AppWrapper } from "./components/common/PageMeta.tsx";
import { ThemeProvider } from "./context/ThemeContext.tsx";
import { BrowserRouter } from "react-router-dom";  // Add BrowserRouter import
import { Provider } from 'react-redux';
import { SubscriptionProvider } from "./context/SubscriptionContext.tsx";
import { SubscriptionGate } from "./components/ui/alert/SubscriptionGate.tsx";

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <ThemeProvider>
      <AppWrapper>
        <BrowserRouter> {/* Wrap the App component with BrowserRouter */}
          <SubscriptionProvider>
            <SubscriptionGate>
              <App />
            </SubscriptionGate>
          </SubscriptionProvider>

        </BrowserRouter>
      </AppWrapper>
    </ThemeProvider>
  </Provider>
);
