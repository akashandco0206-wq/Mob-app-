import React, { useState } from 'react';
import { Search, ScanLine, Plus, Minus, Trash2, CreditCard, Banknote, Smartphone, Receipt, CheckCircle, Printer, X, QrCode } from 'lucide-react';

const POS = ({ onCheckout, products = [] }) => {
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [activePayment, setActivePayment] = useState('Cash');
  const [searchQuery, setSearchQuery] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [billData, setBillData] = useState(null);
  const [scanningUPI, setScanningUPI] = useState(false);
  const [processingCard, setProcessingCard] = useState(false);

  const categories = ['All Items', 'Clothing', 'Electronics', 'Cosmetics', 'Footwear', 'Toys', 'Home & Kitchen'];

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'All Items' || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const tax = subtotal * 0.18; // 18% GST
  const total = subtotal + tax;

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      updateQty(product.id, 1);
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const updateQty = (id, delta) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : item;
      }
      return item;
    }));
  };

  const removeItem = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const handlePayment = () => {
    if (cart.length === 0) {
      alert("Cart is empty! Add items to bill first.");
      return;
    }
    if (!customerPhone) {
      alert("Please enter a Customer Phone Number before proceeding with the payment.");
      return;
    }
    
    // Generate Bill
    const newBill = {
      items: [...cart],
      subtotal, tax, total, activePayment,
      customerName, customerPhone,
      invoiceNo: `INV-${Math.floor(Math.random() * 10000)}`,
      date: new Date().toLocaleString()
    };
    
    setBillData(newBill);
    if (onCheckout) onCheckout(newBill);
  };

  const closeBill = () => {
    setBillData(null);
    setCart([]);
    setCustomerPhone('');
    setCustomerName('');
  };

  const simulateUPIScan = () => {
    if (cart.length === 0) {
      alert("Cart is empty! Add items to bill first.");
      return;
    }
    if (!customerPhone) {
      alert("Please enter a Customer Phone Number before scanning.");
      return;
    }
    
    setScanningUPI(true);
    setTimeout(() => {
      setScanningUPI(false);
      handlePayment();
    }, 1500);
  };

  const processCardPayment = () => {
    if (cart.length === 0) {
      alert("Cart is empty! Add items to bill first.");
      return;
    }
    if (!customerPhone) {
      alert("Please enter a Customer Phone Number before proceeding.");
      return;
    }
    
    setProcessingCard(true);
    setTimeout(() => {
      setProcessingCard(false);
      handlePayment();
    }, 1500);
  };

  return (
    <div className="flex flex-col lg:flex-row h-full max-h-screen p-2 md:p-4 gap-4 animate-fade-in">
      
      {/* Products Section */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search products or scan barcode..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all text-sm"
            />
          </div>
          <button 
            onClick={() => alert("Scanner opened! Please point camera to barcode.")}
            className="p-2.5 bg-primary-50 text-primary-600 rounded-xl hover:bg-primary-100 transition-colors"
          >
            <ScanLine size={20} />
          </button>
        </div>

        {/* Categories */}
        <div className="flex overflow-x-auto p-3 gap-2 border-b border-slate-50 no-scrollbar">
          {categories.map((cat, i) => (
            <button 
              key={i} 
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredProducts.length > 0 ? (
            filteredProducts.map(prod => (
              <div 
                key={prod.id} 
                onClick={() => addToCart(prod)}
                className="group relative bg-white border border-slate-200 rounded-2xl p-4 flex flex-col items-center text-center hover:border-primary-500 hover:shadow-md transition-all cursor-pointer active:scale-95"
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{prod.img}</div>
                <h4 className="text-sm font-semibold text-slate-800 line-clamp-2 leading-tight mb-1">{prod.name}</h4>
                <p className="text-primary-600 font-bold mt-auto">${prod.price.toFixed(2)}</p>
                
                {/* Overlay Add Indicator */}
                <div className="absolute top-2 right-2 bg-primary-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Plus size={14} />
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-10 text-slate-400">
              <Search size={48} className="mb-4 opacity-20" />
              <p>No products found in this category.</p>
            </div>
          )}
        </div>
      </div>

      {/* Cart / Billing Section */}
      <div className="w-full lg:w-96 flex flex-col bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden shrink-0">
        <div className="p-4 border-b border-slate-100 bg-slate-800 text-white flex justify-between items-center">
          <h2 className="font-bold flex items-center gap-2"><Receipt size={18} /> Current Order</h2>
          <span className="text-xs bg-slate-700 px-2 py-1 rounded-md">
            {cart.length > 0 ? `${cart.reduce((a,c) => a + c.qty, 0)} items` : 'Empty'}
          </span>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <Receipt size={48} className="mb-4 opacity-20" />
              <p className="text-sm font-medium">Your cart is empty</p>
              <p className="text-xs mt-1">Tap products to add them to bill</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 animate-fade-in">
                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-2xl shadow-sm">
                  {item.img}
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-slate-800 leading-tight">{item.name}</h4>
                  <p className="text-primary-600 font-bold text-sm">${item.price.toFixed(2)}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg px-2 py-1">
                      <button onClick={() => updateQty(item.id, -1)} className="text-slate-500 hover:text-slate-800"><Minus size={14} /></button>
                      <span className="text-sm font-bold w-4 text-center">{item.qty}</span>
                      <button onClick={() => updateQty(item.id, 1)} className="text-slate-500 hover:text-slate-800"><Plus size={14} /></button>
                    </div>
                    <button onClick={() => removeItem(item.id)} className="text-rose-500 p-1 hover:bg-rose-50 rounded">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Payment */}
        <div className="p-4 bg-slate-50 border-t border-slate-200">
          {/* Customer Info Input */}
          <div className="mb-4 space-y-2">
            <input 
              type="tel" 
              placeholder="Customer Phone Number *" 
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
              required
            />
            <input 
              type="text" 
              placeholder="Customer Name (Optional)" 
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
            />
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Tax (GST 18%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Discount</span>
              <span className="text-emerald-500">-$0.00</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-3">
            {[
              { id: 'Cash', icon: <Banknote size={20} /> },
              { id: 'UPI', icon: <Smartphone size={20} /> },
            ].map(method => (
              <button 
                key={method.id}
                onClick={() => setActivePayment(method.id)}
                className={`flex flex-col items-center justify-center gap-1 p-2 border rounded-xl transition-colors ${
                  activePayment === method.id 
                    ? 'bg-primary-50 border-primary-500 text-primary-700 shadow-sm' 
                    : 'bg-white border-slate-200 hover:border-primary-300 text-slate-600'
                }`}
              >
                {method.icon}
                <span className="text-xs font-semibold">{method.id}</span>
                {activePayment === method.id && (
                  <CheckCircle size={12} className="absolute top-1 right-1 text-primary-500" />
                )}
              </button>
            ))}
          </div>

          {activePayment === 'UPI' && (
            <div className="bg-white p-4 rounded-xl border border-slate-200 mb-3 flex flex-col items-center justify-center animate-fade-in shadow-inner relative overflow-hidden">
              {scanningUPI ? (
                <div className="absolute inset-0 bg-white/90 z-10 flex flex-col items-center justify-center animate-fade-in backdrop-blur-sm">
                  <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                  <p className="font-bold text-emerald-600">Verifying Payment...</p>
                </div>
              ) : null}
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 mb-2 cursor-pointer hover:border-primary-300 transition-colors" onClick={simulateUPIScan} title="Click QR to simulate successful scan">
                <QrCode size={100} className="text-slate-800" />
              </div>
              <p className="text-sm font-bold text-slate-900">Scan to Pay ${total.toFixed(2)}</p>
              <button onClick={simulateUPIScan} className="text-xs text-primary-600 font-bold hover:underline mt-1">
                Click QR to simulate scan
              </button>
            </div>
          )}

          <button 
            onClick={handlePayment}
            className={`w-full font-bold py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-lg ${
              cart.length > 0 
                ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-primary-500/30 active:scale-95' 
                : 'bg-slate-300 text-slate-500 cursor-not-allowed'
            }`}
          >
            Pay ${total.toFixed(2)}
          </button>
        </div>
      </div>

      {/* Bill Receipt Modal */}
      {billData && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col max-h-full">
            <div className="bg-slate-800 p-4 flex items-center justify-between text-white">
              <h3 className="font-bold">Invoice Details</h3>
              <button onClick={closeBill} className="text-slate-300 hover:text-white transition-colors"><X size={20}/></button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto">
              <div className="text-center mb-6 border-b border-dashed border-slate-300 pb-6">
                <h2 className="text-2xl font-bold text-slate-900">RetailSync</h2>
                <p className="text-sm text-slate-500">123 Market Street, NY 10001</p>
                <div className="mt-4 text-left text-sm text-slate-600 space-y-1">
                  <p><strong>Invoice:</strong> #{billData.invoiceNo}</p>
                  <p><strong>Date:</strong> {billData.date}</p>
                  <p><strong>Customer:</strong> {billData.customerName || billData.customerPhone}</p>
                  <p><strong>Payment:</strong> {billData.activePayment}</p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                {billData.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-slate-700 flex-1 pr-2">{item.name} <span className="text-slate-400">x{item.qty}</span></span>
                    <span className="font-semibold text-slate-900">${(item.price * item.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-slate-300 pt-4 space-y-2 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>${billData.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (18%)</span>
                  <span>${billData.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total</span>
                  <span>${billData.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-3">
              <button onClick={() => window.print()} className="flex-1 bg-white border border-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors">
                <Printer size={18}/> Print
              </button>
              <button onClick={closeBill} className="flex-1 bg-primary-600 text-white font-semibold py-2.5 rounded-xl hover:bg-primary-700 transition-colors shadow-sm">
                New Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;
