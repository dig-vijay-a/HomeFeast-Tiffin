# HomeFeast 🍽️

HomeFeast is a comprehensive, full-stack food delivery and subscription platform built for the **Unified Mentor Internship (Project 2)**. It connects home cooks with hungry customers, facilitated by delivery drivers, all overseen by a centralized admin dashboard.

## 🚀 Features

The platform features a robust, role-based architecture with four distinct user types, each with their own secure, dynamic dashboard:

### 1. Customers 🧑‍🤝‍🧑
- **Discover:** Browse verified cooks and their active menus.
- **Order & Subscribe:** Place one-off orders or subscribe to Daily, Weekly, or Monthly meal plans.
- **Review:** Leave ratings and reviews for cooks after receiving orders.
- **Dashboard:** Track active orders, subscriptions, and profile settings.

### 2. Cooks 👨‍🍳
- **Menu Management:** Dynamically add, edit, or remove dishes (Veg, Non-Veg, Vegan).
- **Order Fulfillment:** Receive real-time orders, accept/reject them, and mark them as "Ready for Pickup".
- **Business Control:** Set custom prices for daily, weekly, and monthly subscription plans.
- **Analytics:** View total revenue, completed orders, and customer reviews.
- **Profile:** Customize business name, delivery timings, service areas, and cover image.

### 3. Drivers 🛵
- **Delivery Management:** View available orders that are ready for pickup.
- **Status Updates:** Mark orders as "Out for Delivery" and ultimately "Delivered".
- **Earnings:** Track completed deliveries and associated earnings.

### 4. Administrators 🛡️
- **Platform Oversight:** View platform-wide statistics.
- **User Management:** View all registered users across all roles and remove malicious or inactive accounts securely.
- **Approval System:** Verify cook profiles before they appear on the public platform.

## 🛠️ Technology Stack

### Frontend (Client-Side)
- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS (Custom themes, responsive design, micro-animations)
- **State Management:** React Hooks (`useState`, `useEffect`) & Context API
- **Routing:** Next.js Navigation with secure, role-based auto-redirects.

### Backend (Server-Side)
- **Environment:** Node.js runtime
- **Framework:** Express.js REST API
- **Database:** MongoDB via Mongoose ODM
- **Authentication:** JSON Web Tokens (JWT) & bcryptjs for secure password hashing
- **Security:** Helmet, Express Rate Limiter, CORS protection
- **File Uploads:** Multer for local image storage

## ⚙️ Installation & Setup

1. **Clone the repository** (or download the source).
2. **Setup Backend:**
   ```bash
   cd backend
   npm install
   ```
   - Create a `.env` file in the `backend` directory with:
     ```env
     PORT=5000
     MONGO_URI=your_mongodb_connection_string
     JWT_SECRET=your_super_secret_key
     ```
   - *Optional:* Run `npm run seed` to populate the database with mock data.
   - Run the server: `npm run dev`

3. **Setup Frontend:**
   ```bash
   cd ../frontend
   npm install
   ```
   - Run the client: `npm run dev`
   - Access the platform at `http://localhost:3000`

## 📊 Platform Statistics
The platform dynamically calculates live statistics—such as the total number of happy customers, verified cooks, and the global average rating—which are displayed on the landing and login pages.

---
*Developed by Digvijay for the Unified Mentor Internship Program.*
