
import React, { useEffect, useState } from "react";

import Products from "./Products.jsx";
import Categories from "./Categories.jsx";
import Orders from "./Orders.jsx";
import Customers from "./Customers.jsx";

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tags,
  Warehouse,
  Users,
  Settings,
  Search,
  Bell,
  Menu,
  TrendingUp,
  IndianRupee,
  Truck,
  ChevronRight,
} from "lucide-react";

import "./App.css";

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [dashboardStats, setDashboardStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);

  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    if (activePage !== "Dashboard") return;

    const loadDashboardData = async () => {
      setStatsLoading(true);
      setStatsError("");

      try {
        const response = await fetch(
          `${API_URL}/dashboard/stats/`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail ||
            data.error ||
            "Unable to load dashboard data."
          );
        }

        setDashboardStats({
          totalRevenue: data.totalRevenue ?? 0,
          totalOrders: data.totalOrders ?? 0,
          totalProducts: data.totalProducts ?? 0,
          totalCustomers: data.totalCustomers ?? 0,
        });

        setRecentOrders(
          Array.isArray(data.recentOrders)
            ? data.recentOrders
            : []
        );

      } catch (error) {
        console.error("Dashboard error:", error);
        setStatsError(error.message);

      } finally {
        setStatsLoading(false);
      }
    };

    loadDashboardData();

  }, [activePage]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Products", icon: Package },
    { name: "Categories", icon: Tags },
    { name: "Orders", icon: ShoppingCart },
    { name: "Inventory", icon: Warehouse },
    { name: "Customers", icon: Users },
  ];

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(dashboardStats.totalRevenue),
      change: "Delivered orders only",
      icon: IndianRupee,
    },
    {
      title: "Total Orders",
      value: dashboardStats.totalOrders,
      change: "Orders received",
      icon: ShoppingCart,
    },
    {
      title: "Total Products",
      value: dashboardStats.totalProducts,
      change: "Products listed",
      icon: Package,
    },
    {
      title: "Customers",
      value: dashboardStats.totalCustomers,
      change: "Unique customer emails",
      icon: Users,
    },
  ];

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "" : "sidebar-closed"}`}>

        <div className="brand">
          <div className="brand-icon">N</div>
          {sidebarOpen && <span>NovaMart</span>}
        </div>

        <p className="menu-label">
          {sidebarOpen ? "MAIN MENU" : ""}
        </p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => setActivePage(item.name)}
                title={item.name}
              >
                <Icon size={20} />
                {sidebarOpen && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <button
            className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
            onClick={() => setActivePage("Settings")}
          >
            <Settings size={20} />
            {sidebarOpen && <span>Settings</span>}
          </button>

          <div className="admin-profile">
            <div className="profile-avatar">A</div>

            {sidebarOpen && (
              <div>
                <strong>Administrator</strong>
                <small>Store Owner</small>
              </div>
            )}
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">

          <div className="topbar-left">

            <button
              className="icon-button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={22} />
            </button>

            <div>
              <h2>{activePage}</h2>
              <p>Welcome back to NovaMart</p>
            </div>

          </div>

          <div className="topbar-right">

            <div className="search-box">
              <Search size={18} />
              <input placeholder="Search..." />
            </div>

            <button className="icon-button notification">
              <Bell size={21} />
              <span></span>
            </button>

          </div>

        </header>

        {/* PAGE CONTENT */}
        <div className="page-container">

          {/* DASHBOARD */}
          {activePage === "Dashboard" && (
            <>

              <section className="welcome-banner">

                <div>
                  <span>ADMINISTRATION</span>

                  <h1>Welcome to NovaMart 👋</h1>

                  <p>
                    Manage your store, products and orders from one place.
                  </p>
                </div>

                <div className="banner-icon">🛍️</div>

              </section>

              {statsError && (
                <p style={{ color: "red", margin: "12px 0" }}>
                  {statsError}
                </p>
              )}

              {/* STATISTICS */}
              <section className="stats-grid">

                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div className="stat-card" key={stat.title}>

                      <div className="stat-top">

                        <div className="stat-icon">
                          <Icon size={22} />
                        </div>

                        <TrendingUp
                          size={19}
                          className="trend-icon"
                        />

                      </div>

                      <p>{stat.title}</p>

                      <h2>
                        {statsLoading ? "Loading..." : stat.value}
                      </h2>

                      <small>{stat.change}</small>

                    </div>
                  );
                })}

              </section>

              {/* RECENT ORDERS AND QUICK ACTIONS */}
              <section className="dashboard-grid">

                <div className="content-card">

                  <div className="card-heading">

                    <div>
                      <h3>Recent Orders</h3>
                      <p>Your latest customer orders</p>
                    </div>

                    <button onClick={() => setActivePage("Orders")}>
                      View All <ChevronRight size={16} />
                    </button>

                  </div>

                  {statsLoading ? (

                    <div className="empty-state">
                      <p>Loading recent orders...</p>
                    </div>

                  ) : recentOrders.length === 0 ? (

                    <div className="empty-state">
                      <ShoppingCart size={38} />
                      <h3>No orders yet</h3>
                      <p>New customer orders will appear here.</p>
                    </div>

                  ) : (

                    <div style={{ overflowX: "auto" }}>

                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          textAlign: "left",
                        }}
                      >

                        <thead>
                          <tr>
                            <th style={{ padding: "12px" }}>Order ID</th>
                            <th style={{ padding: "12px" }}>Customer</th>
                            <th style={{ padding: "12px" }}>Amount</th>
                            <th style={{ padding: "12px" }}>Status</th>
                            <th style={{ padding: "12px" }}>Date</th>
                          </tr>
                        </thead>

                        <tbody>

                          {recentOrders.map((order) => (

                            <tr key={order.orderId}>

                              <td style={{ padding: "12px" }}>
                                {order.orderId}
                              </td>

                              <td style={{ padding: "12px" }}>
                                {order.customerName}
                              </td>

                              <td style={{ padding: "12px" }}>
                                {formatCurrency(order.total)}
                              </td>

                              <td style={{ padding: "12px" }}>
                                <span
                                  className={`status-badge status-${String(order.status).toLowerCase()}`}
                                >
                                  {order.status}
                                </span>
                              </td>

                              <td style={{ padding: "12px" }}>
                                {formatDate(order.createdAt)}
                              </td>

                            </tr>

                          ))}

                        </tbody>

                      </table>

                    </div>

                  )}

                </div>

                {/* QUICK ACTIONS */}
                <div className="content-card quick-actions">

                  <h3>Quick Actions</h3>
                  <p>Manage your online store</p>

                  <button onClick={() => setActivePage("Products")}>
                    <Package size={19} />
                    Manage Products
                    <ChevronRight size={17} />
                  </button>

                  <button onClick={() => setActivePage("Categories")}>
                    <Tags size={19} />
                    Manage Categories
                    <ChevronRight size={17} />
                  </button>

                  <button onClick={() => setActivePage("Orders")}>
                    <Truck size={19} />
                    View Orders
                    <ChevronRight size={17} />
                  </button>

                  <button onClick={() => setActivePage("Customers")}>
                    <Users size={19} />
                    Manage Customers
                    <ChevronRight size={17} />
                  </button>

                </div>

              </section>

            </>
          )}

          {/* PRODUCTS */}
          {activePage === "Products" && <Products />}

          {/* CATEGORIES */}
          {activePage === "Categories" && <Categories />}

          {/* ORDERS */}
          {activePage === "Orders" && <Orders />}

          {/* CUSTOMERS */}
          {activePage === "Customers" && <Customers />}

          {/* OTHER PAGES */}
          {activePage !== "Dashboard" &&
            activePage !== "Products" &&
            activePage !== "Categories" &&
            activePage !== "Orders" &&
            activePage !== "Customers" && (

              <section className="content-card empty-page">

                <div className="empty-state">
                  <Warehouse size={42} />

                  <h3>{activePage}</h3>

                  <p>
                    This section will be implemented in the next steps.
                  </p>
                </div>

              </section>

            )}

          <footer className="admin-footer">
            © 2026 NovaMart. Admin Dashboard.
          </footer>

        </div>

      </main>

    </div>
  );
}

export default App;
