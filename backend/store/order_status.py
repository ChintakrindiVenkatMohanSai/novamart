
from datetime import datetime, timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from rest_framework import status

from .db import orders_collection


class OrderStatusUpdateView(APIView):

    permission_classes = [IsAdminUser]

    ALLOWED_STATUSES = [
        "Pending",
        "Confirmed",
        "Shipped",
        "Delivered",
        "Cancelled"
    ]

    def patch(self, request, order_id):

        new_status = request.data.get("status")

        if not new_status:
            return Response(
                {"error": "Order status is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if new_status not in self.ALLOWED_STATUSES:
            return Response(
                {"error": "Invalid order status."},
                status=status.HTTP_400_BAD_REQUEST
            )

        result = orders_collection.update_one(
            {"orderId": order_id},
            {
                "$set": {
                    "status": new_status,
                    "updatedAt": datetime.now(timezone.utc)
                }
            }
        )

        if result.matched_count == 0:
            return Response(
                {"error": "Order not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response(
            {
                "message": "Order status updated successfully.",
                "orderId": order_id,
                "status": new_status
            },
            status=status.HTTP_200_OK
        )
