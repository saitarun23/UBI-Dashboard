import React from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";

import "./RecentOrders.css";

const orders = [
  {
    id: "ORD-1001",
    customer: "ABC Foods",
    product: "Printed Pouch",
    quantity: "5000 pcs",
    status: "Completed",
  },

  {
    id: "ORD-1002",
    customer: "Nest Foods",
    product: "Coffee Packaging",
    quantity: "8000 pcs",
    status: "Production",
  },

  {
    id: "ORD-1003",
    customer: "ITC Limited",
    product: "Flexible Film",
    quantity: "12000 pcs",
    status: "Pending",
  },

  {
    id: "ORD-1004",
    customer: "Britannia",
    product: "Wrapper Film",
    quantity: "6500 pcs",
    status: "Completed",
  },
];

function RecentOrders() {
  const statusColor = (status) => {
    if (status === "Completed") return "completed";

    if (status === "Production") return "production";

    return "pending";
  };

  return (
    <div className="order-card">
      <h3>Recent Orders</h3>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order ID</TableCell>

              <TableCell>Customer</TableCell>

              <TableCell>Product</TableCell>

              <TableCell>Quantity</TableCell>

              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{order.id}</TableCell>

                <TableCell>{order.customer}</TableCell>

                <TableCell>{order.product}</TableCell>

                <TableCell>{order.quantity}</TableCell>

                <TableCell>
                  <span className={statusColor(order.status)}>
                    {order.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}

export default RecentOrders;
