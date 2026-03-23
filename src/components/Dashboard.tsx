import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Package, ShoppingCart, Users, FileText, BarChart3, Menu, X } from 'lucide-react';
import Inventory from './Inventory';
import Purchase from './Purchase';
import PurchaseHistory from './PurchaseHistory';
import Reports from './Reports';

type View = 'inventory' | 'purchase' | 'history' | 'reports';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [currentView, setCurrentView] = useState<View>('purchase');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'purchase' as View, label: 'New Purchase', icon: ShoppingCart },
    { id: 'inventory' as View, label: 'Inventory', icon: Package },
    { id: 'history' as View, label: 'Purchase History', icon: FileText },
    ...(user?.role === 'admin' ? [{ id: 'reports' as View, label: 'Reports', icon: BarChart3 }] : []),
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="text-xl font-bold text-gray-800">Super Market Billing</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-800">{user?.full_name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
            <button
              onClick={logout}
              className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="flex">
        {sidebarOpen && (
          <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-57px)]">
            <nav className="p-4 space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      currentView === item.id
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        )}

        <main className="flex-1 p-6">
          {currentView === 'inventory' && <Inventory />}
          {currentView === 'purchase' && <Purchase />}
          {currentView === 'history' && <PurchaseHistory />}
          {currentView === 'reports' && <Reports />}
        </main>
      </div>
    </div>
  );
}
