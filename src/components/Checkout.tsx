import { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, CreditCard, Loader2, CheckCircle } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { supabase, ShippingZone } from '../lib/supabase';
import { formatCurrency, generateOrderNumber } from '../lib/utils';

interface CheckoutProps {
  onBack: () => void;
}

declare global {
  interface Window {
    PaystackPop?: {
      setup: (config: {
        key: string;
        email: string;
        amount: number;
        currency: string;
        ref: string;
        onClose: () => void;
        callback: (response: { reference: string }) => void;
      }) => {
        openIframe: () => void;
      };
    };
  }
}

export const Checkout = ({ onBack }: CheckoutProps) => {
  const { cart, getCartTotal, clearCart } = useCart();
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([]);
  const [filteredZones, setFilteredZones] = useState<ShippingZone[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingArea: '',
    deliveryMethod: 'prepaid' as 'prepaid' | 'pay_on_delivery',
  });

  const [selectedZone, setSelectedZone] = useState<ShippingZone | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  useEffect(() => {
    fetchShippingZones();
  }, []);

  const fetchShippingZones = async () => {
    const { data } = await supabase
      .from('shipping_zones')
      .select('*')
      .order('area_name');

    if (data) {
      setShippingZones(data);
    }
  };

  const handleAreaSearch = (value: string) => {
    setFormData({ ...formData, shippingArea: value });

    if (value.length > 0) {
      const filtered = shippingZones.filter((zone) =>
        zone.area_name.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredZones(filtered);
      setShowSuggestions(true);
    } else {
      setFilteredZones([]);
      setShowSuggestions(false);
    }

    const exactMatch = shippingZones.find(
      (zone) => zone.area_name.toLowerCase() === value.toLowerCase()
    );
    setSelectedZone(exactMatch || null);
  };

  const selectZone = (zone: ShippingZone) => {
    setFormData({ ...formData, shippingArea: zone.area_name });
    setSelectedZone(zone);
    setShowSuggestions(false);
  };

  const subtotal = getCartTotal();
  const shippingFee =
    formData.deliveryMethod === 'prepaid' && selectedZone ? selectedZone.price : 0;
  const total = subtotal + shippingFee;

  const verifyStock = async () => {
    for (const item of cart) {
      const { data: product } = await supabase
        .from('products')
        .select('stock_count')
        .eq('id', item.product.id)
        .maybeSingle();

      if (!product || product.stock_count < item.quantity) {
        throw new Error(
          `Insufficient stock for ${item.product.name}. Please refresh and try again.`
        );
      }
    }
  };

  const createOrder = async (paymentRef: string, paymentStatus: string) => {
    const orderNum = generateOrderNumber();

    const { error } = await supabase.from('orders').insert({
      order_number: orderNum,
      customer_name: formData.customerName,
      customer_email: formData.customerEmail,
      customer_phone: formData.customerPhone,
      items: cart,
      subtotal,
      shipping_fee: shippingFee,
      total,
      shipping_area: formData.shippingArea,
      delivery_method: formData.deliveryMethod,
      payment_status: paymentStatus,
      payment_reference: paymentRef,
      order_status: 'pending',
    });

    if (error) throw error;

    for (const item of cart) {
      await supabase.rpc('decrement_stock', {
        product_id: item.product.id,
        quantity: item.quantity,
      });
    }

    return orderNum;
  };

  const handlePaystackPayment = async () => {
    try {
      setLoading(true);
      await verifyStock();

      const paystackKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
      const reference = `ISN-${Date.now()}`;

      if (!window.PaystackPop) {
        throw new Error('Paystack not loaded. Please refresh the page.');
      }

      const handler = window.PaystackPop.setup({
        key: paystackKey,
        email: formData.customerEmail,
        amount: total * 100,
        currency: 'NGN',
        ref: reference,
        onClose: () => {
          setLoading(false);
        },
        callback: async (response) => {
          try {
            const orderNum = await createOrder(response.reference, 'completed');
            setOrderNumber(orderNum);
            setSuccess(true);
            clearCart();
          } catch (error) {
            alert(error instanceof Error ? error.message : 'Failed to create order');
          } finally {
            setLoading(false);
          }
        },
      });

      handler.openIframe();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Payment failed');
      setLoading(false);
    }
  };

  const handlePayOnDelivery = async () => {
    try {
      setLoading(true);
      await verifyStock();

      const orderNum = await createOrder('POD', 'pending');
      setOrderNumber(orderNum);
      setSuccess(true);
      clearCart();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.customerName || !formData.customerEmail || !formData.customerPhone) {
      alert('Please fill in all required fields');
      return;
    }

    if (!formData.shippingArea) {
      alert('Please select a delivery area');
      return;
    }

    if (formData.deliveryMethod === 'prepaid') {
      await handlePaystackPayment();
    } else {
      await handlePayOnDelivery();
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 text-center border border-gray-700">
          <div className="bg-green-500/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>

          <h2 className="text-white text-2xl font-bold mb-2">Order Confirmed!</h2>
          <p className="text-gray-400 mb-6">
            Your order has been successfully placed.
          </p>

          <div className="bg-gray-900 rounded-lg p-4 mb-6 border border-gray-700">
            <p className="text-gray-400 text-sm mb-1">Order Number</p>
            <p className="text-[#D4AF37] font-bold text-xl">{orderNumber}</p>
          </div>

          <p className="text-gray-400 text-sm mb-6">
            We'll contact you shortly at {formData.customerPhone} to confirm delivery details.
          </p>

          <button
            onClick={() => {
              setSuccess(false);
              onBack();
            }}
            className="w-full bg-gradient-to-r from-[#D4AF37] to-orange-500 text-[#121212] font-bold py-3 rounded-lg hover:shadow-lg transition-all"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Cart
        </button>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-white text-2xl font-bold mb-6">Checkout</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData({ ...formData, customerName: e.target.value })
                  }
                  className="w-full bg-gray-900 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-[#D4AF37]"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Email Address *</label>
                <input
                  type="email"
                  required
                  value={formData.customerEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, customerEmail: e.target.value })
                  }
                  className="w-full bg-gray-900 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-[#D4AF37]"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={formData.customerPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, customerPhone: e.target.value })
                  }
                  className="w-full bg-gray-900 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-[#D4AF37]"
                  placeholder="08012345678"
                />
              </div>

              <div className="relative">
                <label className="block text-gray-400 text-sm mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Delivery Area *
                </label>
                <input
                  type="text"
                  required
                  value={formData.shippingArea}
                  onChange={(e) => handleAreaSearch(e.target.value)}
                  onFocus={() => {
                    if (filteredZones.length > 0) setShowSuggestions(true);
                  }}
                  className="w-full bg-gray-900 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-[#D4AF37]"
                  placeholder="Search for your area..."
                />

                {showSuggestions && filteredZones.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-gray-900 border border-gray-700 rounded-lg max-h-60 overflow-y-auto">
                    {filteredZones.map((zone) => (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => selectZone(zone)}
                        className="w-full text-left px-4 py-3 hover:bg-gray-800 text-white border-b border-gray-800 last:border-b-0 flex justify-between items-center"
                      >
                        <span>{zone.area_name}</span>
                        <span className="text-[#D4AF37] text-sm font-semibold">
                          {formatCurrency(zone.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {selectedZone && (
                  <p className="text-green-500 text-sm mt-2">
                    Delivery fee: {formatCurrency(selectedZone.price)}
                  </p>
                )}
              </div>

              <div className="bg-gradient-to-br from-orange-900/20 to-orange-800/20 border border-orange-700/50 rounded-lg p-4">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#D4AF37]" />
                  Delivery Payment Method
                </h3>

                <div className="space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value="prepaid"
                      checked={formData.deliveryMethod === 'prepaid'}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          deliveryMethod: e.target.value as 'prepaid',
                        })
                      }
                      className="mt-1"
                    />
                    <div>
                      <p className="text-white font-medium">Prepaid Delivery</p>
                      <p className="text-gray-400 text-sm">
                        Pay delivery fee now with your order
                        {selectedZone && ` (${formatCurrency(selectedZone.price)})`}
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value="pay_on_delivery"
                      checked={formData.deliveryMethod === 'pay_on_delivery'}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          deliveryMethod: e.target.value as 'pay_on_delivery',
                        })
                      }
                      className="mt-1"
                    />
                    <div>
                      <p className="text-white font-medium">Pay Rider on Delivery</p>
                      <p className="text-gray-400 text-sm">
                        Pay delivery fee directly to dispatch rider when your order arrives
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#D4AF37] to-orange-500 text-[#121212] font-bold py-4 rounded-lg hover:shadow-lg hover:shadow-orange-500/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    Complete Order - {formatCurrency(total)}
                  </>
                )}
              </button>
            </form>
          </div>

          <div>
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 border border-gray-700 sticky top-24">
              <h3 className="text-white font-bold text-lg mb-4">Order Summary</h3>

              <div className="space-y-3 mb-6">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex justify-between text-sm">
                    <span className="text-gray-400">
                      {item.product.name} x {item.quantity}
                    </span>
                    <span className="text-white font-semibold">
                      {formatCurrency(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-700 pt-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="text-white font-semibold">
                    {formatCurrency(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Shipping Fee</span>
                  <span className="text-white font-semibold">
                    {formData.deliveryMethod === 'prepaid'
                      ? formatCurrency(shippingFee)
                      : 'Pay on Delivery'}
                  </span>
                </div>

                <div className="border-t border-gray-700 pt-3 flex justify-between">
                  <span className="text-white font-bold text-lg">Total</span>
                  <span className="text-[#D4AF37] font-bold text-2xl">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
