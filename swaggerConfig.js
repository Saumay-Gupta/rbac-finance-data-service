import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "RBAC Finance Data Service API",
    version: "1.0.0",
    description:
      "Backend API for finance data processing with Role-Based Access Control (RBAC). Supports user management, financial record CRUD, dashboard analytics, and JWT authentication.",
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Local development server",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Enter your JWT token obtained from /auth/login",
      },
    },
    schemas: {
      User: {
        type: "object",
        properties: {
          _id: { type: "string", example: "665f1a2b3c4d5e6f7a8b9c0d" },
          userId: { type: "string", example: "admin01" },
          role: {
            type: "string",
            enum: ["Viewer", "Analyst", "Admin"],
            example: "Admin",
          },
          status: {
            type: "string",
            enum: ["Active", "Inactive"],
            example: "Active",
          },
          createdAt: {
            type: "string",
            format: "date-time",
            example: "2026-03-15T10:30:00.000Z",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            example: "2026-03-15T10:30:00.000Z",
          },
        },
      },
      Record: {
        type: "object",
        properties: {
          _id: { type: "string", example: "665f1a2b3c4d5e6f7a8b9c0d" },
          user: { type: "string", example: "665f1a2b3c4d5e6f7a8b9c0d" },
          amount: { type: "number", example: 5000 },
          amountType: {
            type: "string",
            enum: ["income", "expense"],
            example: "expense",
          },
          category: { type: "string", example: "Food" },
          date: {
            type: "string",
            format: "date",
            example: "2026-03-15",
          },
          description: {
            type: "string",
            example: "Grocery shopping at supermarket",
          },
          createdAt: {
            type: "string",
            format: "date-time",
            example: "2026-03-15T10:30:00.000Z",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            example: "2026-03-15T10:30:00.000Z",
          },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Error description" },
          error: { type: "string", example: "Technical error details" },
        },
      },
    },
  },
  paths: {
    // ─── AUTH ───────────────────────────────────────────────
    "/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Login and get JWT token",
        description:
          "Authenticates a user with userId and password. Returns a JWT token for accessing protected routes. Inactive users are blocked with 403.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["userId", "password"],
                properties: {
                  userId: { type: "string", example: "admin01" },
                  password: { type: "string", example: "securePassword123" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Login successful",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "Login successful",
                    },
                    token: {
                      type: "string",
                      example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                    },
                    user: {
                      type: "object",
                      properties: {
                        userId: { type: "string", example: "admin01" },
                        role: { type: "string", example: "Admin" },
                      },
                    },
                  },
                },
              },
            },
          },
          400: {
            description: "Missing userId or password",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "userId and password are required",
                    },
                  },
                },
              },
            },
          },
          401: {
            description: "Invalid credentials",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "Invalid credentials",
                    },
                  },
                },
              },
            },
          },
          403: {
            description: "Account is inactive",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "Account is inactive. Contact admin.",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ─── USER MANAGEMENT ───────────────────────────────────
    "/user": {
      get: {
        tags: ["User Management"],
        summary: "Get all active users",
        description: "Returns a list of all users with Active status. **Access:** Analyst, Admin",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Users fetched successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "Users fetched successfully",
                    },
                    users: {
                      type: "array",
                      items: { $ref: "#/components/schemas/User" },
                    },
                  },
                },
              },
            },
          },
          401: {
            description: "Unauthorized — missing or invalid token",
          },
          403: {
            description: "Forbidden — insufficient role",
          },
        },
      },
      post: {
        tags: ["User Management"],
        summary: "Create a new user",
        description:
          "Creates a new user with the specified role and status. Password is automatically hashed with bcrypt. **Access:** Admin only",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["userId", "password", "role", "status"],
                properties: {
                  userId: { type: "string", example: "newuser01" },
                  password: { type: "string", example: "password123" },
                  role: {
                    type: "string",
                    enum: ["Viewer", "Analyst", "Admin"],
                    example: "Viewer",
                  },
                  status: {
                    type: "string",
                    enum: ["Active", "Inactive"],
                    example: "Active",
                  },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "User created successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string", example: "User Created" },
                  },
                },
              },
            },
          },
          409: {
            description: "User already exists",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "User Already Exist",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/user/roles/{id}": {
      put: {
        tags: ["User Management"],
        summary: "Update user role",
        description:
          "Updates the role of a specific user. Only accepts valid roles: Viewer, Analyst, Admin. **Access:** Admin only",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "MongoDB ObjectId of the user",
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["role"],
                properties: {
                  role: {
                    type: "string",
                    enum: ["Viewer", "Analyst", "Admin"],
                    example: "Analyst",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "User role updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "User role updated successfully",
                    },
                    user: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          400: {
            description: "Invalid role value",
          },
          404: {
            description: "User not found",
          },
        },
      },
    },
    "/user/status/{id}": {
      put: {
        tags: ["User Management"],
        summary: "Update user status",
        description:
          "Updates the status of a specific user to Active or Inactive. **Access:** Admin only",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "MongoDB ObjectId of the user",
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                properties: {
                  status: {
                    type: "string",
                    enum: ["Active", "Inactive"],
                    example: "Inactive",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "User status updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "User status updated successfully",
                    },
                    user: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          400: {
            description: "Invalid status value",
          },
          404: {
            description: "User not found",
          },
        },
      },
    },

    // ─── RECORD MANAGEMENT ─────────────────────────────────
    "/record": {
      get: {
        tags: ["Record Management"],
        summary: "Get all records (with optional filters)",
        description:
          "Returns all financial records for the authenticated user. Supports filtering by type, category, and date via query parameters. **Access:** Analyst, Admin",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "type",
            in: "query",
            description: "Filter by amount type",
            schema: { type: "string", enum: ["income", "expense"] },
          },
          {
            name: "category",
            in: "query",
            description: "Filter by category name",
            schema: { type: "string", example: "Food" },
          },
          {
            name: "date",
            in: "query",
            description: "Filter by exact date",
            schema: { type: "string", format: "date", example: "2026-03-15" },
          },
        ],
        responses: {
          200: {
            description: "Records fetched successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "Records fetched Successfully",
                    },
                    records: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Record" },
                    },
                  },
                },
              },
            },
          },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" },
        },
      },
      post: {
        tags: ["Record Management"],
        summary: "Create a new financial record",
        description:
          "Creates a new income or expense record for the authenticated user. **Access:** Admin only",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "amount",
                  "amountType",
                  "category",
                  "date",
                  "description",
                ],
                properties: {
                  amount: { type: "number", example: 2500 },
                  amountType: {
                    type: "string",
                    enum: ["income", "expense"],
                    example: "expense",
                  },
                  category: { type: "string", example: "Transport" },
                  date: {
                    type: "string",
                    format: "date",
                    example: "2026-03-20",
                  },
                  description: {
                    type: "string",
                    example: "Cab fare to office",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Record created successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "Record Created Successfully",
                    },
                  },
                },
              },
            },
          },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" },
          500: { description: "Server error" },
        },
      },
    },
    "/record/update/{id}": {
      put: {
        tags: ["Record Management"],
        summary: "Update a financial record",
        description:
          "Updates an existing financial record by its ID. **Access:** Admin only",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "MongoDB ObjectId of the record",
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  amount: { type: "number", example: 3000 },
                  amountType: {
                    type: "string",
                    enum: ["income", "expense"],
                    example: "expense",
                  },
                  category: { type: "string", example: "Food" },
                  date: {
                    type: "string",
                    format: "date",
                    example: "2026-03-22",
                  },
                  description: { type: "string", example: "Updated description" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Record updated",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string", example: "Record Updated" },
                  },
                },
              },
            },
          },
          404: { description: "Record not found" },
          500: { description: "Server error" },
        },
      },
    },
    "/record/delete/{id}": {
      put: {
        tags: ["Record Management"],
        summary: "Delete a financial record",
        description:
          "Deletes a financial record by its ID. **Access:** Admin only",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "MongoDB ObjectId of the record",
            schema: { type: "string" },
          },
        ],
        responses: {
          200: {
            description: "Record deleted",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string", example: "Record Deleted" },
                  },
                },
              },
            },
          },
          404: { description: "Record not found" },
          500: { description: "Server error" },
        },
      },
    },

    // ─── DASHBOARD ─────────────────────────────────────────
    "/dashboard/summary": {
      get: {
        tags: ["Dashboard"],
        summary: "Get financial summary",
        description:
          "Returns total income, total expenses, and net balance for the authenticated user. Uses MongoDB aggregation pipeline. **Access:** Viewer, Analyst, Admin",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Dashboard summary",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    totalIncome: { type: "number", example: 50000 },
                    totalExpense: { type: "number", example: 32000 },
                    netBalance: { type: "number", example: 18000 },
                  },
                },
              },
            },
          },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" },
        },
      },
    },
    "/dashboard/category": {
      get: {
        tags: ["Dashboard"],
        summary: "Get category-wise totals",
        description:
          "Returns the total amount grouped by category for the authenticated user. **Access:** Viewer, Analyst, Admin",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Category summary",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      _id: { type: "string", example: "Food" },
                      total: { type: "number", example: 12000 },
                    },
                  },
                },
              },
            },
          },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" },
        },
      },
    },
    "/dashboard/recent": {
      get: {
        tags: ["Dashboard"],
        summary: "Get recent activity",
        description:
          "Returns the 5 most recent financial records sorted by date (newest first) for the authenticated user. **Access:** Viewer, Analyst, Admin",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Recent records",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Record" },
                },
              },
            },
          },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" },
        },
      },
    },
  },
};

const swaggerSpec = swaggerJsdoc({
  swaggerDefinition,
  apis: [],
});

export { swaggerUi, swaggerSpec };
