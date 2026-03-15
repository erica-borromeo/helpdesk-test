import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("helpdesk.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS business_units (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    icon TEXT,
    description TEXT,
    bu_id INTEGER,
    FOREIGN KEY (bu_id) REFERENCES business_units (id)
  );

  CREATE TABLE IF NOT EXISTS assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT,
    serial_number TEXT,
    status TEXT DEFAULT 'In Use',
    assigned_to TEXT
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'Open',
    priority TEXT DEFAULT 'Medium',
    type TEXT DEFAULT 'Incident',
    category_id INTEGER,
    bu_id INTEGER,
    asset_id INTEGER,
    user_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    sla_due DATETIME,
    internal_notes TEXT,
    FOREIGN KEY (category_id) REFERENCES categories (id),
    FOREIGN KEY (bu_id) REFERENCES business_units (id),
    FOREIGN KEY (asset_id) REFERENCES assets (id)
  );

  CREATE TABLE IF NOT EXISTS ticket_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id INTEGER,
    note TEXT NOT NULL,
    author TEXT,
    is_internal INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets (id)
  );

  CREATE TABLE IF NOT EXISTS knowledge_base (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT,
    category TEXT,
    bu_id INTEGER,
    FOREIGN KEY (bu_id) REFERENCES business_units (id)
  );

  CREATE TABLE IF NOT EXISTS ui_elements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL, -- Page, Menu, Button, Section
    description TEXT,
    parent_id INTEGER,
    FOREIGN KEY (parent_id) REFERENCES ui_elements (id)
  );

  CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    is_system INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS role_permissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role_id INTEGER,
    element_id INTEGER,
    can_view INTEGER DEFAULT 1,
    can_edit INTEGER DEFAULT 0,
    can_delete INTEGER DEFAULT 0,
    FOREIGN KEY (role_id) REFERENCES roles (id),
    FOREIGN KEY (element_id) REFERENCES ui_elements (id),
    UNIQUE(role_id, element_id)
  );

  CREATE TABLE IF NOT EXISTS access_exceptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role_id INTEGER,
    element_id INTEGER,
    user_email TEXT, -- Specific user exception
    access_type TEXT, -- Allow, Deny
    reason TEXT,
    FOREIGN KEY (role_id) REFERENCES roles (id),
    FOREIGN KEY (element_id) REFERENCES ui_elements (id)
  );
`);

// Simple migration to add missing columns if they don't exist
const addColumn = (table: string, column: string, type: string) => {
  try {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
    console.log(`Added column ${column} to ${table}`);
  } catch (e) {
    // Column likely already exists
  }
};

addColumn('categories', 'bu_id', 'INTEGER');
addColumn('tickets', 'type', "TEXT DEFAULT 'Incident'");
addColumn('tickets', 'bu_id', 'INTEGER');
addColumn('tickets', 'asset_id', 'INTEGER');
addColumn('tickets', 'sla_due', 'DATETIME');
addColumn('tickets', 'internal_notes', 'TEXT');
addColumn('knowledge_base', 'bu_id', 'INTEGER');

// Seed system roles and elements
const roleCount = db.prepare("SELECT COUNT(*) as count FROM roles").get() as { count: number };
if (roleCount.count === 0) {
  const insertRole = db.prepare("INSERT INTO roles (name, description, is_system) VALUES (?, ?, ?)");
  insertRole.run("Super Admin", "Full system access", 1);
  insertRole.run("Help Desk Tier 1", "Basic ticket management", 1);
  insertRole.run("Help Desk Tier 2", "Advanced ticket management", 1);
  insertRole.run("End User", "Self-service access only", 1);
}

const elementCount = db.prepare("SELECT COUNT(*) as count FROM ui_elements").get() as { count: number };
if (elementCount.count === 0) {
  const insertElement = db.prepare("INSERT INTO ui_elements (name, type, description) VALUES (?, ?, ?)");
  insertElement.run("Dashboard", "Page", "Main incident dashboard");
  insertElement.run("Service Catalog", "Page", "Self-service request portal");
  insertElement.run("Asset Management", "Menu", "Asset tracking and inventory");
  insertElement.run("Reporting", "Page", "Analytics and metrics");
  insertElement.run("Admin Settings", "Page", "System configuration and RBAC");
}

// Seed data
const buCount = db.prepare("SELECT COUNT(*) as count FROM business_units").get() as { count: number };
if (buCount.count === 0) {
  const insertBU = db.prepare("INSERT INTO business_units (name, code) VALUES (?, ?)");
  insertBU.run("Corporate", "CORP");
  insertBU.run("Aerospace", "AERO");
  insertBU.run("Finance", "FIN");
  insertBU.run("FedRAMP Segregated", "FED");
}

const categoryCount = db.prepare("SELECT COUNT(*) as count FROM categories").get() as { count: number };
if (categoryCount.count === 0) {
  const insertCategory = db.prepare("INSERT INTO categories (name, icon, description, bu_id) VALUES (?, ?, ?, ?)");
  insertCategory.run("Hardware Related Issues", "Monitor", "Issues with computers, printers, or peripherals.", 1);
  insertCategory.run("Software Related Issues", "Package", "Problems with applications or operating systems.", 1);
  insertCategory.run("Password Reset", "Lock", "Request a password reset for your accounts.", 1);
  insertCategory.run("SAP ByDesign Support", "Database", "Support for SAP ERP modules.", 1);
  insertCategory.run("UKG Payroll Issue", "DollarSign", "Payroll and timekeeping issues.", 1);
}

const assetCount = db.prepare("SELECT COUNT(*) as count FROM assets").get() as { count: number };
if (assetCount.count === 0) {
  const insertAsset = db.prepare("INSERT INTO assets (name, type, serial_number, assigned_to) VALUES (?, ?, ?, ?)");
  insertAsset.run("MacBook Pro 16", "Laptop", "SN-12345", "John Doe");
  insertAsset.run("Dell XPS 15", "Laptop", "SN-67890", "Jane Smith");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/business-units", (req, res) => {
    const bus = db.prepare("SELECT * FROM business_units").all();
    res.json(bus);
  });

  app.get("/api/categories", (req, res) => {
    const categories = db.prepare(`
      SELECT c.*, b.name as bu_name 
      FROM categories c 
      LEFT JOIN business_units b ON c.bu_id = b.id
    `).all();
    res.json(categories);
  });

  app.get("/api/assets", (req, res) => {
    const assets = db.prepare("SELECT * FROM assets").all();
    res.json(assets);
  });

  app.get("/api/tickets", (req, res) => {
    const tickets = db.prepare(`
      SELECT t.*, c.name as category_name, b.name as bu_name, a.name as asset_name
      FROM tickets t 
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN business_units b ON t.bu_id = b.id
      LEFT JOIN assets a ON t.asset_id = a.id
      ORDER BY t.created_at DESC
    `).all();
    res.json(tickets);
  });

  app.post("/api/tickets", (req, res) => {
    const { title, description, priority, type, category_id, bu_id, asset_id, user_name } = req.body;
    const sla_due = new Date();
    sla_due.setHours(sla_due.getHours() + (priority === 'High' ? 4 : 24)); // Simple SLA logic

    const info = db.prepare(`
      INSERT INTO tickets (title, description, priority, type, category_id, bu_id, asset_id, user_name, sla_due)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title, description, priority, type || 'Incident', category_id, bu_id, asset_id, user_name, sla_due.toISOString());
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/tickets/:id/notes", (req, res) => {
    const notes = db.prepare("SELECT * FROM ticket_notes WHERE ticket_id = ? ORDER BY created_at DESC").all(req.params.id);
    res.json(notes);
  });

  app.post("/api/tickets/:id/notes", (req, res) => {
    const { note, author, is_internal } = req.body;
    db.prepare("INSERT INTO ticket_notes (ticket_id, note, author, is_internal) VALUES (?, ?, ?, ?)")
      .run(req.params.id, note, author, is_internal ? 1 : 0);
    res.json({ success: true });
  });

  app.patch("/api/tickets/:id", (req, res) => {
    const { status, internal_notes } = req.body;
    if (status) {
      db.prepare("UPDATE tickets SET status = ? WHERE id = ?").run(status, req.params.id);
    }
    if (internal_notes) {
      db.prepare("UPDATE tickets SET internal_notes = ? WHERE id = ?").run(internal_notes, req.params.id);
    }
    res.json({ success: true });
  });

  app.get("/api/stats", (req, res) => {
    const total = db.prepare("SELECT COUNT(*) as count FROM tickets").get() as { count: number };
    const open = db.prepare("SELECT COUNT(*) as count FROM tickets WHERE status = 'Open'").get() as { count: number };
    const inProgress = db.prepare("SELECT COUNT(*) as count FROM tickets WHERE status = 'In Progress'").get() as { count: number };
    const resolved = db.prepare("SELECT COUNT(*) as count FROM tickets WHERE status = 'Resolved'").get() as { count: number };
    const breached = db.prepare("SELECT COUNT(*) as count FROM tickets WHERE status != 'Resolved' AND sla_due < CURRENT_TIMESTAMP").get() as { count: number };
    
    res.json({
      total: total.count,
      open: open.count,
      inProgress: inProgress.count,
      resolved: resolved.count,
      breached: breached.count
    });
  });

  // RBAC Routes
  app.get("/api/rbac/elements", (req, res) => {
    const elements = db.prepare("SELECT * FROM ui_elements").all();
    res.json(elements);
  });

  app.post("/api/rbac/elements", (req, res) => {
    const { name, type, description, parent_id } = req.body;
    const info = db.prepare("INSERT INTO ui_elements (name, type, description, parent_id) VALUES (?, ?, ?, ?)")
      .run(name, type, description, parent_id);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/rbac/roles", (req, res) => {
    const roles = db.prepare("SELECT * FROM roles").all();
    res.json(roles);
  });

  app.post("/api/rbac/roles", (req, res) => {
    const { name, description } = req.body;
    const info = db.prepare("INSERT INTO roles (name, description) VALUES (?, ?)")
      .run(name, description);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/rbac/roles/:id/permissions", (req, res) => {
    const permissions = db.prepare(`
      SELECT p.*, e.name as element_name, e.type as element_type
      FROM role_permissions p
      JOIN ui_elements e ON p.element_id = e.id
      WHERE p.role_id = ?
    `).all(req.params.id);
    res.json(permissions);
  });

  app.post("/api/rbac/roles/:id/permissions", (req, res) => {
    const { element_id, can_view, can_edit, can_delete } = req.body;
    db.prepare(`
      INSERT INTO role_permissions (role_id, element_id, can_view, can_edit, can_delete)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(role_id, element_id) DO UPDATE SET
        can_view = excluded.can_view,
        can_edit = excluded.can_edit,
        can_delete = excluded.can_delete
    `).run(req.params.id, element_id, can_view ? 1 : 0, can_edit ? 1 : 0, can_delete ? 1 : 0);
    res.json({ success: true });
  });

  app.get("/api/rbac/exceptions", (req, res) => {
    const exceptions = db.prepare(`
      SELECT ex.*, r.name as role_name, e.name as element_name
      FROM access_exceptions ex
      JOIN roles r ON ex.role_id = r.id
      JOIN ui_elements e ON ex.element_id = e.id
    `).all();
    res.json(exceptions);
  });

  app.post("/api/rbac/exceptions", (req, res) => {
    const { role_id, element_id, user_email, access_type, reason } = req.body;
    const info = db.prepare(`
      INSERT INTO access_exceptions (role_id, element_id, user_email, access_type, reason)
      VALUES (?, ?, ?, ?, ?)
    `).run(role_id, element_id, user_email, access_type, reason);
    res.json({ id: info.lastInsertRowid });
  });

  app.delete("/api/rbac/exceptions/:id", (req, res) => {
    db.prepare("DELETE FROM access_exceptions WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env['NODE_ENV'] !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
