import { useState } from 'react';
import { useTonAddress } from '@tonconnect/ui-react';
import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

export function Autopay() {
  const address = useTonAddress();
  const [pluginAddress, setPluginAddress] = useState('');
  const [registered, setRegistered] = useState(false);

  const handleRegister = async () => {
    if (!pluginAddress) {
      alert('Please enter plugin address');
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const creator = params.get('creator');
    const planId = params.get('planId');

    if (!creator || !planId) {
      alert('Missing creator or plan ID');
      return;
    }

    try {
      await axios.post(
        `${BACKEND_URL}/subscriptions/autopay/plugin/register`,
        {
          creatorWallet: creator,
          planId: parseInt(planId),
          pluginAddress,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      setRegistered(true);
      alert('Plugin registered successfully!');
    } catch (error) {
      console.error('Error registering plugin:', error);
      alert('Error registering plugin');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Enable Autopay</h1>
      
      <div style={{ background: '#fff3cd', padding: '15px', margin: '20px 0', borderRadius: '5px' }}>
        <h3>⚠️ Important Security Warning</h3>
        <ul>
          <li>The subscription plugin allows automatic transfers without confirmation</li>
          <li>Only install verified open-source plugin code</li>
          <li>Verify the exact payee address and amount</li>
          <li>Know how to uninstall the plugin in your wallet</li>
        </ul>
      </div>

      <div>
        <h2>Step 1: Install Plugin in Wallet</h2>
        <ol>
          <li>Open your wallet (Tonkeeper, etc.)</li>
          <li>Navigate to Settings → Plugins</li>
          <li>Add new plugin</li>
          <li>Enter the plugin address (provided below)</li>
          <li>Review and confirm installation</li>
        </ol>
      </div>

      <div>
        <h2>Step 2: Register Plugin Address</h2>
        <p>After installing the plugin, enter its address here:</p>
        <input
          type="text"
          value={pluginAddress}
          onChange={(e) => setPluginAddress(e.target.value)}
          placeholder="EQ..."
          style={{ width: '100%', padding: '10px', margin: '10px 0' }}
        />
        <button onClick={handleRegister} disabled={registered || !address}>
          {registered ? 'Registered' : 'Register Plugin'}
        </button>
      </div>

      {registered && (
        <div style={{ background: '#d4edda', padding: '15px', margin: '20px 0', borderRadius: '5px' }}>
          <p>✅ Autopay enabled! Your subscription will renew automatically.</p>
        </div>
      )}
    </div>
  );
}
