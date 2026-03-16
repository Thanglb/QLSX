import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";

const db = new Database("production.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    name TEXT,
    role TEXT CHECK(role IN ('admin', 'manager', 'warehouse', 'worker')),
    department_id INTEGER,
    phone TEXT,
    status TEXT DEFAULT 'active',
    FOREIGN KEY(department_id) REFERENCES departments(id)
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    name TEXT,
    unit TEXT,
    category TEXT,
    notes TEXT
  );

  CREATE TABLE IF NOT EXISTS materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    name TEXT,
    unit TEXT,
    min_stock REAL DEFAULT 0,
    stock_quantity REAL DEFAULT 0,
    notes TEXT
  );

  CREATE TABLE IF NOT EXISTS bom (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    material_id INTEGER,
    quantity_per_unit REAL,
    loss_percent REAL DEFAULT 0,
    FOREIGN KEY(product_id) REFERENCES products(id),
    FOREIGN KEY(material_id) REFERENCES materials(id)
  );

  CREATE TABLE IF NOT EXISTS production_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    product_id INTEGER,
    quantity REAL,
    status TEXT DEFAULT 'new',
    priority TEXT DEFAULT 'medium',
    notes TEXT,
    manager_id INTEGER,
    start_date DATETIME,
    actual_output REAL DEFAULT 0,
    error_output REAL DEFAULT 0,
    error_reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(product_id) REFERENCES products(id),
    FOREIGN KEY(manager_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    order_id INTEGER,
    assigned_to INTEGER,
    title TEXT,
    description TEXT,
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'todo',
    deadline DATETIME,
    result TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(order_id) REFERENCES production_orders(id),
    FOREIGN KEY(assigned_to) REFERENCES users(id)
  );
`);

// Seed initial data
const deptExists = db.prepare("SELECT * FROM departments LIMIT 1").get();
if (!deptExists) {
  const depts = ['Kho', 'Sản xuất', 'Bán hàng', 'Vận hành', 'Kế toán'];
  depts.forEach(d => db.prepare("INSERT INTO departments (name) VALUES (?)").run(d));
  
  db.prepare("INSERT INTO users (username, password, name, role, department_id, phone) VALUES (?, ?, ?, ?, ?, ?)").run("admin", "admin123", "Quản trị viên", "admin", 4, "0987654321");
  db.prepare("INSERT INTO users (username, password, name, role, department_id, phone) VALUES (?, ?, ?, ?, ?, ?)").run("manager", "123", "Quản lý sản xuất", "manager", 2, "0123456789");
  db.prepare("INSERT INTO users (username, password, name, role, department_id, phone) VALUES (?, ?, ?, ?, ?, ?)").run("warehouse", "123", "Thủ kho", "warehouse", 1, "0111222333");
  db.prepare("INSERT INTO users (username, password, name, role, department_id, phone) VALUES (?, ?, ?, ?, ?, ?)").run("worker_a", "123", "Công nhân A", "worker", 2, "0444555666");
  
  db.prepare("INSERT INTO products (code, name, unit, category) VALUES (?, ?, ?, ?)").run("TP001", "Hàng M10", "Cái", "Thành phẩm");
  db.prepare("INSERT INTO products (code, name, unit, category) VALUES (?, ?, ?, ?)").run("TP002", "Hàng M20", "Cái", "Thành phẩm");
  
  db.prepare("INSERT INTO materials (code, name, unit, min_stock, stock_quantity) VALUES (?, ?, ?, ?, ?)").run("NL001", "Hạt nhựa", "kg", 50, 100);
  db.prepare("INSERT INTO materials (code, name, unit, min_stock, stock_quantity) VALUES (?, ?, ?, ?, ?)").run("NL002", "Phụ gia màu", "kg", 5, 2);
  db.prepare("INSERT INTO materials (code, name, unit, min_stock, stock_quantity) VALUES (?, ?, ?, ?, ?)").run("NL003", "Bao bì đóng gói", "Cái", 100, 500);
  
  // BOM for TP001
  db.prepare("INSERT INTO bom (product_id, material_id, quantity_per_unit) VALUES (?, ?, ?)").run(1, 1, 1.2);
  db.prepare("INSERT INTO bom (product_id, material_id, quantity_per_unit) VALUES (?, ?, ?)").run(1, 2, 0.05);
  db.prepare("INSERT INTO bom (product_id, material_id, quantity_per_unit) VALUES (?, ?, ?)").run(1, 3, 1);
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get("/api/stats", (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const orders = db.prepare("SELECT COUNT(*) as count FROM production_orders").get();
    const tasksToday = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE date(deadline) = ?").get(today);
    const overdueTasks = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE status != 'done' AND deadline < datetime('now')").get();
    const lowStock = db.prepare("SELECT COUNT(*) as count FROM materials WHERE stock_quantity < min_stock").get();
    res.json({ orders: orders.count, tasksToday: tasksToday.count, overdueTasks: overdueTasks.count, lowStock: lowStock.count });
  });

  app.get("/api/departments", (req, res) => {
    res.json(db.prepare("SELECT * FROM departments").all());
  });

  app.post("/api/departments", (req, res) => {
    const { name } = req.body;
    const result = db.prepare("INSERT INTO departments (name) VALUES (?)").run(name);
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/products", (req, res) => {
    res.json(db.prepare("SELECT * FROM products").all());
  });

  app.post("/api/products", (req, res) => {
    const { code, name, unit, category, notes } = req.body;
    const result = db.prepare("INSERT INTO products (code, name, unit, category, notes) VALUES (?, ?, ?, ?, ?)").run(code, name, unit, category, notes);
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/materials", (req, res) => {
    res.json(db.prepare("SELECT * FROM materials").all());
  });

  app.post("/api/materials", (req, res) => {
    const { code, name, unit, min_stock, stock_quantity, notes } = req.body;
    const result = db.prepare("INSERT INTO materials (code, name, unit, min_stock, stock_quantity, notes) VALUES (?, ?, ?, ?, ?, ?)").run(code, name, unit, min_stock, stock_quantity, notes);
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/users", (req, res) => {
    res.json(db.prepare(`
      SELECT u.*, d.name as department_name 
      FROM users u 
      LEFT JOIN departments d ON u.department_id = d.id
    `).all());
  });

  app.post("/api/users", (req, res) => {
    const { username, password, name, role, department_id, phone } = req.body;
    const result = db.prepare("INSERT INTO users (username, password, name, role, department_id, phone) VALUES (?, ?, ?, ?, ?, ?)").run(username, password, name, role, department_id, phone);
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/bom/:productId", (req, res) => {
    res.json(db.prepare(`
      SELECT b.*, m.name as material_name, m.unit as material_unit, m.stock_quantity, m.min_stock
      FROM bom b
      JOIN materials m ON b.material_id = m.id
      WHERE b.product_id = ?
    `).all(req.params.productId));
  });

  app.get("/api/orders", (req, res) => {
    res.json(db.prepare(`
      SELECT o.*, p.name as product_name, p.code as product_code, p.unit, u.name as manager_name
      FROM production_orders o
      JOIN products p ON o.product_id = p.id
      JOIN users u ON o.manager_id = u.id
      ORDER BY o.created_at DESC
    `).all());
  });

  app.post("/api/orders", (req, res) => {
    const { product_id, quantity, priority, start_date, notes, manager_id } = req.body;
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const lastOrder = db.prepare("SELECT code FROM production_orders WHERE code LIKE ? ORDER BY id DESC LIMIT 1").get(`LSX-${dateStr}-%`);
    let seq = 1;
    if (lastOrder) seq = parseInt(lastOrder.code.split('-')[2]) + 1;
    const code = `LSX-${dateStr}-${seq.toString().padStart(3, '0')}`;
    
    const result = db.prepare(`
      INSERT INTO production_orders (code, product_id, quantity, priority, start_date, notes, manager_id) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(code, product_id, quantity, priority, start_date, notes, manager_id);
    res.json({ id: result.lastInsertRowid, code });
  });

  app.patch("/api/orders/:id", (req, res) => {
    const { status, actual_output, error_output, error_reason } = req.body;
    db.prepare(`
      UPDATE production_orders 
      SET status = ?, actual_output = ?, error_output = ?, error_reason = ? 
      WHERE id = ?
    `).run(status, actual_output, error_output, error_reason, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/tasks", (req, res) => {
    res.json(db.prepare(`
      SELECT t.*, u.name as assigned_name, d.name as department_name, o.code as order_code
      FROM tasks t
      JOIN users u ON t.assigned_to = u.id
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN production_orders o ON t.order_id = o.id
      ORDER BY t.deadline ASC
    `).all());
  });

  app.post("/api/tasks", (req, res) => {
    const { order_id, assigned_to, title, description, priority, deadline } = req.body;
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const lastTask = db.prepare("SELECT code FROM tasks WHERE code LIKE ? ORDER BY id DESC LIMIT 1").get(`CV-${dateStr}-%`);
    let seq = 1;
    if (lastTask) seq = parseInt(lastTask.code.split('-')[2]) + 1;
    const code = `CV-${dateStr}-${seq.toString().padStart(3, '0')}`;

    const result = db.prepare(`
      INSERT INTO tasks (code, order_id, assigned_to, title, description, priority, deadline) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(code, order_id, assigned_to, title, description, priority, deadline);
    res.json({ id: result.lastInsertRowid, code });
  });

  app.patch("/api/tasks/:id", (req, res) => {
    const { status, result, notes } = req.body;
    db.prepare("UPDATE tasks SET status = ?, result = ?, notes = ? WHERE id = ?").run(status, result, notes, req.params.id);
    res.json({ success: true });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const PORT = 3000;
  // BOM
app.get('/api/bom/all', (req, res) => {
  const boms = db.prepare(`
    SELECT b.*, p.name as product_name, m.name as material_name, m.unit as material_unit
    FROM bom b
    JOIN products p ON b.product_id = p.id
    JOIN materials m ON b.material_id = m.id
  `).all();
  res.json(boms);
});

app.get('/api/bom/:productId', (req, res) => {
  const bom = db.prepare(`
    SELECT b.*, m.name as material_name, m.unit as material_unit, m.stock_quantity
    FROM bom b
    JOIN materials m ON b.material_id = m.id
    WHERE b.product_id = ?
  `).all(req.params.productId);
  res.json(bom);
});

app.post('/api/bom', (req, res) => {
  const { product_id, material_id, quantity_per_unit, loss_percent } = req.body;
  const result = db.prepare('INSERT INTO bom (product_id, material_id, quantity_per_unit, loss_percent) VALUES (?, ?, ?, ?)')
    .run(product_id, material_id, quantity_per_unit, loss_percent || 0);
  res.json({ id: result.lastInsertRowid });
});

app.delete('/api/bom/:id', (req, res) => {
  db.prepare('DELETE FROM bom WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.delete('/api/products/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.delete('/api/materials/:id', (req, res) => {
  db.prepare('DELETE FROM materials WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.delete('/api/users/:id', (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.delete('/api/departments/:id', (req, res) => {
  db.prepare('DELETE FROM departments WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
