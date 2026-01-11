import { useEffect, useState } from 'react';
import { useTonConnectUI } from '@tonconnect/ui-react';
import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

interface Plan {
  planId: number;
  price: string;
  periodSeconds: number;
  metadataHash: string;
  active: boolean;
}

export function Home() {
  const [tonConnectUI] = useTonConnectUI();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [creator, setCreator] = useState<string>('');

  useEffect(() => {
    // Get creator from URL params or use default
    const params = new URLSearchParams(window.location.search);
    const creatorParam = params.get('creator') || '';
    setCreator(creatorParam);
    
    if (creatorParam) {
      loadPlans(creatorParam);
    }
  }, []);

  const loadPlans = async (creatorWallet: string) => {
    try {
      const response = await axios.get(`${BACKEND_URL}/creators/${creatorWallet}/plans`);
      setPlans(response.data);
    } catch (error) {
      console.error('Error loading plans:', error);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>TON Creator Subscriptions</h1>
      {creator && (
        <div>
          <p>Creator: {creator.substring(0, 10)}...</p>
          <h2>Available Plans</h2>
          {plans.length === 0 ? (
            <p>No plans available</p>
          ) : (
            <div>
              {plans.map((plan) => (
                <div key={plan.planId} style={{ border: '1px solid #ccc', padding: '10px', margin: '10px 0' }}>
                  <h3>Plan {plan.planId}</h3>
                  <p>Price: {Number(plan.price) / 1e9} TON</p>
                  <p>Period: {plan.periodSeconds / 86400} days</p>
                  <button onClick={() => window.location.href = `/subscribe?creator=${creator}&planId=${plan.planId}`}>
                    Subscribe
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
