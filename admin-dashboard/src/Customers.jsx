
import React, { useEffect, useState } from "react";
import {
  Users,
  Search,
  ShoppingBag,
  IndianRupee,
  Eye,
  X,
} from "lucide-react";

import "./Customers.css";

const API_URL = import.meta.env.VITE_API_URL;

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const response = await fetch(`${API_URL}/customers/`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || data.error || "Unable to load customers."
          );
        }

        setCustomers(data.customers || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadCustomers();
  }, []);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  const filteredCustomers = customers.filter((customer) => {
    const searchText = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(searchText) ||
      customer.email?.toLowerCase().includes(searchText) ||
      customer.phone?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="customers-page">

      <div className="customers-heading">
        <div>
          <h2>Customer Management</h2>
          <p>View and manage your NovaMart customers.</p>
        </div>
      </div>

      <div className="customer-stats">
        <div className="customer-stat-card">
          <Users size={23} />
          <div>
            <p>Total Customers</p>
            <h3>{customers.length}</h3>
          </div>
        </div>

        <div className="customer-stat-card">
          <ShoppingBag size={23} />
          <div>
            <p>Total Customer Orders</p>
            <h3>
              {customers.reduce(
                (total, customer) =>
                  total + Number(customer.totalOrders || 0),
                0
              )}
            </h3>
          </div>
        </div>

        <div className="customer-stat-card">
          <IndianRupee size={23} />
          <div>
            <p>Total Order Value</p>
            <h3>
              {formatCurrency(
                customers.reduce(
                  (total, customer) =>
                    total + Number(customer.totalOrderValue || 0),
                  0
                )
              )}
            </h3>
          </div>
        </div>
      </div>

      <div className="customers-table-card">

        <div className="customers-toolbar">
          <div>
            <h3>All Customers</h3>
            <p>{filteredCustomers.length} customers found</p>
          </div>

          <div className="customers-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="customers-message">
            Loading customers...
          </div>
        ) : error ? (
          <div className="customers-message error">
            {error}
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="customers-message">
            No customers found.
          </div>
        ) : (
          <div className="customers-table-wrapper">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Location</th>
                  <th>Orders</th>
                  <th>Order Value</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.email || customer.phone}>
                    <td>
                      <div className="customer-identity">
                        <div className="customer-avatar">
                          {customer.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>

                        <div>
                          <strong>{customer.name}</strong>
                          <small>{customer.email || "No email"}</small>
                        </div>
                      </div>
                    </td>

                    <td>{customer.phone || "N/A"}</td>

                    <td>
                      {customer.city || "N/A"}
                      {customer.state ? `, ${customer.state}` : ""}
                    </td>

                    <td>{customer.totalOrders}</td>

                    <td>
                      {formatCurrency(customer.totalOrderValue)}
                    </td>

                    <td>
                      <button
                        className="customer-view-button"
                        onClick={() => setSelectedCustomer(customer)}
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {selectedCustomer && (
        <div className="customer-modal-overlay">
          <div className="customer-modal">

            <div className="customer-modal-header">
              <div>
                <h3>Customer Details</h3>
                <p>Customer information and order history</p>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="customer-close-button"
              >
                <X size={21} />
              </button>
            </div>

            <div className="customer-details">
              <p><strong>Name:</strong> {selectedCustomer.name}</p>
              <p><strong>Email:</strong> {selectedCustomer.email || "N/A"}</p>
              <p><strong>Phone:</strong> {selectedCustomer.phone || "N/A"}</p>
              <p><strong>Address:</strong> {selectedCustomer.address || "N/A"}</p>
              <p><strong>City:</strong> {selectedCustomer.city || "N/A"}</p>
              <p><strong>State:</strong> {selectedCustomer.state || "N/A"}</p>
              <p><strong>Pincode:</strong> {selectedCustomer.pincode || "N/A"}</p>
              <p><strong>Total Orders:</strong> {selectedCustomer.totalOrders}</p>
              <p>
                <strong>Total Order Value:</strong>{" "}
                {formatCurrency(selectedCustomer.totalOrderValue)}
              </p>
            </div>

            <h4>Order History</h4>

            <div className="customer-history">
              {selectedCustomer.orders.map((order) => (
                <div className="customer-history-item" key={order.orderId}>
                  <div>
                    <strong>{order.orderId}</strong>
                    <small>
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString("en-IN")
                        : "N/A"}
                    </small>
                  </div>

                  <div>
                    <strong>{formatCurrency(order.total)}</strong>
                    <small>{order.status}</small>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Customers;
