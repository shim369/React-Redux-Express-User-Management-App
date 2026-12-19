import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { restoreSession, watchSession } from './redux/session';
import { store } from './redux/store';
import { BrowserRouter } from "react-router";
import App from './App';
import "./index.css";

watchSession(store);
void restoreSession(store);

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  );
} else {
  console.error("Root element not found. Make sure your HTML file has an element with an ID of 'root'.");
}
