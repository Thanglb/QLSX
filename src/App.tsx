import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Package, 
  Users, 
  Settings, 
  Plus, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Menu,
  X,
  ChevronRight,
  Database,
  Truck,
  Play,
  Trash2,
  TrendingUp,
  TrendingDown,
  Search,
  Bell
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { User, Product, Material, BOMItem, ProductionOrder, Task } from './types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type View = 'dashboard' | 'orders' | 'tasks' | 'products' | 'materials' | 'users' | 'departments' | 'reports' | 'bom';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser] = useState<User>({ id: 1, username: 'admin', name: 'Quản trị viên', role: 'admin' });
  
  const [stats, setStats] = useState({ orders: 0, tasksToday: 0, overdueTasks: 0, lowStock: 0 });
  const [orders, setOrders] = useState<ProductionOrder[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [boms, setBoms] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, [currentView]);

  const fetchData = async () => {
    try {
      const [s, o, t, p, m, u, d, b] = await Promise.all([
        fetch('/api/stats').then(r => r.json()),
        fetch('/api/orders').then(r => r.json()),
        fetch('/api/tasks').then(r => r.json()),
        fetch('/api/products').then(r => r.json()),
        fetch('/api/materials').then(r => r.json()),
        fetch('/api/users').then(r => r.json()),
        fetch('/api/departments').then(r => r.json()),
        fetch('/api/bom/all').then(r => r.json()),
      ]);
      setStats(s);
      setOrders(o);
      setTasks(t);
      setProducts(p);
      setMaterials(m);
      setUsers(u);
      setDepartments(d);
      setBoms(b);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const SidebarItem = ({ icon: Icon, label, view }: { icon: any, label: string, view: View }) => (
    <button
      onClick={() => { setCurrentView(view); setSidebarOpen(false); }}
      className={cn(
        "flex items-center w-full px-4 py-3 text-sm font-medium transition-colors rounded-lg",
        currentView === view 
          ? "bg-emerald-50 text-emerald-700" 
          : "text-slate-600 hover:bg-slate-50 hover:text-emerald-600"
      )}
    >
      <Icon className="w-5 h-5 mr-3" />
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 z-50 transition-transform lg:translate-x-0 lg:static",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold mr-3">
              M
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">MES Lite</h1>
          </div>

          <nav className="flex-1 px-4 space-y-1">
            <SidebarItem icon={LayoutDashboard} label="Dashboard" view="dashboard" />
            <SidebarItem icon={Truck} label="Lệnh sản xuất" view="orders" />
            <SidebarItem icon={ClipboardList} label="Giao việc" view="tasks" />
            <div className="pt-4 pb-2 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Danh mục
            </div>
            <SidebarItem icon={Package} label="Sản phẩm" view="products" />
            <SidebarItem icon={Database} label="Nguyên liệu" view="materials" />
            <SidebarItem icon={ClipboardList} label="Định mức (BOM)" view="bom" />
            <SidebarItem icon={Users} label="Nhân sự" view="users" />
            <SidebarItem icon={Settings} label="Phòng ban" view="departments" />
            <SidebarItem icon={LayoutDashboard} label="Báo cáo" view="reports" />
          </nav>

          <div className="p-4 border-t border-slate-100">
            <div className="flex items-center p-2 bg-slate-50 rounded-xl">
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-semibold mr-3">
                {currentUser.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{currentUser.name}</p>
                <p className="text-xs text-slate-500 capitalize">{currentUser.role}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-bottom border-slate-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <button 
            className="p-2 text-slate-600 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex-1 px-4">
            <h2 className="text-lg font-semibold text-slate-900">
              {currentView === 'dashboard' && 'Tổng quan hệ thống'}
              {currentView === 'orders' && 'Quản lý Lệnh sản xuất'}
              {currentView === 'tasks' && 'Giao việc hàng ngày'}
              {currentView === 'products' && 'Danh mục Sản phẩm'}
              {currentView === 'materials' && 'Danh mục Nguyên liệu'}
              {currentView === 'users' && 'Quản lý Nhân sự'}
              {currentView === 'departments' && 'Danh mục Phòng ban'}
              {currentView === 'reports' && 'Báo cáo & Thống kê'}
              {currentView === 'bom' && 'Quản lý Định mức (BOM)'}
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            <button className="p-2 text-slate-400 hover:text-emerald-600 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 lg:p-8 overflow-auto">
          {currentView === 'dashboard' && <Dashboard stats={stats} orders={orders} tasks={tasks} />}
          {currentView === 'orders' && <OrdersModule orders={orders} products={products} users={users} onRefresh={fetchData} />}
          {currentView === 'tasks' && <TasksModule tasks={tasks} orders={orders} users={users} onRefresh={fetchData} />}
          {currentView === 'products' && <MasterDataModule type="products" data={products} onRefresh={fetchData} />}
          {currentView === 'materials' && <MasterDataModule type="materials" data={materials} onRefresh={fetchData} />}
          {currentView === 'users' && <MasterDataModule type="users" data={users} departments={departments} onRefresh={fetchData} />}
          {currentView === 'departments' && <MasterDataModule type="departments" data={departments} onRefresh={fetchData} />}
          {currentView === 'reports' && <ReportsModule orders={orders} tasks={tasks} />}
          {currentView === 'bom' && <BOMModule boms={boms} products={products} materials={materials} onRefresh={fetchData} />}
        </div>
      </main>
    </div>
  );
}

function Dashboard({ stats, orders, tasks }: { stats: any, orders: ProductionOrder[], tasks: Task[] }) {
  const chartData = [
    { name: 'T2', orders: 4, tasks: 12 },
    { name: 'T3', orders: 3, tasks: 8 },
    { name: 'T4', orders: 6, tasks: 15 },
    { name: 'T5', orders: 5, tasks: 10 },
    { name: 'T6', orders: 8, tasks: 20 },
    { name: 'T7', orders: 2, tasks: 5 },
  ];

  const pieData = [
    { name: 'Hoàn thành', value: tasks.filter(t => t.status === 'done').length },
    { name: 'Đang làm', value: tasks.filter(t => t.status === 'doing').length },
    { name: 'Chờ xử lý', value: tasks.filter(t => t.status === 'todo').length },
  ];

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={Truck} 
          label="Lệnh sản xuất" 
          value={stats.orders} 
          color="emerald" 
          trend="+12% so với tháng trước"
        />
        <StatCard 
          icon={ClipboardList} 
          label="Việc hôm nay" 
          value={stats.tasksToday} 
          color="amber" 
          trend={`${stats.overdueTasks} việc quá hạn`}
        />
        <StatCard 
          icon={AlertTriangle} 
          label="Nguyên liệu sắp hết" 
          value={stats.lowStock} 
          color="rose" 
          trend="Cần nhập hàng gấp"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 mb-6 flex items-center">
            <Clock className="w-4 h-4 mr-2 text-emerald-600" />
            Hiệu suất sản xuất tuần này
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="orders" fill="#10b981" radius={[4, 4, 0, 0]} name="Lệnh SX" />
                <Bar dataKey="tasks" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Công việc" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 mb-6 flex items-center">
            <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600" />
            Trạng thái công việc
          </h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 ml-4">
              {pieData.map((d, i) => (
                <div key={d.name} className="flex items-center text-xs text-slate-600">
                  <div className="w-3 h-3 rounded-full mr-2" style={{backgroundColor: COLORS[i]}} />
                  {d.name}: {d.value}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, trend }: any) {
  const colors: any = {
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-3 rounded-xl border", colors[color])}>
          <Icon className="w-6 h-6" />
        </div>
        <span className="text-xs font-medium text-slate-400">{trend}</span>
      </div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <h4 className="text-3xl font-bold text-slate-900 mt-1">{value}</h4>
    </div>
  );
}

function OrdersModule({ orders, products, users, onRefresh }: { orders: ProductionOrder[], products: Product[], users: User[], onRefresh: () => void }) {
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [bom, setBom] = useState<BOMItem[]>([]);

  useEffect(() => {
    if (selectedProduct) {
      fetch(`/api/bom/${selectedProduct}`).then(r => r.json()).then(setBom);
    } else {
      setBom([]);
    }
  }, [selectedProduct]);

  const updateOrderStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    onRefresh();
  };

  const handlePrint = (order: ProductionOrder) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Lệnh sản xuất ${order.code}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; line-height: 1.6; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #333; padding-bottom: 20px; }
            .info { margin-bottom: 30px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .info p { margin: 5px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #333; padding: 10px; text-align: left; }
            th { bg-color: #f4f4f4; }
            .footer { margin-top: 60px; display: flex; justify-content: space-between; }
            .signature { text-align: center; width: 200px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>LỆNH SẢN XUẤT</h1>
            <p>Mã lệnh: <strong>${order.code}</strong></p>
          </div>
          <div class="info">
            <div>
              <p><strong>Sản phẩm:</strong> ${order.product_name}</p>
              <p><strong>Số lượng:</strong> ${order.quantity} ${order.unit || ''}</p>
              <p><strong>Ngày bắt đầu:</strong> ${order.start_date ? format(new Date(order.start_date), 'dd/MM/yyyy') : '...'}</p>
            </div>
            <div>
              <p><strong>Ngày tạo:</strong> ${format(new Date(order.created_at), 'dd/MM/yyyy')}</p>
              <p><strong>Người phụ trách:</strong> ${order.manager_name}</p>
              <p><strong>Ưu tiên:</strong> ${order.priority}</p>
            </div>
          </div>
          <div style="margin-bottom: 20px;">
            <p><strong>Ghi chú:</strong> ${order.notes || 'Không có'}</p>
          </div>
          <div class="footer">
            <div class="signature">
              <p><strong>Người lập lệnh</strong></p>
              <br><br><br>
              <p>(Ký và ghi rõ họ tên)</p>
            </div>
            <div class="signature">
              <p><strong>Quản đốc xưởng</strong></p>
              <br><br><br>
              <p>(Ký và ghi rõ họ tên)</p>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: selectedProduct,
        quantity,
        notes,
        manager_id: 1 // Default admin
      })
    });
    setShowModal(false);
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-900">Danh sách lệnh</h3>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center text-sm font-medium hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" /> Tạo lệnh mới
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Mã lệnh</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sản phẩm</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Số lượng</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Trạng thái</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Ngày tạo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map(order => (
              <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-emerald-600">{order.code}</td>
                <td className="px-6 py-4 text-sm text-slate-900">{order.product_name}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{order.quantity}</td>
                <td className="px-6 py-4">
                  <select 
                    value={order.status}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                    className={cn(
                      "px-2 py-1 text-xs font-medium rounded-full border-none outline-none cursor-pointer",
                      order.status === 'new' ? "bg-blue-50 text-blue-600" :
                      order.status === 'producing' ? "bg-amber-50 text-amber-600" :
                      order.status === 'completed' ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-600"
                    )}
                  >
                    <option value="new">Mới</option>
                    <option value="producing">Đang SX</option>
                    <option value="completed">Xong</option>
                    <option value="cancelled">Hủy</option>
                  </select>
                </td>
                <td className="px-6 py-4 text-sm text-slate-400">
                  <div className="flex items-center space-x-2">
                    <span>{format(new Date(order.created_at), 'dd/MM/yyyy')}</span>
                    <button onClick={() => handlePrint(order)} className="p-1 text-slate-400 hover:text-emerald-600">
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h4 className="text-xl font-bold text-slate-900">Tạo lệnh sản xuất mới</h4>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Sản phẩm</label>
                  <select 
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    required
                  >
                    <option value="">Chọn sản phẩm...</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Số lượng</label>
                  <input 
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    required
                  />
                </div>
              </div>

              {bom.length > 0 && (
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                  <h5 className="text-sm font-bold text-emerald-800 mb-3">Dự toán nguyên liệu (BOM)</h5>
                  <div className="space-y-2">
                    {bom.map(item => {
                      const needed = item.quantity_per_unit * quantity;
                      const isShort = (item.stock_quantity || 0) < needed;
                      return (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span className="text-emerald-700">{item.material_name}</span>
                          <span className={cn("font-medium", isShort ? "text-rose-600" : "text-emerald-800")}>
                            {needed.toFixed(2)} {item.material_unit} 
                            {isShort && <span className="ml-2 text-xs">(Thiếu: {(needed - (item.stock_quantity || 0)).toFixed(2)})</span>}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Lưu ý sản xuất</label>
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none h-24"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-lg shadow-emerald-200"
                >
                  Xác nhận tạo lệnh
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TasksModule({ tasks, orders, users, onRefresh }: { tasks: Task[], orders: ProductionOrder[], users: User[], onRefresh: () => void }) {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ order_id: '', assigned_to: '', description: '', deadline: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    setShowModal(false);
    onRefresh();
  };

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, result: status === 'done' ? 'Hoàn thành tốt' : '' })
    });
    onRefresh();
  };

  const copyTask = (task: Task) => {
    setFormData({
      order_id: task.order_id?.toString() || '',
      assigned_to: task.assigned_to.toString(),
      description: `Copy: ${task.description}`,
      deadline: format(new Date(), "yyyy-MM-dd'T'HH:mm")
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-900">Giao việc nhân sự</h3>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center text-sm font-medium hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" /> Giao việc mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {tasks.map(task => (
          <div key={task.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded uppercase tracking-wider">
                {task.order_code || 'Việc lẻ'}
              </span>
              <div className="flex space-x-1">
                {task.status === 'todo' && (
                  <button onClick={() => updateStatus(task.id, 'doing')} className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
                {task.status === 'doing' && (
                  <button onClick={() => updateStatus(task.id, 'done')} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded">
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                )}
                <button onClick={() => copyTask(task)} className="p-1 text-slate-400 hover:bg-slate-50 rounded">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-slate-900 font-medium mb-3">{task.description}</p>
            <div className="flex items-center text-sm text-slate-500 mb-4">
              <Users className="w-4 h-4 mr-2" />
              {task.assigned_name}
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
              <div className="flex items-center text-xs font-medium text-slate-400">
                <Clock className="w-4 h-4 mr-1" />
                {format(new Date(task.deadline), 'dd/MM HH:mm')}
              </div>
              <span className={cn(
                "text-xs font-bold px-2 py-1 rounded-full",
                task.status === 'done' ? "bg-emerald-100 text-emerald-700" :
                task.status === 'doing' ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"
              )}>
                {task.status === 'done' ? 'Xong' : task.status === 'doing' ? 'Đang làm' : 'Chờ'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h4 className="text-xl font-bold text-slate-900">Giao việc mới</h4>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Lệnh sản xuất (tùy chọn)</label>
                <select 
                  value={formData.order_id}
                  onChange={(e) => setFormData({...formData, order_id: e.target.value})}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                >
                  <option value="">Chọn lệnh...</option>
                  {orders.map(o => <option key={o.id} value={o.id}>{o.code} - {o.product_name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Người thực hiện</label>
                <select 
                  value={formData.assigned_to}
                  onChange={(e) => setFormData({...formData, assigned_to: e.target.value})}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  required
                >
                  <option value="">Chọn nhân sự...</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Mô tả công việc</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none h-24"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Hạn hoàn thành</label>
                <input 
                  type="datetime-local"
                  value={formData.deadline}
                  onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  required
                />
              </div>
              <button type="submit" className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors mt-4">
                Giao việc
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function MasterDataModule({ type, data, departments, onRefresh }: { type: string, data: any[], departments?: any[], onRefresh: () => void }) {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<any>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = `/api/${type}`;
    await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    setShowModal(false);
    setFormData({});
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Bạn có chắc muốn xóa mục này?')) {
      await fetch(`/api/${type}/${id}`, { method: 'DELETE' });
      onRefresh();
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-900 capitalize">
          {type === 'products' ? 'Danh sách sản phẩm' : 
           type === 'materials' ? 'Danh sách nguyên liệu' : 
           type === 'users' ? 'Danh sách nhân sự' : 'Danh sách phòng ban'}
        </h3>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
        >
          Thêm mới
        </button>
      </div>
      <table className="w-full text-left">
        <thead>
          <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <th className="px-6 py-4">Mã/ID</th>
            <th className="px-6 py-4">Tên</th>
            <th className="px-6 py-4">
              {type === 'users' ? 'Vai trò' : type === 'departments' ? '' : 'Đơn vị'}
            </th>
            {type === 'materials' && <th className="px-6 py-4">Tồn kho</th>}
            {type === 'users' && <th className="px-6 py-4">Phòng ban</th>}
            <th className="px-6 py-4">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map((item: any) => (
            <tr key={item.id} className="hover:bg-slate-50">
              <td className="px-6 py-4 text-sm font-medium text-slate-900">{item.code || item.username}</td>
              <td className="px-6 py-4 text-sm text-slate-600">{item.name}</td>
              <td className="px-6 py-4 text-sm text-slate-500 capitalize">{item.unit || item.role}</td>
              {type === 'materials' && (
                <td className="px-6 py-4">
                  <span className={cn(
                    "text-sm font-bold",
                    item.stock_quantity < item.min_stock ? "text-rose-600" : "text-emerald-600"
                  )}>
                    {item.stock_quantity}
                  </span>
                </td>
              )}
              {type === 'users' && <td className="px-6 py-4 text-sm text-slate-500">{item.department_name}</td>}
              <td className="px-6 py-4">
                <button onClick={() => handleDelete(item.id)} className="text-rose-600 hover:text-rose-800">
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h4 className="text-xl font-bold text-slate-900">Thêm {type} mới</h4>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {type === 'products' && (
                <>
                  <input placeholder="Mã sản phẩm" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, code: e.target.value})} required />
                  <input placeholder="Tên sản phẩm" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, name: e.target.value})} required />
                  <input placeholder="Đơn vị tính" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, unit: e.target.value})} required />
                  <input placeholder="Danh mục" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, category: e.target.value})} />
                </>
              )}
              {type === 'materials' && (
                <>
                  <input placeholder="Mã nguyên liệu" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, code: e.target.value})} required />
                  <input placeholder="Tên nguyên liệu" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, name: e.target.value})} required />
                  <input placeholder="Đơn vị tính" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, unit: e.target.value})} required />
                  <input type="number" placeholder="Tồn tối thiểu" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, min_stock: Number(e.target.value)})} />
                  <input type="number" placeholder="Tồn hiện tại" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, stock_quantity: Number(e.target.value)})} />
                </>
              )}
              {type === 'users' && (
                <>
                  <input placeholder="Tên đăng nhập" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, username: e.target.value})} required />
                  <input type="password" placeholder="Mật khẩu" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, password: e.target.value})} required />
                  <input placeholder="Họ tên" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, name: e.target.value})} required />
                  <select className="w-full p-2 border rounded" onChange={e => setFormData({...formData, role: e.target.value})} required>
                    <option value="">Chọn vai trò...</option>
                    <option value="admin">Admin</option>
                    <option value="manager">Quản lý</option>
                    <option value="warehouse">Thủ kho</option>
                    <option value="worker">Công nhân</option>
                  </select>
                  <select className="w-full p-2 border rounded" onChange={e => setFormData({...formData, department_id: Number(e.target.value)})}>
                    <option value="">Chọn phòng ban...</option>
                    {departments?.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </>
              )}
              {type === 'departments' && (
                <input placeholder="Tên phòng ban" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, name: e.target.value})} required />
              )}
              <button type="submit" className="w-full py-2 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700">Lưu</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ReportsModule({ orders, tasks }: { orders: ProductionOrder[], tasks: Task[] }) {
  const stats = {
    totalOrders: orders.length,
    completedOrders: orders.filter(o => o.status === 'completed').length,
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.status === 'done').length,
    overdueTasks: tasks.filter(t => t.status !== 'done' && new Date(t.deadline) < new Date()).length
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <p className="text-xs text-slate-500 uppercase font-bold">Tỉ lệ hoàn thành lệnh</p>
          <p className="text-2xl font-bold text-emerald-600">
            {stats.totalOrders > 0 ? Math.round((stats.completedOrders / stats.totalOrders) * 100) : 0}%
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <p className="text-xs text-slate-500 uppercase font-bold">Tỉ lệ hoàn thành việc</p>
          <p className="text-2xl font-bold text-blue-600">
            {stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}%
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <p className="text-xs text-slate-500 uppercase font-bold">Việc quá hạn</p>
          <p className="text-2xl font-bold text-rose-600">{stats.overdueTasks}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border shadow-sm">
        <h3 className="font-bold mb-4">Danh sách việc tồn đọng</h3>
        <table className="w-full text-left">
          <thead>
            <tr className="text-xs text-slate-400 uppercase">
              <th className="pb-3">Công việc</th>
              <th className="pb-3">Người làm</th>
              <th className="pb-3">Hạn chót</th>
              <th className="pb-3">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tasks.filter(t => t.status !== 'done').map(t => (
              <tr key={t.id}>
                <td className="py-3 text-sm">{t.description}</td>
                <td className="py-3 text-sm">{t.assigned_name}</td>
                <td className="py-3 text-sm text-rose-500 font-medium">
                  {format(new Date(t.deadline), 'dd/MM HH:mm')}
                </td>
                <td className="py-3 text-sm capitalize">{t.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BOMModule({ boms, products, materials, onRefresh }: { boms: any[], products: Product[], materials: Material[], onRefresh: () => void }) {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<any>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/bom', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    setShowModal(false);
    setFormData({});
    onRefresh();
  };

  const deleteBOM = async (id: number) => {
    if (confirm('Bạn có chắc muốn xóa định mức này?')) {
      await fetch(`/api/bom/${id}`, { method: 'DELETE' });
      onRefresh();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-900">Quản lý Định mức (BOM)</h3>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center text-sm font-medium hover:bg-emerald-700"
        >
          <Plus className="w-4 h-4 mr-2" /> Thêm định mức
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="px-6 py-4">Sản phẩm</th>
              <th className="px-6 py-4">Nguyên liệu</th>
              <th className="px-6 py-4">Định mức</th>
              <th className="px-6 py-4">Hao hụt (%)</th>
              <th className="px-6 py-4">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {boms.map(bom => (
              <tr key={bom.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm font-medium text-slate-900">{bom.product_name}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{bom.material_name}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{bom.quantity_per_unit} {bom.material_unit}</td>
                <td className="px-6 py-4 text-sm text-slate-400">{bom.loss_percent}%</td>
                <td className="px-6 py-4">
                  <button onClick={() => deleteBOM(bom.id)} className="text-rose-600 hover:underline text-sm">Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h4 className="text-xl font-bold text-slate-900">Thêm định mức mới</h4>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Sản phẩm</label>
                <select className="w-full p-2 border rounded" onChange={e => setFormData({...formData, product_id: Number(e.target.value)})} required>
                  <option value="">Chọn sản phẩm...</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Nguyên liệu</label>
                <select className="w-full p-2 border rounded" onChange={e => setFormData({...formData, material_id: Number(e.target.value)})} required>
                  <option value="">Chọn nguyên liệu...</option>
                  {materials.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Định mức (trên 1 đơn vị SP)</label>
                <input type="number" step="0.001" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, quantity_per_unit: Number(e.target.value)})} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Hao hụt (%)</label>
                <input type="number" step="0.1" className="w-full p-2 border rounded" onChange={e => setFormData({...formData, loss_percent: Number(e.target.value)})} defaultValue={0} />
              </div>
              <button type="submit" className="w-full py-2 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700">Lưu</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
