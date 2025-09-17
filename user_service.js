import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

const packageDef = protoLoader.loadSync("./user.proto", {
  keepCase: true
});
const grpcObject = grpc.loadPackageDefinition(packageDef);
const userPackage = grpcObject.user;

// Simple in-memory user data
const users = {
  "1": { user_id: "1", name: "Alice", email: "alice@example.com" },
  "2": { user_id: "2", name: "Bob", email: "bob@example.com" }
};

function getUser(call, callback) {
  const user = users[call.request.user_id];
  if (user) {
    callback(null, user);
  } else {
    callback({
      code: grpc.status.NOT_FOUND,
      details: "User not found"
    });
  }
}

const server = new grpc.Server();
const PORT = process.env.USER_SERVICE_PORT || process.env.PORT || "50051";
// Method names must be lowerCamelCase as per gRPC-js
server.addService(userPackage.UserService.service, { getUser });

server.bindAsync(
  `0.0.0.0:${PORT}`,
  grpc.ServerCredentials.createInsecure(),
  (err, port) => {
    if (err) throw err;
    console.log(`✅ User Service running on port ${port}`);
    server.start();
  }
);
