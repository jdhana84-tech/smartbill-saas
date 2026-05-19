# SmartBill Enterprise SaaS

A modern enterprise-grade multi-tenant SaaS billing and subscription management platform with secure role-based access control (RBAC), real-time analytics, organization management, invoice generation, and support ticket management.

---

## 🚀 Project Overview

SmartBill Enterprise SaaS is a full-stack enterprise billing portal designed to simulate a real-world SaaS product architecture similar to Stripe, Salesforce, and Zoho.

The platform supports multiple user roles with protected dashboards, dynamic analytics, organization management, subscription workflows, and enterprise-level authentication.

This project was built as an internship-level production-style SaaS platform focusing on:

* Secure authentication
* Enterprise RBAC
* Multi-tenant architecture
* Real database-driven analytics
* Modern SaaS UI/UX
* Responsive dashboards
* Real support ticket workflows

---

# ✨ Features

## 🔐 Authentication & Authorization

* JWT Authentication
* Secure password hashing with bcrypt
* Role-Based Access Control (RBAC)
* Protected routes
* Secure middleware validation
* Role-based dashboard redirection

---

## 👑 Roles Supported

### Super Admin

* Manage organizations
* Manage admins
* Platform-wide analytics
* User management
* Audit logs
* Subscription monitoring
* Revenue monitoring

### Admin

* Manage organization users
* Create/edit plans
* Manage invoices
* Manage subscriptions
* View analytics
* Invite staff members

### Staff

* Handle support tickets
* View subscriptions
* Customer assistance
* Read-only analytics
* Invoice support

### Customer

* Subscribe to plans
* View invoices
* Manage subscriptions
* Access billing history
* Create support tickets

---

# 🏢 Multi-Tenant SaaS Architecture

The platform supports multiple organizations under a single SaaS environment.

Each organization can have:

* Organization admins
* Staff members
* Customers
* Independent subscriptions
* Separate analytics
* User management

---

# 📊 Real Analytics System

All analytics are powered using real MongoDB data.

## Analytics Included

* Total Revenue
* Monthly Revenue
* Active Users
* Active Subscriptions
* Pending Invoices
* User Growth
* Revenue Trends
* Subscription Distribution
* Plan Popularity

## Tech Used

* MongoDB Aggregation
* Recharts / Chart.js
* Dynamic APIs

---

# 🎫 Support Ticket System

A real database-driven support management system.

## Features

* Create support tickets
* Ticket chat/reply system
* Priority management
* Status tracking
* Staff assignment
* Admin escalation
* Real-time support workflow

---

# 💳 Billing & Subscription System

## Features

* Subscription plans
* Billing history
* Invoice generation
* Invoice tracking
* Plan upgrades/downgrades
* Revenue analytics

---

# 🔔 Notification System

Notifications generated for:

* User creation
* Invoice generation
* Ticket updates
* Subscription activation
* Role changes
* Organization updates

---

# 🎨 Modern SaaS UI

## Design Features

* Premium dark SaaS dashboard
* Glassmorphism UI
* Glow effects
* Framer Motion animations
* Responsive design
* Modern charts
* Dynamic sidebar
* Mobile-first layouts

---

# 📱 Fully Responsive

Optimized for:

* Desktop
* Tablet
* Mobile devices

Includes:

* Responsive tables
* Mobile navigation drawer
* Adaptive charts
* Dynamic layouts

---

# 🛠️ Tech Stack

## Frontend

* React.js
* TypeScript
* Tailwind CSS
* Framer Motion
* Recharts
* Axios

## Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT Authentication
* bcrypt

## Database

* MongoDB Atlas

---

# 📂 Project Structure

```bash
smartbill-enterprise-saas/
│
├── client/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── hooks/
│   └── services/
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── utils/
│
├── .env
├── package.json
└── server.ts
```

---

# ⚙️ Environment Variables

Create a `.env` file:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

---

# 🚀 Installation

## 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/smartbill-enterprise-saas.git
```

## 2️⃣ Navigate to Project

```bash
cd smartbill-enterprise-saas
```

## 3️⃣ Install Dependencies

```bash
npm install
```

## 4️⃣ Configure Environment Variables

Create:

```bash
.env
```

Add:

```env
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
```

## 5️⃣ Start Development Server

```bash
npm run dev
```

---

# 🔐 Demo Login Credentials

## Super Admin

Email: [owner@smartbill.com](mailto:owner@smartbill.com)

## Admin

Email: [admin@smartbill.com](mailto:admin@smartbill.com)

## Staff

Email: [staff@smartbill.com](mailto:staff@smartbill.com)

## Customer

Email: [customer@smartbill.com](mailto:customer@smartbill.com)

---

# 🔒 Security Features

* JWT token authentication
* Secure password hashing
* Protected API routes
* RBAC middleware
* Role validation
* Secure organization management
* Unauthorized access prevention

---

# 📈 Future Enhancements

* Real payment gateway integration
* Email verification
* Real-time socket notifications
* AI analytics assistant
* Advanced audit logging
* Team collaboration features
* File attachments in tickets
* API rate limiting

---

# 🎯 Learning Outcomes

This project demonstrates:

* Enterprise SaaS architecture
* Multi-role RBAC systems
* Full-stack MERN development
* MongoDB aggregation pipelines
* Secure authentication systems
* Scalable backend architecture
* Modern frontend engineering
* Real-world SaaS workflows

---

# 👨‍💻 Author

Developed as an enterprise internship project for learning scalable SaaS application development.

---

# 📄 License

This project is for educational and internship demonstration purposes.
