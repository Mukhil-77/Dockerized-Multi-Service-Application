import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Eye } from 'lucide-react';

interface Purchase {
  id: string;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  created_at: string;
  customers: { name: string; phone: string } | null;
  users: { full_name: string } | null;
  purchase_items?: {
    quantity: number;
    price_at_purchase: number;
    subtotal: number;
    products: { name: string; category: string } | null;
  }[];
}

export default function PurchaseHistory() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);

  useEffect(() => {
    loadPurchases();
  }, []);

  const loadPurchases = async () => {
    try {
      const data = await api.purchases.getAll();
      setPurchases(data);
    } catch (error) {
      console.error('Failed to load purchases:', error);
    }
  };

  const viewDetails = async (purchaseId: string) => {
    try {
      const data = await api.purchases.getById(purchaseId);
      setSelectedPurchase(data);
    } catch (error) {
      console.error('Failed to load purchase details:', error);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Purchase History</h2>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Customer</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Staff</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Amount</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Payment</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {purchases.map((purchase) => (
              <tr key={purchase.id} className="border-b border-gray-100">
                <td className="px-6 py-4 text-sm text-gray-800">
                  {new Date(purchase.created_at).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {purchase.customers ? (
                    <div>
                      <div className="font-medium">{purchase.customers.name}</div>
                      <div className="text-xs text-gray-500">{purchase.customers.phone}</div>
                    </div>
                  ) : (
                    <span className="text-gray-400">Walk-in</span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {purchase.users?.full_name || 'N/A'}
                </td>
                <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                  ${parseFloat(purchase.total_amount.toString()).toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs capitalize">
                    {purchase.payment_method}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <button
                    onClick={() => viewDetails(purchase.id)}
                    className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedPurchase && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Purchase Details</h3>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium">{new Date(selectedPurchase.created_at).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Payment Method</p>
                <p className="font-medium capitalize">{selectedPurchase.payment_method}</p>
              </div>
              {selectedPurchase.customers && (
                <>
                  <div>
                    <p className="text-sm text-gray-500">Customer Name</p>
                    <p className="font-medium">{selectedPurchase.customers.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Customer Phone</p>
                    <p className="font-medium">{selectedPurchase.customers.phone}</p>
                  </div>
                </>
              )}
              <div>
                <p className="text-sm text-gray-500">Staff</p>
                <p className="font-medium">{selectedPurchase.users?.full_name || 'N/A'}</p>
              </div>
            </div>

            <h4 className="font-semibold text-gray-800 mb-3">Items</h4>
            <div className="space-y-2 mb-6">
              {selectedPurchase.purchase_items?.map((item, index) => (
                <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                  <div>
                    <p className="font-medium">{item.products?.name || 'Unknown Product'}</p>
                    <p className="text-sm text-gray-500">
                      {item.quantity} x ${item.price_at_purchase.toFixed(2)}
                    </p>
                  </div>
                  <p className="font-semibold">${item.subtotal.toFixed(2)}</p>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold">Total Amount:</span>
                <span className="text-2xl font-bold text-blue-600">
                  ${parseFloat(selectedPurchase.total_amount.toString()).toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedPurchase(null)}
              className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
