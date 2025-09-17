# gRPC Microservices (Node.js)

A tiny Node.js demo showing two microservices:
- `User Service` (gRPC) serving user data
- `Order Service` (Express/HTTP) that calls the User Service over gRPC to enrich orders

Both services are written in modern Node.js (ES Modules) and share the proto contract `user.proto`.

## Prerequisites
- Node.js >= 18 and npm
- Windows PowerShell (examples use `Invoke-RestMethod` for HTTP checks)
- Optional: [`grpcurl`](https://github.com/fullstorydev/grpcurl) for testing gRPC calls from the CLI

## Install
```powershell
npm install
```

## Project Structure
```
user.proto          # gRPC service contract
user_service.js     # gRPC server exposing user data
order_service.js    # Express server calling gRPC user service
package.json        # Scripts & dependencies
```

## Run
You can run services individually or together. Default ports:
- User Service: `50051`
- Order Service: `3000`

> Note: Scripts use `cross-env` and `concurrently` (already in `devDependencies`).

### Start User Service
- Default port `50051`:
```powershell
npm run serve:user
```
- Alternate port `50052`:
```powershell
npm run serve:user:alt
```
- Minimal (no env override, same as default):
```powershell
npm run start:user
```

### Start Order Service (requires User Service running)
- Pointed at `localhost:50051` and serving on `3000`:
```powershell
npm run serve:order
```
- If you started the user service on `50052`:
```powershell
npm run serve:order:alt
```

### Start Both
- Default combo (user: `50051`, order: `3000`):
```powershell
npm run start:both
```
- Alternate combo (user: `50052`, order: `3000`):
```powershell
npm run start:both:alt
```

## Verify
With services running, check the Order Service. It will fetch the user via gRPC and return a combined payload.

- Known order IDs in demo data: `101` (user `1`), `102` (user `2`).

PowerShell (recommended):
```powershell
Invoke-RestMethod "http://localhost:3000/orders/101" | ConvertTo-Json -Depth 5
```
Expected (example):
```json
{
  "order_id": "101",
  "product": "Laptop",
  "user": {
    "user_id": "1",
    "name": "Alice",
    "email": "alice@example.com"
  }
}
```

PowerShell note: `curl` is an alias to `Invoke-WebRequest` and may behave differently from curl on Linux/Unix. Prefer `Invoke-RestMethod` as shown above.

## gRPC Testing (optional)
Using `grpcurl`:
```powershell
# List services
grpcurl -plaintext localhost:50051 list

# List methods on UserService
grpcurl -plaintext localhost:50051 list user.UserService

# Call GetUser
grpcurl -plaintext -d '{"user_id":"1"}' localhost:50051 user.UserService/GetUser
```

## Configuration
These environment variables are supported (already wired via scripts):
- `USER_SERVICE_HOST` (default: `localhost`) – where the Order Service finds the User Service
- `USER_SERVICE_PORT` (default: `50051`) – gRPC port for the User Service
- `ORDER_SERVICE_PORT` (default: `3000`) – HTTP port for the Order Service

## Protocol (user.proto)
```proto
syntax = "proto3";

package user;

service UserService {
  rpc GetUser (GetUserRequest) returns (GetUserResponse);
}

message GetUserRequest {
  string user_id = 1;
}

message GetUserResponse {
  string user_id = 1;
  string name = 2;
  string email = 3;
}
```

## Troubleshooting
- npm script fails immediately (exit code 1)
  - Ensure dependencies are installed: `npm install`
  - Check Node.js version: `node -v` (use >= 18)
  - Port already in use: change ports via the provided `serve:*` scripts or set env vars
  - Import/ESM errors: this project uses ES Modules (`"type": "module"`); run scripts via `npm run ...` or use Node >= 18

- Order Service can’t reach User Service
  - Confirm User Service is running and on the expected port
  - If you used `serve:user:alt` (port `50052`), start Order Service with `serve:order:alt`

## License
ISC
