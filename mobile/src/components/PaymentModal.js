import React, { useEffect, useState } from 'react';
import { Modal, View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { createPayment, verifyPayment } from '../services/api';

// The Razorpay checkout is a web page, so we show it inside a WebView.
function buildHtml(options) {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1">
</head><body style="background:#ffffff">
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
<script>
  var send = function (o) { window.ReactNativeWebView.postMessage(JSON.stringify(o)); };
  var options = ${JSON.stringify(options)};
  options.handler = function (r) {
    send({ type: 'success', orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature });
  };
  options.modal = { ondismiss: function () { send({ type: 'dismiss' }); } };
  window.onload = function () {
    if (typeof Razorpay === 'undefined') { send({ type: 'failed', message: 'Could not load Razorpay. Check the internet.' }); return; }
    var rzp = new Razorpay(options);
    rzp.on('payment.failed', function (r) {
      send({ type: 'failed', message: (r.error && r.error.description) || 'Payment failed' });
    });
    rzp.open();
  };
</script></body></html>`;
}

// Props: order = { id, total } or null (null hides it). onPaid(order) runs after a verified payment.
export default function PaymentModal({ order, onClose, onPaid }) {
  const { colors } = useTheme();
  const { profile, user } = useAuth();
  const [stage, setStage] = useState('loading'); // loading | checkout | verifying | error
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');

    useEffect(() => {
    if (!order) return;
    setStage('loading');
    setError('');
    console.log('PAY 1: asking the server to create a payment for', order.id);
    createPayment(order.id)
      .then((data) => { console.log('PAY 2: server answered, opening Razorpay'); setInfo(data); setStage('checkout'); })
      .catch((e) => { console.log('PAY ERROR:', e.message); setError(e.message); setStage('error'); });
  }, [order]);

  const onMessage = async (event) => {
    const msg = JSON.parse(event.nativeEvent.data);
    if (msg.type === 'dismiss') { onClose(); return; }
    if (msg.type === 'failed') { setError(msg.message); setStage('error'); return; }
    if (msg.type === 'success') {
      setStage('verifying');
      try {
        await verifyPayment({
          orderId: order.id,
          razorpay_order_id: msg.orderId,
          razorpay_payment_id: msg.paymentId,
          razorpay_signature: msg.signature,
        });
        onPaid(order);
      } catch (e) {
        setError(e.message);
        setStage('error');
      }
    }
  };

   if (!order) return null; 
   
  const center = { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: colors.background };

  return (
    <Modal visible={!!order} animationType="slide" onRequestClose={onClose}>
      {stage === 'checkout' && info ? (
        <WebView
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          onMessage={onMessage}
          source={{
            html: buildHtml({
              key: info.keyId,
              amount: info.amount,
              currency: info.currency,
              order_id: info.razorpayOrderId,
              name: 'PureFlow',
              description: 'Order #' + order.id.slice(0, 8),
              prefill: { name: profile?.name, email: user?.email, contact: profile?.phone },
              theme: { color: '#0E8FA6' },
            }),
          }}
                    onLoadEnd={() => console.log('PAY 3: Razorpay page finished loading')}
          onError={(e) => console.log('WEBVIEW ERROR:', e.nativeEvent.description)}
        />
      ) : (
        <View style={center}>
          {(stage === 'loading' || stage === 'verifying') && (
            <>
              <ActivityIndicator color={colors.primary} />
              <Text style={{ color: colors.inkSoft, marginTop: 12 }}>
                {stage === 'loading' ? 'Starting secure payment...' : 'Confirming your payment...'}
              </Text>
            </>
          )}
          {stage === 'error' && (
            <>
              <Text style={{ color: colors.danger, fontSize: 18, fontWeight: '800' }}>Payment not completed</Text>
              <Text style={{ color: colors.inkSoft, textAlign: 'center', marginTop: 8 }}>{error}</Text>
              <TouchableOpacity onPress={onClose} style={{ marginTop: 20 }}>
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Close</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </Modal>
  );
}
