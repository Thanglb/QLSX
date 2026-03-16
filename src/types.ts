export type Role = 'admin' | 'manager' | 'warehouse' | 'worker';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'doing' | 'done' | 'pending' | 'cancelled';
export type OrderStatus = 'new' | 'approved' | 'producing' | 'completed' | 'paused' | 'cancelled';

export interface Department {
  id: number;
  name: string;
}

export interface User {
  id: number;
  username: string;
  name: string;
  role: Role;
  department_id: number | null;
  department_name?: string;
  phone: string;
  status: 'active' | 'inactive';
}

export interface Product {
  id: number;
  code: string;
  name: string;
  unit: string;
  category: string;
  notes: string;
}

export interface Material {
  id: number;
  code: string;
  name: string;
  unit: string;
  min_stock: number;
  stock_quantity: number;
  notes: string;
}

export interface BOMItem {
  id: number;
  product_id: number;
  material_id: number;
  quantity_per_unit: number;
  loss_percent: number;
  material_name?: string;
  material_unit?: string;
  stock_quantity?: number;
}

export interface ProductionOrder {
  id: number;
  code: string;
  product_id: number;
  product_name?: string;
  product_code?: string;
  quantity: number;
  unit?: string;
  status: OrderStatus;
  priority: Priority;
  notes: string;
  manager_id: number;
  manager_name?: string;
  start_date: string;
  created_at: string;
  actual_output?: number;
  error_output?: number;
  error_reason?: string;
}

export interface Task {
  id: number;
  code: string;
  order_id: number | null;
  order_code?: string;
  assigned_to: number;
  assigned_name?: string;
  department_name?: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  deadline: string;
  result: string | null;
  notes: string | null;
  created_at: string;
}
