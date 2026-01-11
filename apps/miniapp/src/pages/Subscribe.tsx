import { useState, useEffect } from 'react';
import { useTonConnectUI, useTonAddress } from '@tonconnect/ui-react';
import { Address, beginCell, toNano } from '@ton/core';
import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

export function Subscribe() {
  const [tonConnectUI] = useTonConnectUI();
  const address = useTonAddress();
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const creator = params.get('creator');
    const planId = params.get('planId');

    if (creator && planId) {
      loadPlan(creator, parseInt(planId));
    }
  }, []);

  const loadPlan = async (creator: string, planId: number) => {
    try {
      const response = await axios.get(`${BACKEND_URL}/plans/${creator}/${planId}`);
      setPlan(response.data);
    } catch (error) {
      console.error('Error loading plan:', error);
    }
  };

  const handleSubscribe = async () => {
    if (!address || !plan) return;

    setLoading(true);
    try {
      // Get payment params from backend
      const response = await axios.post(
        `${BACKEND_URL}/subscriptions/subscribe`,
        {
          creatorWallet: plan.creatorWallet,
          planId: plan.planId,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      // Send transaction
      const splitterAddress = Address.parse(plan.splitterWallet);
      const amount = toNano(Number(plan.price) / 1e9);

      await tonConnectUI.sendTransaction({
        messages: [
          {
            address: splitterAddress.toString(),
            amount: amount.toString(),
            payload: beginCell().endCell().toBoc().toString('base64'),
          },
        ],
      });

      alert('Subscription payment sent! Access will be granted after confirmation.');
    } catch (error) {
      console.error('Error subscribing:', error);
      alert('Error processing subscription');
    } finally {
      setLoading(false);
    }
  };

  if (!plan) {
    return <div>Loading plan...</div>;
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>Subscribe</h1>
      <div>
        <h2>Plan {plan.planId}</h2>
        <p>Price: {Number(plan.price) / 1e9} TON</p>
        <p>Period: {plan.periodSeconds / 86400} days</p>
        {address ? (
          <button onClick={handleSubscribe} disabled={loading}>
            {loading ? 'Processing...' : 'Subscribe Now'}
          </button>
        ) : (
          <p>Please connect your wallet first</p>
        )}
      </div>
    </div>
  );
}
