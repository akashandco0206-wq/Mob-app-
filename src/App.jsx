import React, { useState } from 'react';
import { Home, ShoppingCart, Package, Users, BarChart3, Settings, LogOut, Menu, UserCircle, Bell, Search, ScanLine, Smartphone } from 'lucide-react';
import Dashboard from './components/Dashboard';
import POS from './components/POS';
import Inventory from './components/Inventory';
import Customers from './components/Customers';
import Auth from './components/Auth';
import Reports from './components/Reports';
import './App.css'; // Might be removed or kept

const initialProducts = [
  { id: 1, name: "Sony Wireless Headphones", category: "Electronics", price: 120.00, img: "🎧", stock: 45, sku: 'PRD-001' },
  { id: 2, name: "Cotton T-Shirt - Blue", category: "Clothing", price: 25.50, img: "👕", stock: 12, sku: 'PRD-002' },
  { id: 3, name: "Smart Watch Series 5", category: "Electronics", price: 299.99, img: "⌚", stock: 0, sku: 'PRD-003' },
  { id: 4, name: "Running Shoes", category: "Footwear", price: 89.99, img: "👟", stock: 20, sku: 'PRD-006' },
  { id: 5, name: "Ceramic Coffee Mug", category: "Home & Kitchen", price: 12.50, img: "☕", stock: 8, sku: 'PRD-005' },
  { id: 6, name: "Denim Jacket", category: "Clothing", price: 75.00, img: "🧥", stock: 15, sku: 'PRD-007' },
  { id: 7, name: "Wireless Mouse", category: "Electronics", price: 29.99, img: "🖱️", stock: 35, sku: 'PRD-008' },
  { id: 8, name: "Moisturizer Cream 50ml", category: "Cosmetics", price: 45.00, img: "🧴", stock: 150, sku: 'PRD-004' },
  { id: 9, name: "Action Figure", category: "Toys", price: 19.99, img: "🧸", stock: 10, sku: 'PRD-009' }
];

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [userRole, setUserRole] = useState('Admin'); // Admin, Cashier, Manager
  const [userName, setUserName] = useState('Admin'); // Extracted login name
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState(initialProducts);

  if (!isAuthenticated) {
    return <Auth onLogin={(role, name) => { 
      setIsAuthenticated(true); 
      setUserRole(role); 
      setUserName(name); 
    }} />;
  }

  const handleCheckout = (bill) => {
    setTransactions([bill, ...transactions]);
    // Deduct stock in real-time
    setProducts(prevProducts => {
      let updated = [...prevProducts];
      bill.items.forEach(cartItem => {
        updated = updated.map(p => 
          p.id === cartItem.id ? { ...p, stock: Math.max(0, p.stock - cartItem.qty) } : p
        );
      });
      return updated;
    });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard transactions={transactions} products={products} />;
      case 'pos': return <POS onCheckout={handleCheckout} products={products} />;
      case 'inventory': return <Inventory products={products} onAddProduct={(p) => setProducts([p, ...products])} />;
      case 'customers': return <Customers transactions={transactions} />;
      case 'reports': return <Reports transactions={transactions} products={products} />;
      default: return <Dashboard transactions={transactions} products={products} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-800">
      
      {/* Sidebar for Tablet/Desktop (Hidden on small mobile) */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 z-10 shadow-sm">
        <div className="p-6 flex items-center gap-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
            <ShoppingCart size={20} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight text-slate-900">RetailSync</h1>
            <p className="text-xs text-slate-500 font-medium">Enterprise POS</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <NavItem icon={<Home size={20} />} label="Dashboard" isActive={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon={<ScanLine size={20} />} label="Billing / POS" isActive={activeTab === 'pos'} onClick={() => setActiveTab('pos')} />
          <NavItem icon={<Package size={20} />} label="Inventory" isActive={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} />
          <NavItem icon={<Users size={20} />} label="Customers" isActive={activeTab === 'customers'} onClick={() => setActiveTab('customers')} />
          <NavItem icon={<BarChart3 size={20} />} label="Reports" isActive={activeTab === 'reports'} onClick={() => setActiveTab('reports')} />
        </div>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <UserCircle size={36} className="text-slate-400" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate capitalize">{userName}</p>
              <p className="text-xs text-primary-600 font-medium">{userRole}</p>
            </div>
          </div>
          <button 
            onClick={() => setIsAuthenticated(false)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative w-full overflow-hidden">
        
        {/* Mobile Header */}
        <header className="md:hidden glass z-20 px-4 py-3 flex items-center justify-between sticky top-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white">
              <ShoppingCart size={16} />
            </div>
            <h1 className="font-bold text-lg text-slate-900">RetailSync</h1>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => alert("Opening Notifications...")} className="p-2 rounded-full bg-white shadow-sm text-slate-500 hover:text-primary-600">
              <Bell size={18} />
            </button>
            <button onClick={() => alert("Opening Profile Settings...")} className="p-2 rounded-full bg-white shadow-sm text-slate-500 hover:text-primary-600">
              <UserCircle size={18} />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto pb-20 md:pb-0 relative scroll-smooth">
          {renderContent()}
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden glass fixed bottom-0 w-full px-2 py-2 flex justify-around items-center border-t border-slate-200/50 pb-safe z-30">
          <MobileNavTab icon={<Home size={22} />} label="Home" isActive={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <MobileNavTab icon={<ScanLine size={22} />} label="POS" isActive={activeTab === 'pos'} onClick={() => setActiveTab('pos')} />
          <MobileNavTab icon={<Package size={22} />} label="Stock" isActive={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} />
          <MobileNavTab icon={<Users size={22} />} label="CRM" isActive={activeTab === 'customers'} onClick={() => setActiveTab('customers')} />
        </nav>
      </main>
    </div>
  );
}

const NavItem = ({ icon, label, isActive, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      isActive 
        ? 'bg-primary-50 text-primary-700 font-semibold shadow-sm' 
        : 'text-slate-600 hover:bg-slate-50 font-medium hover:text-slate-900'
    }`}
  >
    <div className={isActive ? 'text-primary-600' : 'text-slate-400'}>{icon}</div>
    <span>{label}</span>
  </button>
);

const MobileNavTab = ({ icon, label, isActive, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center p-2 min-w-[64px] transition-colors ${
      isActive ? 'text-primary-600' : 'text-slate-500'
    }`}
  >
    <div className={`mb-1 transition-transform ${isActive ? 'scale-110' : ''}`}>{icon}</div>
    <span className={`text-[10px] ${isActive ? 'font-bold' : 'font-medium'}`}>{label}</span>
  </button>
);

export default App;
