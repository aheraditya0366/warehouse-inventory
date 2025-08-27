import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Download,
  Package,
  DollarSign,
  AlertTriangle,
  LogOut,
  Menu,
  X,
  Settings,
} from "lucide-react";

// Mock initial data
const initialProducts = [
  {
    id: 1,
    name: "Laptop Dell XPS",
    category: "Electronics",
    quantity: 15,
    price: 1200,
  },
  {
    id: 2,
    name: "Office Chair",
    category: "Furniture",
    quantity: 8,
    price: 250,
  },
  {
    id: 3,
    name: "Wireless Mouse",
    category: "Electronics",
    quantity: 45,
    price: 25,
  },
  { id: 4, name: "Desk Lamp", category: "Furniture", quantity: 3, price: 80 },
  {
    id: 5,
    name: "Keyboard Mechanical",
    category: "Electronics",
    quantity: 22,
    price: 120,
  },
  {
    id: 6,
    name: "Monitor 4K",
    category: "Electronics",
    quantity: 0,
    price: 350,
  },
  {
    id: 7,
    name: "Standing Desk",
    category: "Furniture",
    quantity: 5,
    price: 450,
  },
];

const WarehouseInventoryApp = () => {
  // Authentication state - now persists after refresh
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: "", password: "" });

  // Product management state
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // UI state
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [currentView, setCurrentView] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    quantity: "",
    price: "",
  });

  // Global settings state
  const [settings, setSettings] = useState({
    lowStockThreshold: 10,
    currency: "USD", // USD, INR, EUR
    darkMode: false,
  });

  const currencySymbols = { USD: "$", INR: "₹", EUR: "€" };
  const getCurrencySymbol = (code) => currencySymbols[code] || "$";
  const formatCurrency = (amount) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: settings.currency,
      maximumFractionDigits: 2,
    }).format(amount || 0);

  // Initialize data and check login state on component mount
  useEffect(() => {
    // Check if user was previously logged in
    const savedLoginState = localStorage.getItem("warehouseLoggedIn");
    const savedUser = localStorage.getItem("warehouseUser");

    if (savedLoginState === "true" && savedUser) {
      setIsLoggedIn(true);
    }

    // Load settings
    const savedSettings = localStorage.getItem("warehouseSettings");
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings((prev) => ({ ...prev, ...parsedSettings }));
      } catch (e) {
        // ignore
      }
    }

    // Apply dark mode on initial load
    if (typeof document !== "undefined") {
      try {
        const parsed = savedSettings ? JSON.parse(savedSettings) : null;
        if (parsed?.darkMode) {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      } catch {}
    }

    // Load products data
    const savedProducts = localStorage.getItem("warehouseProducts");
    if (savedProducts) {
      try {
        const parsedProducts = JSON.parse(savedProducts);
        setProducts(parsedProducts);
        setFilteredProducts(parsedProducts);
      } catch (error) {
        console.error("Error loading saved products:", error);
        setProducts(initialProducts);
        setFilteredProducts(initialProducts);
      }
    } else {
      setProducts(initialProducts);
      setFilteredProducts(initialProducts);
    }
  }, []);

  // Save products to local storage whenever products change
  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem("warehouseProducts", JSON.stringify(products));
    }
  }, [products]);

  // Persist settings when they change
  useEffect(() => {
    localStorage.setItem("warehouseSettings", JSON.stringify(settings));
  }, [settings]);

  // Toggle dark mode class
  useEffect(() => {
    if (typeof document !== "undefined") {
      if (settings.darkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [settings.darkMode]);

  // Filter products based on search term
  useEffect(() => {
    const filtered = products.filter(
      (product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProducts(filtered);
  }, [searchTerm, products]);

  // Authentication handlers
  const handleLogin = () => {
    if (loginData.username.trim() && loginData.password.trim()) {
      setIsLoggedIn(true);
      localStorage.setItem("warehouseLoggedIn", "true");
      localStorage.setItem("warehouseUser", loginData.username);
    } else {
      alert("Please enter both username and password");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoginData({ username: "", password: "" });
    localStorage.removeItem("warehouseLoggedIn");
    localStorage.removeItem("warehouseUser");
    setSidebarOpen(false);
  };

  // Product management handlers
  const handleSubmit = () => {
    // Validation
    if (!formData.name.trim() || !formData.category.trim()) {
      alert("Name and Category are required!");
      return;
    }

    const quantity = parseInt(formData.quantity);
    const price = parseFloat(formData.price);

    if (isNaN(quantity) || quantity < 0) {
      alert("Quantity must be a valid non-negative number!");
      return;
    }

    if (isNaN(price) || price < 0) {
      alert("Price must be a valid non-negative number!");
      return;
    }

    if (editingProduct) {
      // Update existing product
      const updatedProducts = products.map((product) =>
        product.id === editingProduct.id
          ? { ...product, ...formData, quantity, price }
          : product
      );
      setProducts(updatedProducts);
    } else {
      // Add new product
      const newProduct = {
        id: Date.now(),
        ...formData,
        quantity,
        price,
      };
      setProducts([...products, newProduct]);
    }

    // Reset form
    setFormData({ name: "", category: "", quantity: "", price: "" });
    setShowForm(false);
    setEditingProduct(null);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      quantity: product.quantity.toString(),
      price: product.price.toString(),
    });
    setShowForm(true);
  };

  const handleDelete = (id) => {
    const updatedProducts = products.filter((product) => product.id !== id);
    setProducts(updatedProducts);
    setDeleteConfirm(null);
  };

  // Utility functions
  const getStatus = (quantity) => {
    if (quantity === 0) return "Out of Stock";
    if (quantity < settings.lowStockThreshold) return "Low Stock";
    return "In Stock";
  };

  const getStatusColor = (quantity) => {
    if (quantity === 0) return "bg-red-100 text-red-800";
    if (quantity < settings.lowStockThreshold) return "bg-yellow-100 text-yellow-800";
    return "bg-green-100 text-green-800";
  };

  const exportToCSV = () => {
    const headers = [
      "Name",
      "Category",
      "Quantity",
      "Price",
      "Total Value",
      "Status",
    ];
    const csvData = [
      headers.join(","),
      ...products.map((product) =>
        [
          `"${product.name}"`,
          `"${product.category}"`,
          product.quantity,
          product.price,
          (product.quantity * product.price).toFixed(2),
          `"${getStatus(product.quantity)}"`,
        ].join(",")
      ),
    ];

    const blob = new Blob([csvData.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "warehouse_inventory.csv";
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToExcel = () => {
    const escapeHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const rows = products
      .map((p) => {
        const total = (p.quantity * p.price) || 0;
        return `<tr>
          <td>${escapeHtml(p.name)}</td>
          <td>${escapeHtml(p.category)}</td>
          <td>${p.quantity}</td>
          <td>${p.price}</td>
          <td>${total.toFixed(2)}</td>
          <td>${escapeHtml(getStatus(p.quantity))}</td>
        </tr>`;
      })
      .join("");
    const table = `<!DOCTYPE html><html><head><meta charset="utf-8" /></head><body><table border="1"><thead><tr><th>Name</th><th>Category</th><th>Quantity</th><th>Price</th><th>Total Value</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
    const blob = new Blob([table], { type: "application/vnd.ms-excel" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "warehouse_inventory.xls";
    link.click();
    window.URL.revokeObjectURL(url);
  };

  // Calculate dashboard metrics
  const totalStockValue = products.reduce(
    (sum, product) => sum + product.quantity * product.price,
    0
  );
  const lowStockItems = products.filter(
    (product) => product.quantity < settings.lowStockThreshold && product.quantity > 0
  ).length;
  const outOfStockItems = products.filter(
    (product) => product.quantity === 0
  ).length;
  const totalItems = products.reduce(
    (sum, product) => sum + product.quantity,
    0
  );

  // Login Screen
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
          <div className="text-center mb-8">
            <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="h-10 w-10 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Warehouse Portal
            </h1>
            <p className="text-gray-600">
              Access your inventory management system
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                placeholder="Enter your username"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={loginData.username}
                onChange={(e) =>
                  setLoginData({ ...loginData, username: e.target.value })
                }
                onKeyPress={(e) => e.key === "Enter" && handleLogin()}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                placeholder="Enter your password"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={loginData.password}
                onChange={(e) =>
                  setLoginData({ ...loginData, password: e.target.value })
                }
                onKeyPress={(e) => e.key === "Enter" && handleLogin()}
              />
            </div>
            <button
              onClick={handleLogin}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Sign In
            </button>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 text-center">
              <strong>Demo Access:</strong> Enter any username and password to
              continue
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Sidebar component
  const Sidebar = () => (
    <div
      className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-lg transform ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}
    >
      <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center">
          <Package className="h-8 w-8 text-blue-600 mr-3" />
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Warehouse</h1>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <nav className="mt-6 px-3">
        <div className="space-y-1">
          <button
            onClick={() => {
              setCurrentView("dashboard");
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              currentView === "dashboard"
                ? "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            <DollarSign className="h-5 w-5 mr-3" />
            Dashboard
          </button>

          <button
            onClick={() => {
              setCurrentView("products");
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              currentView === "products"
                ? "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            <Package className="h-5 w-5 mr-3" />
            Products
          </button>

          <button
            onClick={() => {
              setCurrentView("settings");
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              currentView === "settings"
                ? "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            <Settings className="h-5 w-5 mr-3" />
            Settings
          </button>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <LogOut className="h-5 w-5 mr-3" />
            Logout
          </button>
        </div>
      </nav>
    </div>
  );

  // Main Application
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <Sidebar />

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-500 hover:text-gray-700 mr-3"
              >
                <Menu className="h-6 w-6" />
              </button>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 capitalize">
                {currentView}
              </h2>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500 dark:text-gray-300">
                Welcome, {localStorage.getItem("warehouseUser")}
              </span>
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 dark:bg-gray-900">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Settings View */}
            {currentView === "settings" && (
              <div className="space-y-6 max-w-2xl">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Global Settings</h3>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                      Default Low Stock Threshold
                    </label>
                    <input
                      type="number"
                      min="1"
                      className="w-full max-w-xs px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      value={settings.lowStockThreshold}
                      onChange={(e) =>
                        setSettings({ ...settings, lowStockThreshold: Math.max(1, parseInt(e.target.value || '0')) })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                      Default Currency
                    </label>
                    <select
                      className="w-full max-w-xs px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      value={settings.currency}
                      onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                    >
                      <option value="USD">US Dollar ($)</option>
                      <option value="INR">Indian Rupee (₹)</option>
                      <option value="EUR">Euro (€)</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Dark Mode</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Save preference in localStorage</p>
                    </div>
                    <button
                      onClick={() => setSettings({ ...settings, darkMode: !settings.darkMode })}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.darkMode ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.darkMode ? 'translate-x-6' : 'translate-x-1'}`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}
            {/* Dashboard View */}
            {currentView === "dashboard" && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 sm:mb-0">
                    Inventory Overview
                  </h3>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={exportToCSV}
                      className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 flex items-center transition-colors"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export CSV
                    </button>
                    <button
                      onClick={exportToExcel}
                      className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 flex items-center transition-colors"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export Excel
                    </button>
                  </div>
                </div>

                {/* Dashboard Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <DollarSign className="h-6 w-6 text-green-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">
                          Total Stock Value
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          {formatCurrency(totalStockValue)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Package className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">
                          Total Items
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          {totalItems}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center">
                      <div className="p-2 bg-yellow-100 rounded-lg">
                        <AlertTriangle className="h-6 w-6 text-yellow-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">
                          Low Stock Items
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          {lowStockItems}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center">
                      <div className="p-2 bg-red-100 rounded-lg">
                        <AlertTriangle className="h-6 w-6 text-red-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">
                          Out of Stock
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          {outOfStockItems}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Items Requiring Attention */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h4 className="text-lg font-semibold text-gray-900">
                      Items Requiring Attention
                    </h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Product
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Category
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Stock
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {products
                          .filter((product) => product.quantity < settings.lowStockThreshold)
                          .map((product) => (
                            <tr
                              key={product.id}
                              className={"bg-red-50"}
                            >
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {product.name}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {product.category}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                {product.quantity}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                  className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                                    product.quantity
                                  )}`}
                                >
                                  {getStatus(product.quantity)}
                                </span>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                    {products.filter((product) => product.quantity < settings.lowStockThreshold)
                      .length === 0 && (
                      <div className="text-center py-12 text-gray-500">
                        <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-lg font-medium">
                          All items are well-stocked! 🎉
                        </p>
                        <p className="text-sm">
                          No items require immediate attention
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Products View */}
            {currentView === "products" && (
              <div className="space-y-6">
                {/* Products Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 sm:mb-0">
                    Product Inventory
                  </h3>
                  <button
                    onClick={() => {
                      setShowForm(true);
                      setEditingProduct(null);
                      setFormData({
                        name: "",
                        category: "",
                        quantity: "",
                        price: "",
                      });
                    }}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center transition-colors"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                  </button>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search products by name or category..."
                    className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                {/* Products Table */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Product Name
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Category
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Stock
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Price
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Total Value
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {filteredProducts.map((product) => (
                          <tr
                            key={product.id}
                            className={`${
                              product.quantity === 0 || product.quantity < settings.lowStockThreshold
                                ? "bg-red-50"
                                : "hover:bg-gray-50"
                            } transition-colors`}
                          >
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {product.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {product.category}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                              {product.quantity}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatCurrency(product.price)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                              {formatCurrency(product.quantity * product.price)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                                  product.quantity
                                )}`}
                              >
                                {getStatus(product.quantity)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleEdit(product)}
                                  className="text-indigo-600 hover:text-indigo-900 p-2 hover:bg-indigo-50 rounded-lg transition-colors"
                                  title="Edit Product"
                                >
                                  <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => setDeleteConfirm(product.id)}
                                  className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Delete Product"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {filteredProducts.length === 0 && (
                      <div className="text-center py-16 text-gray-500">
                        <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-xl font-medium mb-2">
                          No products found
                        </p>
                        <p className="text-sm">
                          Try adjusting your search or add a new product
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h3>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingProduct(null);
                  setFormData({
                    name: "",
                    category: "",
                    quantity: "",
                    price: "",
                  });
                }}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  placeholder="e.g., Electronics, Furniture"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity *
                </label>
                <input
                  type="number"
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: e.target.value })
                  }
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price ({getCurrencySymbol(settings.currency)}) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  placeholder="0.00"
                />
              </div>

              <div className="flex space-x-3 pt-6">
                <button
                  onClick={handleSubmit}
                  className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  {editingProduct ? "Update" : "Add"} Product
                </button>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingProduct(null);
                    setFormData({
                      name: "",
                      category: "",
                      quantity: "",
                      price: "",
                    });
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-400 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center mb-6">
              <div className="p-3 bg-red-100 rounded-full mr-4">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Confirm Delete
              </h3>
            </div>

            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this product? This action cannot
              be undone.
            </p>

            <div className="flex space-x-3">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-400 transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WarehouseInventoryApp;
