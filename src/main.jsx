import { createRoot } from 'react-dom/client'
import './assets/styles/index.css'
import App from './app/App';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { store } from './app/store/store';
import { initializeLanguage } from "./core/i18n/i18n";

const queryClient = new QueryClient({
  defaultOptions:{
    queries:{
      staleTime: 60 * 1000,
      retry:1,
    }
  }})



await initializeLanguage();

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>
  </Provider>
)
