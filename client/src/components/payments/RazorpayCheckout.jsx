import { useCallback } from 'react';
import { apiPost } from '@/services/api/client';
import { useToast } from '@/hooks/useToast';

function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay'));
    document.body.appendChild(script);
  });
}

export function useRazorpayPay() {
  const { toast } = useToast();

  const payBill = useCallback(
    async (billId, { onSuccess } = {}) => {
      try {
        const { data: order } = await apiPost('/payments/create-order', { billId });
        if (!order?.orderId) throw new Error('Could not create payment order');

        if (order.keyId === 'demo') {
          await apiPost('/payments/verify', {
            razorpayOrderId: order.orderId,
            razorpayPaymentId: `demo_pay_${Date.now()}`,
            razorpaySignature: 'demo',
          });
          toast('Payment successful (demo mode)');
          onSuccess?.();
          return;
        }

        await loadRazorpayScript();

        const options = {
          key: order.keyId,
          amount: order.amount,
          currency: order.currency || 'INR',
          name: 'MilkFlow',
          description: 'Milk bill payment',
          order_id: order.orderId,
          handler: async (response) => {
            try {
              await apiPost('/payments/verify', {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              toast('Payment successful');
              onSuccess?.();
            } catch {
              toast('Payment verification failed', 'error');
            }
          },
          theme: { color: '#2563EB' },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (err) {
        toast(err?.response?.data?.message || err.message || 'Payment failed', 'error');
      }
    },
    [toast]
  );

  return { payBill };
}
