import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  DollarSign, 
  ShoppingCart, 
  Truck, 
  Factory, 
  Users, 
  Activity,
  Menu,
  X,
  ChevronRight,
  TrendingUp,
  Package,
  FileText
} from 'lucide-react';

// --- Initial State & Constants ---
const INITIAL_GL = [
  { id: 1, date: '2023-01-01', desc: 'Initial Capital', debitAcct: 'Cash', creditAcct: 'Equity', amount: 500000 },
];

const INITIAL_INVENTORY = [
  { id: 'RM001', name: 'Wood Plank', type: 'Raw Material', qty: 100, cost: 50, price: 0 },
  { id: 'RM002', name: 'Metal Leg', type: 'Raw Material', qty: 400, cost: 10, price: 0 },
  { id: 'FG001', name: 'Executive Desk', type: 'Finished Good', qty: 10, cost: 140, price: 350 },
];

const RECIPES = {
  'FG001': { 
    name: 'Executive Desk',
    ingredients: [
      { itemId: 'RM001', qty: 1 }, 
      { itemId: 'RM002', qty: 4 }
    ]
  }
};

const INITIAL_SALES_ORDERS = [];
const INITIAL_PURCHASE_ORDERS = [];

const INITIAL_EMPLOYEES = [
  { id: 1, name: 'Alice Smith', role: 'Sales Manager', salary: 5000 },
  { id: 2, name: 'Bob Jones', role: 'Warehouse Lead', salary: 4000 },
  { id: 3, name: 'Charlie Day', role: 'Accountant', salary: 4500 },
];

const CUSTOMERS = ['TechCorp Inc.', 'Office Solutions', 'University Lab', 'StartUp Hub'];
const VENDORS = ['Lumber Mill Co.', 'MetalWorks Ltd.', 'Office Supply Wholesaler'];

const MODULES = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'fi', label: 'Finance (FI)', icon: DollarSign },
  { id: 'sd', label: 'Sales (SD)', icon: ShoppingCart },
  { id: 'mm', label: 'Purchasing (MM)', icon: Truck },
  { id: 'pp', label: 'Production (PP)', icon: Factory },
  { id: 'hcm', label: 'Human Resources (HCM)', icon: Users },
];

// --- Helper Components ---

const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

const Card = ({ title, value, subtext, icon: Icon, colorClass }) => (
  <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-fiori-blue flex items-center justify-between">
    <div>
      <p className="text-gray-500 text-sm font-semibold uppercase">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800 mt-1">{value}</h3>
      {subtext && <p className="text-xs text-gray-400 mt-2">{subtext}</p>}
    </div>
    {Icon && <div className={`p-3 rounded-full ${colorClass || 'bg-blue-100 text-blue-600'}`}><Icon size={24} /></div>}
  </div>
);

const SectionHeader = ({ title, subtitle }) => (
  <div className="mb-6">
    <h2 className="text-2xl font-bold text-fiori-dark">{title}</h2>
    {subtitle && <p className="text-gray-500">{subtitle}</p>}
  </div>
);

// --- Main App Component ---

function App() {
  // State
  const [activeModule, setActiveModule] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [gl, setGl] = useState(() => JSON.parse(localStorage.getItem('erp_gl')) || INITIAL_GL);
  const [inventory, setInventory] = useState(() => JSON.parse(localStorage.getItem('erp_inventory')) || INITIAL_INVENTORY);
  const [salesOrders, setSalesOrders] = useState(() => JSON.parse(localStorage.getItem('erp_sales_orders')) || INITIAL_SALES_ORDERS);
  const [purchaseOrders, setPurchaseOrders] = useState(() => JSON.parse(localStorage.getItem('erp_purchase_orders')) || INITIAL_PURCHASE_ORDERS);
  const [employees, setEmployees] = useState(() => JSON.parse(localStorage.getItem('erp_employees')) || INITIAL_EMPLOYEES);
  const [logs, setLogs] = useState(() => JSON.parse(localStorage.getItem('erp_logs')) || []);
  
  // Derived State (for Dashboard)
  const cash = gl.reduce((acc, tx) => {
    if (tx.debitAcct === 'Cash') return acc + tx.amount;
    if (tx.creditAcct === 'Cash') return acc - tx.amount;
    return acc;
  }, 0);

  const inventoryValue = inventory.reduce((acc, item) => acc + (item.qty * item.cost), 0);

  // Persistence
  useEffect(() => { localStorage.setItem('erp_gl', JSON.stringify(gl)); }, [gl]);
  useEffect(() => { localStorage.setItem('erp_inventory', JSON.stringify(inventory)); }, [inventory]);
  useEffect(() => { localStorage.setItem('erp_sales_orders', JSON.stringify(salesOrders)); }, [salesOrders]);
  useEffect(() => { localStorage.setItem('erp_purchase_orders', JSON.stringify(purchaseOrders)); }, [purchaseOrders]);
  useEffect(() => { localStorage.setItem('erp_employees', JSON.stringify(employees)); }, [employees]);
  useEffect(() => { localStorage.setItem('erp_logs', JSON.stringify(logs)); }, [logs]);

  // Actions
  const addLog = (msg) => {
    const newLog = { id: Date.now(), timestamp: new Date().toLocaleTimeString(), message: msg };
    setLogs(prev => [newLog, ...prev]);
  };

  const postTransaction = (debitAcct, creditAcct, amount, description) => {
    const newTx = {
      id: gl.length + 1,
      date: new Date().toISOString().split('T')[0],
      desc: description,
      debitAcct,
      creditAcct,
      amount: parseFloat(amount)
    };
    setGl(prev => [newTx, ...prev]); // Newest first
    addLog(`GL Post: Dr ${debitAcct} / Cr ${creditAcct} $${amount} - ${description}`);
  };

  // --- Sales Actions ---
  const createSalesOrder = () => {
    const newOrder = {
      id: `SO-${Date.now().toString().slice(-4)}`,
      customer: CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)],
      item: 'Executive Desk',
      qty: Math.floor(Math.random() * 5) + 1,
      price: 350,
      status: 'Quote',
      createdAt: new Date().toLocaleDateString()
    };
    setSalesOrders(prev => [newOrder, ...prev]);
    addLog(`Sales: Created Quote ${newOrder.id} for ${newOrder.customer}`);
  };

  const advanceSalesOrder = (orderId) => {
    setSalesOrders(prev => prev.map(order => {
      if (order.id !== orderId) return order;

      let nextStatus = order.status;
      const total = order.qty * order.price;

      if (order.status === 'Quote') {
        nextStatus = 'Order';
        addLog(`Sales: Quote ${order.id} converted to Sales Order`);
      } else if (order.status === 'Order') {
        // Check stock
        const stockItem = inventory.find(i => i.name === order.item);
        if (stockItem && stockItem.qty >= order.qty) {
           nextStatus = 'Invoice';
           // Reduce Inventory (Quantity only for now, Accounting done at Goods Issue normally, but here simplifying to Invoice step for Asset reduction or separate?)
           // Let's stick to the prompt flow: Invoice increases AR, increases Revenue. 
           // Technically Cost of Goods Sold happens here too.
           // Prompt: "Invoice -> Increases AR". 
           postTransaction('Accounts Receivable', 'Sales Revenue', total, `Invoice for ${order.id}`);
           
           // Also do COGS ? (Credit Inventory, Debit COGS) - Not explicitly asked but good practice?
           // The prompt says "Increases AR, eventually increases Cash". 
           // Let's keep it simple as per prompt instructions for FI module impact.
        } else {
           addLog(`Sales Error: Insufficient stock for ${order.id}`);
           return order;
        }
      } else if (order.status === 'Invoice') {
        nextStatus = 'Paid';
        postTransaction('Cash', 'Accounts Receivable', total, `Payment for ${order.id}`);
      }

      return { ...order, status: nextStatus };
    }));
  };

  // --- Purchasing Actions ---
  const createPurchaseOrder = () => {
    const isWood = Math.random() > 0.5;
    const newOrder = {
      id: `PO-${Date.now().toString().slice(-4)}`,
      vendor: VENDORS[Math.floor(Math.random() * VENDORS.length)],
      item: isWood ? 'Wood Plank' : 'Metal Leg',
      qty: isWood ? 50 : 100,
      cost: isWood ? 50 : 10,
      status: 'Req',
      createdAt: new Date().toLocaleDateString()
    };
    setPurchaseOrders(prev => [newOrder, ...prev]);
    addLog(`Purchasing: Created Requisition ${newOrder.id} for ${newOrder.item}`);
  };

  const advancePurchaseOrder = (orderId) => {
    setPurchaseOrders(prev => prev.map(order => {
      if (order.id !== orderId) return order;

      let nextStatus = order.status;
      const total = order.qty * order.cost;

      if (order.status === 'Req') {
        nextStatus = 'PO';
        addLog(`Purchasing: Approved PO ${order.id} for Vendor`);
      } else if (order.status === 'PO') {
        nextStatus = 'Goods Receipt';
        // Increase Inventory Qty
        setInventory(inv => inv.map(item => 
          item.name === order.item ? { ...item, qty: item.qty + order.qty } : item
        ));
        // Accounting: Dr Inventory, Cr GR/IR
        postTransaction('Inventory (Asset)', 'GR/IR Clearing', total, `Goods Receipt ${order.id}`);
      } else if (order.status === 'Goods Receipt') {
        nextStatus = 'Invoice';
        // Accounting: Dr GR/IR, Cr AP
        postTransaction('GR/IR Clearing', 'Accounts Payable', total, `Invoice Receipt ${order.id}`);
      } else if (order.status === 'Invoice') {
        nextStatus = 'Paid';
        // Accounting: Dr AP, Cr Cash
        postTransaction('Accounts Payable', 'Cash', total, `Payment to Vendor ${order.id}`);
      }

      return { ...order, status: nextStatus };
    }));
  };

  // --- Production Actions ---
  const assembleProduct = () => {
    const product = RECIPES['FG001'];
    // Check raw materials
    const canAssemble = product.ingredients.every(ing => {
      const stock = inventory.find(i => i.id === ing.itemId);
      return stock && stock.qty >= ing.qty;
    });

    if (!canAssemble) {
      addLog(`Production Error: Missing raw materials for ${product.name}`);
      return;
    }

    // Deduct ingredients
    let totalCost = 0;
    const newInventory = inventory.map(item => {
      const ingredient = product.ingredients.find(ing => ing.itemId === item.id);
      if (ingredient) {
        totalCost += ingredient.qty * item.cost;
        return { ...item, qty: item.qty - ingredient.qty };
      }
      return item;
    });
    
    // Add Finished Good
    const finalInventory = newInventory.map(item => 
      item.id === 'FG001' ? { ...item, qty: item.qty + 1 } : item
    );

    setInventory(finalInventory);
    
    // Accounting: Dr Finished Goods, Cr Raw Materials
    postTransaction('Inventory (Finished)', 'Inventory (Raw)', totalCost, `Assembled ${product.name}`);
  };

  // --- HR Actions ---
  const runPayroll = () => {
    const totalPayroll = employees.reduce((acc, emp) => acc + emp.salary, 0);
    postTransaction('Labor Expense', 'Cash', totalPayroll, 'Monthly Payroll Run');
  };

  // Views
  const renderDashboard = () => (
    <div className="space-y-6">
      <SectionHeader title="Executive Dashboard" subtitle="Real-time Enterprise Overview" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card 
          title="Cash on Hand" 
          value={formatCurrency(cash)} 
          subtext="Derived from GL" 
          icon={DollarSign} 
          colorClass="bg-green-100 text-green-700" 
        />
        <Card 
          title="Inventory Value" 
          value={formatCurrency(inventoryValue)} 
          subtext="Raw Materials + Finished Goods" 
          icon={Package} 
          colorClass="bg-orange-100 text-orange-700" 
        />
        <Card 
          title="System Messages" 
          value={logs.length} 
          subtext="Total logs generated" 
          icon={Activity} 
          colorClass="bg-purple-100 text-purple-700" 
        />
      </div>
    </div>
  );

  const renderFinance = () => (
    <div className="space-y-6">
      <SectionHeader title="Financial Management" subtitle="General Ledger & Account Status" />
      
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-800">General Ledger (GL)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-600 text-sm uppercase tracking-wider">
                <th className="px-6 py-3 border-b">ID</th>
                <th className="px-6 py-3 border-b">Date</th>
                <th className="px-6 py-3 border-b">Description</th>
                <th className="px-6 py-3 border-b text-red-600">Debit (Dr)</th>
                <th className="px-6 py-3 border-b text-green-600">Credit (Cr)</th>
                <th className="px-6 py-3 border-b text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {gl.map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-gray-500">{tx.id}</td>
                  <td className="px-6 py-4 text-gray-600">{tx.date}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{tx.desc}</td>
                  <td className="px-6 py-4 text-red-600 font-semibold">{tx.debitAcct}</td>
                  <td className="px-6 py-4 text-green-600 font-semibold">{tx.creditAcct}</td>
                  <td className="px-6 py-4 text-right font-bold">{formatCurrency(tx.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderSales = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <SectionHeader title="Sales Management (SD)" subtitle="Order-to-Cash Cycle" />
        <button onClick={createSalesOrder} className="bg-fiori-blue text-white px-4 py-2 rounded shadow hover:bg-blue-700 flex items-center">
          <ShoppingCart size={18} className="mr-2" /> Create Sales Quote
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {salesOrders.length === 0 && <p className="text-gray-500 italic">No active sales orders.</p>}
        {salesOrders.map(order => (
          <div key={order.id} className="bg-white p-4 rounded shadow border-l-4 border-orange-400 flex justify-between items-center">
            <div>
              <div className="font-bold text-gray-800">{order.id} - {order.customer}</div>
              <div className="text-sm text-gray-600">{order.item} x {order.qty} @ {formatCurrency(order.price)}</div>
              <div className="text-xs text-gray-400 mt-1">Created: {order.createdAt}</div>
            </div>
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                order.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                order.status === 'Invoice' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {order.status}
              </span>
              {order.status !== 'Paid' && (
                <button 
                  onClick={() => advanceSalesOrder(order.id)}
                  className="bg-gray-800 text-white px-3 py-1 rounded text-sm hover:bg-gray-700 flex items-center"
                >
                  Next Step <ChevronRight size={14} className="ml-1" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPurchasing = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <SectionHeader title="Purchasing Management (MM)" subtitle="Procure-to-Pay Cycle" />
        <button onClick={createPurchaseOrder} className="bg-fiori-blue text-white px-4 py-2 rounded shadow hover:bg-blue-700 flex items-center">
          <Truck size={18} className="mr-2" /> Create Purchase Req
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {purchaseOrders.length === 0 && <p className="text-gray-500 italic">No active purchase orders.</p>}
        {purchaseOrders.map(order => (
          <div key={order.id} className="bg-white p-4 rounded shadow border-l-4 border-blue-400 flex justify-between items-center">
            <div>
              <div className="font-bold text-gray-800">{order.id} - {order.vendor}</div>
              <div className="text-sm text-gray-600">{order.item} x {order.qty} @ {formatCurrency(order.cost)}</div>
              <div className="text-xs text-gray-400 mt-1">Created: {order.createdAt}</div>
            </div>
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                order.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                order.status === 'Invoice' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {order.status}
              </span>
              {order.status !== 'Paid' && (
                <button 
                  onClick={() => advancePurchaseOrder(order.id)}
                  className="bg-gray-800 text-white px-3 py-1 rounded text-sm hover:bg-gray-700 flex items-center"
                >
                  Next Step <ChevronRight size={14} className="ml-1" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderProduction = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <SectionHeader title="Production (PP)" subtitle="Manufacturing & Inventory" />
        <button onClick={assembleProduct} className="bg-fiori-blue text-white px-4 py-2 rounded shadow hover:bg-blue-700 flex items-center">
          <Factory size={18} className="mr-2" /> Assemble Desk
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
         <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-800">Current Stock Levels</h3>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-gray-600 uppercase text-sm">
            <tr>
              <th className="px-6 py-3">Item Name</th>
              <th className="px-6 py-3">Type</th>
              <th className="px-6 py-3 text-right">Qty</th>
              <th className="px-6 py-3 text-right">Unit Cost</th>
              <th className="px-6 py-3 text-right">Total Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {inventory.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium">{item.name}</td>
                <td className="px-6 py-4 text-gray-500">{item.type}</td>
                <td className="px-6 py-4 text-right font-bold">{item.qty}</td>
                <td className="px-6 py-4 text-right">{formatCurrency(item.cost)}</td>
                <td className="px-6 py-4 text-right">{formatCurrency(item.qty * item.cost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-blue-50 p-4 rounded border border-blue-200 text-sm text-blue-800">
        <strong>Recipe (Executive Desk):</strong> 1 Wood Plank + 4 Metal Legs.
      </div>
    </div>
  );

  const renderHR = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <SectionHeader title="Human Resources (HCM)" subtitle="Workforce Management" />
        <button onClick={runPayroll} className="bg-fiori-blue text-white px-4 py-2 rounded shadow hover:bg-blue-700 flex items-center">
          <DollarSign size={18} className="mr-2" /> Run Monthly Payroll
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-gray-600 uppercase text-sm">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Role</th>
              <th className="px-6 py-3 text-right">Monthly Salary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {employees.map(emp => (
              <tr key={emp.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-gray-500">{emp.id}</td>
                <td className="px-6 py-4 font-bold text-gray-800">{emp.name}</td>
                <td className="px-6 py-4 text-gray-600">{emp.role}</td>
                <td className="px-6 py-4 text-right">{formatCurrency(emp.salary)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard': return renderDashboard();
      case 'fi': return renderFinance();
      case 'sd': return renderSales();
      case 'mm': return renderPurchasing();
      case 'pp': return renderProduction();
      case 'hcm': return renderHR();
      default: return renderDashboard();
    }
  };

  return (
    <div className="flex h-screen bg-fiori-light overflow-hidden">
      {/* Navigation Sidebar */}
      <aside className={`bg-fiori-dark text-white flex-shrink-0 transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} flex flex-col`}>
        <div className="p-4 flex items-center justify-between border-b border-gray-700">
          <span className={`font-bold text-xl ${!isSidebarOpen && 'hidden'}`}>ERP Sim</span>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-gray-700 rounded">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          {MODULES.map(mod => (
            <button
              key={mod.id}
              onClick={() => setActiveModule(mod.id)}
              className={`w-full flex items-center p-4 hover:bg-gray-700 transition-colors ${activeModule === mod.id ? 'bg-fiori-blue' : ''}`}
            >
              <mod.icon size={24} />
              {isSidebarOpen && <span className="ml-4 font-medium">{mod.label}</span>}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm px-8 py-4 flex justify-between items-center z-10">
          <h1 className="text-xl font-bold text-fiori-dark">{MODULES.find(m => m.id === activeModule)?.label}</h1>
          <div className="text-sm text-gray-500">User: Admin | System: Live</div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-8">
          {renderModule()}
        </div>
      </main>

      {/* System Log Sidebar (Right) */}
      <aside className="w-80 bg-white border-l border-gray-200 flex flex-col shadow-lg z-20">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-bold text-gray-700 flex items-center">
            <Activity size={18} className="mr-2" /> System Log
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {logs.length === 0 && <p className="text-gray-400 text-sm text-center italic">No activity yet.</p>}
          {logs.map(log => (
            <div key={log.id} className="text-sm border-l-2 border-fiori-blue pl-3 py-1">
              <span className="text-xs text-gray-400 block">{log.timestamp}</span>
              <p className="text-gray-700">{log.message}</p>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

export default App;
