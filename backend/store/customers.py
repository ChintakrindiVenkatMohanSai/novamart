
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser

from .db import orders_collection, users_collection


class CustomerListView(APIView):

    permission_classes = [IsAdminUser]

    def get(self, request):

        customers = {}

        # First: Get all registered customer accounts.
        registered_users = users_collection.find({
            "accountType": "customer"
        })

        for user in registered_users:
            email = user.get("email", "").strip().lower()

            if not email:
                continue

            customers[email] = {
                "name": user.get("fullName", "Unknown Customer"),
                "email": user.get("email", ""),
                "phone": user.get("mobile", ""),
                "address": "",
                "city": "",
                "state": "",
                "pincode": "",
                "totalOrders": 0,
                "totalOrderValue": 0,
                "orders": []
            }

        # Second: Merge customers who have placed orders.
        orders = orders_collection.find().sort("createdAt", -1)

        for order in orders:

            customer = order.get("customer", {})

            email = customer.get("email", "").strip().lower()
            phone = customer.get("phone", "").strip()

            customer_key = email or phone

            if not customer_key:
                continue

            if customer_key not in customers:
                customers[customer_key] = {
                    "name": customer.get("fullName", "Unknown Customer"),
                    "email": customer.get("email", ""),
                    "phone": phone,
                    "address": customer.get("address", ""),
                    "city": customer.get("city", ""),
                    "state": customer.get("state", ""),
                    "pincode": customer.get("pincode", ""),
                    "totalOrders": 0,
                    "totalOrderValue": 0,
                    "orders": []
                }

            customer_data = customers[customer_key]

            # Update customer details from their order.
            if customer.get("fullName"):
                customer_data["name"] = customer["fullName"]

            if phone:
                customer_data["phone"] = phone

            for field in ["address", "city", "state", "pincode"]:
                if customer.get(field):
                    customer_data[field] = customer[field]

            customer_data["totalOrders"] += 1

            if order.get("status") != "Cancelled":
                customer_data["totalOrderValue"] += float(
                    order.get("total", 0) or 0
                )

            created_at = order.get("createdAt")

            customer_data["orders"].append({
                "orderId": order.get("orderId", ""),
                "total": float(order.get("total", 0) or 0),
                "status": order.get("status", "Pending"),
                "createdAt": (
                    created_at.isoformat()
                    if hasattr(created_at, "isoformat")
                    else str(created_at or "")
                )
            })

        customer_list = list(customers.values())

        return Response({
            "totalCustomers": len(customer_list),
            "customers": customer_list
        })
