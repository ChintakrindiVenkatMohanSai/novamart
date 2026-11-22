
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser

from .db import (
    products_collection,
    orders_collection
)


class DashboardStatsView(APIView):

    permission_classes = [IsAdminUser]

    def get(self, request):

        # Total orders
        total_orders = orders_collection.count_documents({})

        # Total products
        total_products = products_collection.count_documents({})

        # Unique customers
        customer_emails = orders_collection.distinct(
            "customer.email"
        )

        total_customers = len([
            email for email in customer_emails if email
        ])

        # Revenue from delivered orders
        delivered_orders = orders_collection.find({
            "status": "Delivered"
        })

        total_revenue = sum(
            float(order.get("total", 0) or 0)
            for order in delivered_orders
        )

        # Latest 5 orders
        recent_orders = orders_collection.find().sort(
            "createdAt", -1
        ).limit(5)

        orders_list = []

        for order in recent_orders:

            customer = order.get("customer", {})
            created_at = order.get("createdAt")

            orders_list.append({
                "orderId": order.get("orderId", ""),
                "customerName": customer.get(
                    "fullName", "Unknown Customer"
                ),
                "total": float(order.get("total", 0) or 0),
                "status": order.get("status", "Pending"),
                "createdAt": (
                    created_at.isoformat()
                    if hasattr(created_at, "isoformat")
                    else str(created_at or "")
                )
            })

        return Response({
            "totalRevenue": total_revenue,
            "totalOrders": total_orders,
            "totalProducts": total_products,
            "totalCustomers": total_customers,
            "recentOrders": orders_list
        })
