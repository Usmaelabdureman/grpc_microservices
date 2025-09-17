import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";
import express from "express";

const app = express();
const packageDef = protoLoader.loadSync("./user.proto", {
  keepCase: true
});
const grpcObject = grpc.loadPackageDefinition(packageDef);
const userPackage = grpcObject.user;

// Create gRPC client to talk to User Service
const USER_SERVICE_HOST = process.env.USER_SERVICE_HOST || "localhost";
const USER_SERVICE_PORT = process.env.USER_SERVICE_PORT || "50051";
const client = new userPackage.UserService(
  `${USER_SERVICE_HOST}:${USER_SERVICE_PORT}`,
  grpc.credentials.createInsecure()
);

// Dummy order data
const orders = [
  { order_id: "101", user_id: "1", product: "Laptop" },
  { order_id: "102", user_id: "2", product: "Phone" }
];

app.get("/orders/:orderId", (req, res) => {
  const order = orders.find(o => o.order_id === req.params.orderId);
  if (!order) return res.status(404).json({ error: "Order not found" });

  // Call gRPC User Service
  client.getUser({ user_id: order.user_id }, (err, user) => {
    if (err) {
      // Map gRPC errors to HTTP responses
      const code = err.code;
      const details = err.details || err.message || "Unknown error";
      if (code === grpc.status.NOT_FOUND) {
        return res.status(404).json({ error: "User not found", details });
      }
      return res.status(502).json({ error: "User service error", details });
    }

    res.json({
      order_id: order.order_id,
      product: order.product,
      user
    });
  });
});

const ORDER_PORT = process.env.ORDER_SERVICE_PORT || process.env.PORT || 3000;
app.listen(ORDER_PORT, () => {
  console.log(`✅ Order Service running on port ${ORDER_PORT} (User Service at ${USER_SERVICE_HOST}:${USER_SERVICE_PORT})`);
});
