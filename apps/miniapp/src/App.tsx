import { TonConnectUIProvider } from '@tonconnect/ui-react';
import { WebApp } from '@twa-dev/sdk';
import { useEffect } from 'react';
import { Home } from './pages/Home';
import { Subscribe } from './pages/Subscribe';
import { Autopay } from './pages/Autopay';

const manifestUrl = import.meta.env.VITE_TON_CONNECT_MANIFEST_URL || 'http://localhost:3000/.well-known/tonconnect.json';

function App() {
  useEffect(() => {
    WebApp.ready();
    WebApp.expand();
  }, []);

  const path = window.location.pathname;

  return (
    <TonConnectUIProvider manifestUrl={manifestUrl}>
      <div className="app">
        {path === '/' || path === '/home' ? <Home /> : null}
        {path === '/subscribe' ? <Subscribe /> : null}
        {path === '/autopay' ? <Autopay /> : null}
        {path !== '/' && path !== '/home' && path !== '/subscribe' && path !== '/autopay' ? (
          <div style={{ padding: '20px' }}>
            <h1>TON Creator Subscriptions</h1>
            <p>Page not found</p>
          </div>
        ) : null}
      </div>
    </TonConnectUIProvider>
  );
}

export default App;
