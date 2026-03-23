import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { TrendingDown, PackageX, Users, TrendingUp, DollarSign } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  category: string;
  quantity: number;
  price: number;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  total_purchases: number;
}

interface User {
  id: string;
  full_name: string;
  email: string;
  total_sales: number;
}

interface SalesSummary {
  today: number;
  total: number;
  transactions: number;
}

export default function Reports() {
  const [activeTab, setActiveTab] = useState<'low-stock' | 'unsold' | 'top-customers' | 'top-sellers'>('low-stock');
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [unsoldProducts, setUnsoldProducts] = useState<Product[]>([]);
  const [topCustomers, setTopCustomers] = useState<Customer[]>([]);
  const [topSellers, setTopSellers] = useState<User[]>([]);
  const [salesSummary, setSalesSummary] = useState<SalesSummary | null>(null);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const [lowStock, unsold, customers, sellers, summary] = await Promise.all([
        api.reports.getLowStock(),
        api.reports.getUnsoldProducts(),
        api.reports.getTopCustomers(),
        api.reports.getTopSellers(),
        api.reports.getSalesSummary(),
      ]);

      setLowStockProducts(lowStock);
      setUnsoldProducts(unsold);
      setTopCustomers(customers);
      setTopSellers(sellers);
      setSalesSummary(summary);
    } catch (error) {
      console.error('Failed to load reports:', error);
    }
  };

  const tabs = [
    { id: 'low-stock' as const, label: 'Low Stock', icon: TrendingDown },
    { id: 'unsold' as const, label: 'Unsold Products', icon: PackageX },
    { id: 'top-customers' as const, label: 'Top Customers', icon: Users },
    { id: 'top-sellers' as const, label: 'Top Sellers', icon: TrendingUp },
  ];

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Reports Dashboard</h2>

        {salesSummary && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-3 rounded-full">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Today's Sales</p>
                  <p className="text-2xl font-bold text-blue-600">${salesSummary.today.toFixed(2)}</p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="bg-green-600 p-3 rounded-full">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Sales</p>
                  <p className="text-2xl font-bold text-green-600">${salesSummary.total.toFixed(2)}</p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="bg-orange-600 p-3 rounded-full">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Transactions</p>
                  <p className="text-2xl font-bold text-orange-600">{salesSummary.transactions}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {activeTab === 'low-stock' && (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Product</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Current Stock</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Reorder Level</th>
              </tr>
            </thead>
            <tbody>
              {lowStockProducts.map((product) => (
                <tr key={product.id} className="border-b border-gray-100">
                  <td className="px-6 py-4 text-sm text-gray-800">{product.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{product.category}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className="text-orange-600 font-medium">{product.quantity}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{product.reorder_level}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'unsold' && (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Product</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Price</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Stock</th>
              </tr>
            </thead>
            <tbody>
              {unsoldProducts.map((product) => (
                <tr key={product.id} className="border-b border-gray-100">
                  <td className="px-6 py-4 text-sm text-gray-800">{product.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{product.category}</td>
                  <td className="px-6 py-4 text-sm text-gray-800">${product.price.toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{product.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'top-customers' && (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Rank</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Customer</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Phone</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Total Purchases</th>
              </tr>
            </thead>
            <tbody>
              {topCustomers.map((customer, index) => (
                <tr key={customer.id} className="border-b border-gray-100">
                  <td className="px-6 py-4 text-sm text-gray-600">{index + 1}</td>
                  <td className="px-6 py-4 text-sm text-gray-800">{customer.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{customer.phone}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-green-600">
                    ${parseFloat(customer.total_purchases.toString()).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'top-sellers' && (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Rank</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Staff Member</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Total Sales</th>
              </tr>
            </thead>
            <tbody>
              {topSellers.map((seller, index) => (
                <tr key={seller.id} className="border-b border-gray-100">
                  <td className="px-6 py-4 text-sm text-gray-600">{index + 1}</td>
                  <td className="px-6 py-4 text-sm text-gray-800">{seller.full_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{seller.email}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-blue-600">
                    ${parseFloat(seller.total_sales.toString()).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
