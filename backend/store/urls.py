
from django.urls import path

from .dashboard import DashboardStatsView
from .customers import CustomerListView

from .customer_auth import (
    customer_register_view,
    customer_login_view,
    customer_logout_view,
    customer_status_view,
    customer_profile_update_view,
)

from .customer_orders import CustomerOrderHistoryView

from .views import (
    AuthTestView,
    ProductListCreateView,
    ProductDetailView,
    CategoryListView,
    CategoryDetailView,
    OrderListCreateView,
)

from .order_status import OrderStatusUpdateView

from .auth import (
    csrf_token_view,
    login_view,
    logout_view,
    auth_status_view,
)

urlpatterns = [
    # Admin Authentication
    path("auth/csrf/", csrf_token_view, name="csrf-token"),
    path("auth/login/", login_view, name="admin-login"),
    path("auth/logout/", logout_view, name="admin-logout"),
    path("auth/status/", auth_status_view, name="auth-status"),
    path("auth/test/", AuthTestView.as_view(), name="auth-test"),

    # Customer Authentication
    path("auth/register/", customer_register_view, name="customer-register"),
    path("auth/customer-login/", customer_login_view, name="customer-login"),
    path("auth/customer-logout/", customer_logout_view, name="customer-logout"),
    path("auth/customer-status/", customer_status_view, name="customer-status"),

    # Customer Profile Update
    path(
        "auth/customer-profile-update/",
        customer_profile_update_view,
        name="customer-profile-update"
    ),

    # Products
    path(
        "products/",
        ProductListCreateView.as_view(),
        name="product-list"
    ),
    path(
        "products/<str:product_id>/",
        ProductDetailView.as_view(),
        name="product-detail"
    ),

    # Categories
    path(
        "categories/",
        CategoryListView.as_view(),
        name="category-list"
    ),
    path(
        "categories/<str:category_id>/",
        CategoryDetailView.as_view(),
        name="category-detail"
    ),

    # Admin Customers
    path(
        "customers/",
        CustomerListView.as_view(),
        name="customer-list"
    ),

    # Dashboard
    path(
        "dashboard/stats/",
        DashboardStatsView.as_view(),
        name="dashboard-stats"
    ),

    # Admin Orders
    path(
        "orders/",
        OrderListCreateView.as_view(),
        name="order-list-create"
    ),
    path(
        "orders/<str:order_id>/status/",
        OrderStatusUpdateView.as_view(),
        name="order-status-update"
    ),

    # Customer Order History
    path(
        "customer/orders/",
        CustomerOrderHistoryView.as_view(),
        name="customer-order-history"
    ),

    # Customer Order Cancellation
    path(
        "customer/orders/<str:order_id>/cancel/",
        CustomerOrderHistoryView.as_view(),
        name="customer-order-cancel"
    ),
]
