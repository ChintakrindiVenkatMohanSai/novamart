
from datetime import datetime

from bson import ObjectId
from bson.errors import InvalidId

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .db import users_collection, orders_collection


class CustomerOrderHistoryView(APIView):

    def get(self, request):
        customer_id = request.session.get("customer_id")

        if not customer_id:
            return Response(
                {"error": "Please log in to view your orders."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            customer = users_collection.find_one({
                "_id": ObjectId(customer_id),
                "accountType": "customer"
            })
        except (InvalidId, TypeError):
            customer = None

        if not customer:
            request.session.pop("customer_id", None)
            return Response(
                {"error": "Customer account not found. Please log in again."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        email = customer.get("email", "").strip().lower()

        orders = orders_collection.find({
            "$or": [
                {"customerId": str(customer["_id"])},
                {"customer.email": email}
            ]
        }).sort("createdAt", -1)

        order_list = []

        for order in orders:
            order["_id"] = str(order["_id"])

            if isinstance(order.get("createdAt"), datetime):
                order["createdAt"] = order["createdAt"].isoformat()

            order_list.append(order)

        return Response({
            "customer": {
                "id": str(customer["_id"]),
                "fullName": customer.get("fullName", ""),
                "email": customer.get("email", ""),
                "mobile": customer.get("mobile", "")
            },
            "totalOrders": len(order_list),
            "orders": order_list
        }, status=status.HTTP_200_OK)

    def post(self, request, order_id):
        customer_id = request.session.get("customer_id")

        if not customer_id:
            return Response(
                {"error": "Please log in to cancel an order."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            customer = users_collection.find_one({
                "_id": ObjectId(customer_id),
                "accountType": "customer"
            })
        except (InvalidId, TypeError):
            customer = None

        if not customer:
            request.session.pop("customer_id", None)
            return Response(
                {"error": "Customer account not found. Please log in again."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        email = customer.get("email", "").strip().lower()

        ownership_filter = {
            "$or": [
                {"customerId": str(customer["_id"])},
                {"customer.email": email}
            ]
        }

        order_conditions = [
            {"orderId": order_id}
        ]

        try:
            order_conditions.append({"_id": ObjectId(order_id)})
        except (InvalidId, TypeError):
            pass

        order_filter = {
            "$and": [
                ownership_filter,
                {"$or": order_conditions}
            ]
        }

        order = orders_collection.find_one(order_filter)

        if not order:
            return Response(
                {"error": "Order not found in your account."},
                status=status.HTTP_404_NOT_FOUND
            )

        current_status = order.get("status", "")

        if current_status not in ["Pending", "Confirmed"]:
            return Response(
                {
                    "error": (
                        "This order cannot be cancelled because "
                        "it is already " + current_status + "."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        result = orders_collection.update_one(
            {
                "_id": order["_id"],
                "status": {"$in": ["Pending", "Confirmed"]}
            },
            {
                "$set": {
                    "status": "Cancelled",
                    "cancelledAt": datetime.utcnow()
                }
            }
        )

        if result.modified_count == 0:
            return Response(
                {"error": "Order status changed. Please refresh your orders."},
                status=status.HTTP_409_CONFLICT
            )

        return Response(
            {
                "message": "Your order has been cancelled successfully.",
                "orderId": order.get("orderId", str(order["_id"])),
                "status": "Cancelled"
            },
            status=status.HTTP_200_OK
        )
