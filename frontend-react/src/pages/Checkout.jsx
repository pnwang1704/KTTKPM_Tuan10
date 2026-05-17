import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderService, WEBSOCKET_URL } from '../services/api';
import {
  CreditCard, Loader2, Sparkles, CheckCircle2, XCircle, ArrowRight,
  Database, RefreshCw, Send, BellRing, ArrowLeft
} from 'lucide-react';

export default function Checkout() {
  const { user } = useAuth();
  const { cart, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  // Order Placement States
  const [loading, setLoading] = useState(false);
  const [orderCreated, setOrderCreated] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('CHECKOUT'); // CHECKOUT, PENDING_PAYMENT, PAYMENT_SUCCESS, PAYMENT_FAILED
  const [statusMessage, setStatusMessage] = useState('');
  const [logs, setLogs] = useState([]);
  
  const wsRef = useRef(null);

  const subtotal = getCartTotal();
  const deliveryFee = subtotal > 0 ? 3.99 : 0;
  const grandTotal = subtotal + deliveryFee;

  // Cleanup WebSocket on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const addLog = (message, type = 'info') => {
    setLogs((prev) => [...prev, { time: new Date().toLocaleTimeString(), message, type }]);
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (cart.length === 0) return;

    setLoading(true);
    setLogs([]);
    addLog('Initiating order creation...', 'info');

    // order-service supports single food item creation in Order entity,
    // so we place order for the first item in cart.
    const firstItem = cart[0];

    try {
      // Step 1: REST API call to Gateway -> Order Service
      addLog(`Sending HTTP POST request to API Gateway (/api/orders)...`, 'rest');
      const order = await orderService.create(user.id, firstItem.foodId, firstItem.quantity);
      
      setOrderCreated(order);
      setPaymentStatus('PENDING_PAYMENT');
      addLog(`Order #${order.id} saved in Database with 'PENDING' status via REST.`, 'db');
      addLog(`[ORDER] published 'ORDER_CREATED' event to Kafka topic 'ORDER_CREATED'.`, 'kafka');
      
      // Clear Cart
      clearCart();

      // Step 2: Connect to WebSocket to listen for Payment Asynchronous Result from Notification Service
      connectToNotificationSocket(order.id);
    } catch (err) {
      console.error(err);
      addLog('Error placing order: ' + (err.response?.data?.message || err.message), 'error');
      setPaymentStatus('CHECKOUT');
    } finally {
      setLoading(false);
    }
  };

  const connectToNotificationSocket = (targetOrderId) => {
    addLog(`Establishing WebSocket connection to Notification Service...`, 'info');
    
    const ws = new WebSocket(WEBSOCKET_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      addLog(`WebSocket connection active. Listening for real-time payment events...`, 'success');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('WS Message received:', data);

        // Check if this notification belongs to our order
        if (Number(data.orderId) === Number(targetOrderId)) {
          addLog(`[NOTIFICATION] Consumed payment event from Kafka for order #${data.orderId}`, 'kafka');
          addLog(`Broadcast alert received: "${data.message}"`, 'websocket');
          
          if (data.status === 'PAYMENT_SUCCESS') {
            setPaymentStatus('PAYMENT_SUCCESS');
            setStatusMessage(data.message);
            addLog(`Order process complete: Payment SUCCESS.`, 'success');
          } else {
            setPaymentStatus('PAYMENT_FAILED');
            setStatusMessage(data.message);
            addLog(`Order process complete: Payment FAILED.`, 'error');
          }

          // Close socket
          ws.close();
        }
      } catch (err) {
        console.error('Error parsing WS message:', err);
      }
    };

    ws.onerror = (err) => {
      console.error('WS Error:', err);
      addLog('WebSocket connectivity error. Retrying or fallback...', 'error');
    };

    ws.onclose = () => {
      addLog('WebSocket connection closed.', 'info');
    };
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Panel: Checkout details or Async Event flow */}
        <div className="lg:col-span-7">
          {paymentStatus === 'CHECKOUT' && (
            <div className="glass rounded-2xl p-6 border border-slate-800/80">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
                <CreditCard className="h-5 w-5 text-rose-500" />
                <span>Payment & Shipping Information</span>
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Delivery Address</label>
                  <input
                    type="text"
                    defaultValue="97 Nguyễn Văn Bảo, Phường 4, Gò Vấp, TPHCM"
                    className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-slate-200 focus:border-rose-500 focus:outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Payment Method</label>
                    <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 flex items-center justify-between text-rose-400 font-bold text-sm">
                      <span>Online Mock Checkout</span>
                      <Sparkles className="h-4.5 w-4.5" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Recipient Phone</label>
                    <input
                      type="text"
                      defaultValue="+84 917 123 456"
                      className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-slate-200 focus:border-rose-500 focus:outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ASYNC PIPELINE AND LIVE ARCHITECTURE LOGS */}
          {paymentStatus !== 'CHECKOUT' && (
            <div className="glass rounded-2xl p-6 border border-slate-800/80 flex flex-col justify-between h-full min-h-[480px]">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                  <h3 className="text-base font-extrabold text-slate-200 flex items-center space-x-2">
                    <Database className="h-5 w-5 text-rose-500" />
                    <span>Real-time Event-Driven Architecture Pipeline</span>
                  </h3>
                  {paymentStatus === 'PENDING_PAYMENT' && (
                    <span className="flex items-center space-x-1 text-amber-400 text-xs font-bold animate-pulse">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span>Processing Async...</span>
                    </span>
                  )}
                </div>

                {/* Pipeline Flow Visualization */}
                <div className="grid grid-cols-4 gap-2 mb-8">
                  {/* Step 1: User Request */}
                  <div className={`p-3 rounded-xl border text-center transition-all ${
                    paymentStatus !== 'CHECKOUT' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}>
                    <Send className="h-5 w-5 mx-auto mb-2" />
                    <span className="block text-[9px] font-bold uppercase">1. Web REST</span>
                    <span className="text-[10px] block opacity-80 font-medium">Create Order</span>
                  </div>

                  {/* Step 2: Order Saved & Published */}
                  <div className={`p-3 rounded-xl border text-center transition-all ${
                    paymentStatus !== 'CHECKOUT' ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}>
                    <RefreshCw className="h-5 w-5 mx-auto mb-2 animate-spin-slow" />
                    <span className="block text-[9px] font-bold uppercase">2. Order Broker</span>
                    <span className="text-[10px] block opacity-80 font-medium">Publish Event</span>
                  </div>

                  {/* Step 3: Payment Service processing */}
                  <div className={`p-3 rounded-xl border text-center transition-all ${
                    paymentStatus === 'PENDING_PAYMENT' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 animate-pulse' :
                    paymentStatus === 'PAYMENT_SUCCESS' || paymentStatus === 'PAYMENT_FAILED' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}>
                    <CreditCard className="h-5 w-5 mx-auto mb-2" />
                    <span className="block text-[9px] font-bold uppercase">3. Payment</span>
                    <span className="text-[10px] block opacity-80 font-medium">Process Event</span>
                  </div>

                  {/* Step 4: Notification Received */}
                  <div className={`p-3 rounded-xl border text-center transition-all ${
                    paymentStatus === 'PAYMENT_SUCCESS' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' :
                    paymentStatus === 'PAYMENT_FAILED' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}>
                    <BellRing className="h-5 w-5 mx-auto mb-2" />
                    <span className="block text-[9px] font-bold uppercase">4. Notification</span>
                    <span className="text-[10px] block opacity-80 font-medium">WS Push</span>
                  </div>
                </div>

                {/* Console Logs */}
                <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800/80 font-mono text-[11px] h-60 overflow-y-auto space-y-2.5">
                  <div className="text-slate-500 text-center border-b border-slate-800/50 pb-2 mb-2">=== CONSOLE EVENT FLOW LOG ===</div>
                  {logs.map((log, index) => (
                    <div key={index} className="flex items-start space-x-1.5 leading-relaxed">
                      <span className="text-slate-600 font-semibold">{log.time}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                        log.type === 'rest' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                        log.type === 'db' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        log.type === 'kafka' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                        log.type === 'websocket' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                        log.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' :
                        log.type === 'error' ? 'bg-rose-500/10 text-rose-500' : 'bg-slate-800 text-slate-400'
                      }`}>{log.type}</span>
                      <span className={`flex-1 ${
                        log.type === 'success' ? 'text-emerald-400' :
                        log.type === 'error' ? 'text-rose-400' : 'text-slate-300'
                      }`}>{log.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Recipe Summary and Payment Output */}
        <div className="lg:col-span-5">
          {paymentStatus === 'CHECKOUT' && (
            <div className="glass rounded-2xl p-6 border border-slate-800/80">
              <h2 className="text-lg font-bold text-slate-100 mb-6">Confirm Order</h2>

              <div className="max-h-40 overflow-y-auto mb-6 space-y-3 pr-2">
                {cart.map((item) => (
                  <div key={item.foodId} className="flex justify-between text-sm">
                    <span className="text-slate-400">{item.name} <strong className="text-slate-200">x{item.quantity}</strong></span>
                    <span className="font-semibold text-slate-200">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-3.5 border-t border-slate-800/80 pt-4 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-200">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Delivery Service</span>
                  <span className="font-semibold text-slate-200">${deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Tax (VAT 10%)</span>
                  <span className="font-semibold text-slate-200">${(subtotal * 0.1).toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-800/80 pt-4 flex justify-between text-sm font-extrabold text-white">
                  <span>Total Amount</span>
                  <span>${(grandTotal + subtotal * 0.1).toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full flex items-center justify-between justify-center space-x-2 rounded-xl bg-rose-500 py-4 text-sm font-extrabold text-white hover:bg-rose-600 transition-all hover:scale-[1.02] active:scale-[0.98] mt-8 shadow-lg shadow-rose-500/20"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <span>Confirm Order & Pay</span>
                    <ArrowRight className="h-4.5 w-4.5" />
                  </>
                )}
              </button>
            </div>
          )}

          {/* Payment Result Panels */}
          {paymentStatus === 'PENDING_PAYMENT' && (
            <div className="glass rounded-2xl p-8 border border-slate-800/80 text-center flex flex-col justify-between justify-center h-full min-h-[480px]">
              <div className="my-auto space-y-6">
                <div className="relative h-24 w-24 mx-auto flex items-center justify-between justify-center rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  <RefreshCw className="h-12 w-12 animate-spin" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-100">Processing Gourmet Payment</h3>
                <p className="text-sm text-slate-400 leading-relaxed max-w-sm mx-auto">
                  Our payment microservice is processing your payment asynchronously in the background. Please wait a moment.
                </p>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest bg-slate-900 border border-slate-800 rounded-lg p-2 max-w-xs mx-auto">
                  Order ID: #{orderCreated?.id}
                </div>
              </div>
            </div>
          )}

          {paymentStatus === 'PAYMENT_SUCCESS' && (
            <div className="glass rounded-2xl p-8 border border-emerald-500/20 bg-emerald-500/[0.01] text-center flex flex-col justify-between justify-center h-full min-h-[480px]">
              <div className="my-auto space-y-6">
                <div className="relative h-24 w-24 mx-auto flex items-center justify-between justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <CheckCircle2 className="h-12 w-12" />
                </div>
                <h3 className="text-2xl font-extrabold text-slate-100">Payment Complete!</h3>
                <p className="text-sm text-slate-400 leading-relaxed max-w-xs mx-auto">
                  {statusMessage || 'Your order was successfully validated and paid through our asynchronous pipeline.'}
                </p>
                <div className="flex flex-col gap-2.5 max-w-xs mx-auto">
                  <button
                    onClick={() => navigate('/orders')}
                    className="w-full flex items-center justify-between justify-center space-x-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 py-3.5 text-xs font-bold text-white transition-all hover:scale-105 active:scale-95"
                  >
                    <span>View Order History</span>
                  </button>
                  <button
                    onClick={() => navigate('/')}
                    className="w-full rounded-xl bg-slate-900 border border-slate-800 py-3.5 text-xs font-bold text-slate-300 hover:text-white transition-all"
                  >
                    Order More Dishes
                  </button>
                </div>
              </div>
            </div>
          )}

          {paymentStatus === 'PAYMENT_FAILED' && (
            <div className="glass rounded-2xl p-8 border border-rose-500/20 bg-rose-500/[0.01] text-center flex flex-col justify-between justify-center h-full min-h-[480px]">
              <div className="my-auto space-y-6">
                <div className="relative h-24 w-24 mx-auto flex items-center justify-between justify-center rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400">
                  <XCircle className="h-12 w-12" />
                </div>
                <h3 className="text-2xl font-extrabold text-slate-100">Payment Failed</h3>
                <p className="text-sm text-slate-400 leading-relaxed max-w-xs mx-auto">
                  {statusMessage || 'Payment transaction failed. Please try checkout again.'}
                </p>
                <div className="flex flex-col gap-2.5 max-w-xs mx-auto">
                  <button
                    onClick={() => setPaymentStatus('CHECKOUT')}
                    className="w-full flex items-center justify-between justify-center space-x-2 rounded-xl bg-rose-500 hover:bg-rose-600 py-3.5 text-xs font-bold text-white transition-all hover:scale-105 active:scale-95"
                  >
                    <span>Retry Checkout</span>
                  </button>
                  <button
                    onClick={() => navigate('/')}
                    className="w-full rounded-xl bg-slate-900 border border-slate-800 py-3.5 text-xs font-bold text-slate-300 hover:text-white transition-all"
                  >
                    Back to Menu
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
