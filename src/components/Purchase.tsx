import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Search, Trash2, CreditCard } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export default function Purchase() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await api.inventory.getAll();
      setProducts(data.filter((p: Product) => p.quantity > 0));
    } catch (error) {
      console.error('Failed to load products:', error);
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.product.id === product.id);
    if (existingItem) {
      if (existingItem.quantity < product.quantity) {
        setCart(
          cart.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        );
      }
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    const product = products.find((p) => p.id === productId);
    if (product && newQuantity > 0 && newQuantity <= product.quantity) {
      setCart(
        cart.map((item) =>
          item.product.id === productId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  const getTotalAmount = () => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  };

  const handleCheckout = async () => {
    try {
      // Customer name is mandatory
      if (!customerName || !customerName.trim()) {
        alert('Customer name is required');
        return;
      }

      // Customer phone is mandatory
      if (!customerPhone || !customerPhone.trim()) {
        alert('Customer phone is required');
        return;
      }

      // Cart must not be empty
      if (cart.length === 0) {
        alert('Cart is empty');
        return;
      }

      let customerId = null;

      // Check if customer exists
      const existingCustomer = await api.customers.searchByPhone(customerPhone);
      if (existingCustomer) {
        customerId = existingCustomer.id;
      } else {
        // Create new customer with mandatory name and phone
        const newCustomer = await api.customers.create({
          name: customerName,
          phone: customerPhone,
        });
        customerId = newCustomer.id;
      }

      const items = cart.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      }));

      await api.purchases.create({
        customer_id: customerId,
        items,
        payment_method: paymentMethod,
      });

      alert('Purchase completed successfully!');
      setCart([]);
      setCustomerPhone('');
      setCustomerName('');
      setShowPayment(false);
      loadProducts();
    } catch (error) {
      alert('Failed to complete purchase: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  return (
    <div className="grid grid-cols-2 gap-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Products</h2>

        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md max-h-[600px] overflow-y-auto">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
              onClick={() => addToCart(product)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-800">{product.name}</h3>
                  <p className="text-sm text-gray-500">{product.category}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-800">${product.price.toFixed(2)}</p>
                  <p className="text-sm text-gray-500">Stock: {product.quantity}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Cart</h2>

        <div className="bg-white rounded-lg shadow-md p-4 mb-4">
          <div className="space-y-4">
            {cart.map((item) => (
              <div key={item.product.id} className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800">{item.product.name}</h4>
                  <p className="text-sm text-gray-500">${item.product.price.toFixed(2)} each</p>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="1"
                    max={item.product.quantity}
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.product.id, parseInt(e.target.value))}
                    className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                  />
                  <p className="font-semibold text-gray-800 w-20 text-right">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-red-600 hover:bg-red-50 p-1 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {cart.length === 0 && (
            <p className="text-center text-gray-500 py-8">Cart is empty</p>
          )}

          {cart.length > 0 && (
            <>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-lg font-semibold text-gray-800">Total:</span>
                  <span className="text-2xl font-bold text-blue-600">
                    ${getTotalAmount().toFixed(2)}
                  </span>
                </div>

                <div className="space-y-3 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter customer name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="Enter customer phone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <button
                  onClick={() => setShowPayment(true)}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium"
                >
                  <CreditCard className="w-5 h-5" />
                  Proceed to Payment
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {showPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Payment</h3>

            <div className="mb-4">
              <p className="text-3xl font-bold text-center text-blue-600 mb-6">
                ${getTotalAmount().toFixed(2)}
              </p>

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="upi">UPI</option>
                <option value="wallet">Wallet</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCheckout}
                className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
              >
                Complete Purchase
              </button>
              <button
                onClick={() => setShowPayment(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
