# Project Report: HomeFeast Platform

**Prepared By:** Digvijay  
**Program:** Unified Mentor Internship (Project 2)  
**Date:** July 2026

---

## 1. Executive Summary
**HomeFeast** is a comprehensive, full-stack web application designed to bridge the gap between talented home cooks and customers looking for authentic, hygienic, and affordable home-cooked meals. The platform facilitates one-off food orders as well as structured subscription meal plans, backed by an end-to-end delivery management system.

## 2. Problem Statement
Many individuals seek healthy, home-cooked meals but lack the time to cook, while many skilled home cooks lack a platform to monetize their culinary skills. Existing food delivery apps focus heavily on commercial restaurants, which are often expensive and lack the "home-cooked" appeal. 

## 3. Proposed Solution
HomeFeast solves this by providing a multi-role digital ecosystem:
- Empowering **Cooks** to build verified public profiles, set up menus, and offer customized subscription plans (Daily, Weekly, Monthly).
- Allowing **Customers** to discover local cooks, place orders, subscribe to meal plans, and leave transparent reviews.
- Enabling **Drivers** to efficiently track and manage real-time food deliveries.
- Equipping **Administrators** with the tools to oversee platform activity, verify cooks, and manage user accounts securely.

## 4. System Architecture & Technology Stack
The project was developed using a modern, scalable JavaScript stack (MERN-inspired but utilizing Next.js for SSR and routing).

### Frontend (Client-Side)
- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS (Custom color tokens, micro-animations, responsive grid layouts)
- **State Management:** React Context API & React Hooks (`useState`, `useEffect`)
- **Key Features:** Role-based dynamic routing, instant UI updates, client-side caching.

### Backend (Server-Side)
- **Runtime:** Node.js
- **Framework:** Express.js REST API
- **Database:** MongoDB (using Mongoose ODM for schemas and relationships)
- **Authentication:** JSON Web Tokens (JWT) for stateless sessions.
- **Security:** bcryptjs (password hashing), Helmet (HTTP headers), Express Rate Limit (DDoS protection), CORS.

## 5. Core Features Implemented

### 5.1 Role-Based Dashboards
The system strictly segregates functionality based on user roles (`Admin`, `Cook`, `Driver`, `Customer`). Users are automatically redirected to their respective dashboards upon login, preventing unauthorized access.

### 5.2 Dynamic Platform Statistics
A custom backend endpoint aggregates live data (total customers, total verified cooks, global average rating) and dynamically displays these metrics on the public landing and login pages.

### 5.3 Subscription Management System
Cooks can navigate to their "Profile Settings" to define custom prices for Daily Trials, Weekly Plans, and Monthly Plans. These configurations dynamically update the pricing cards visible to customers during the checkout process.

### 5.4 Order & Delivery Lifecycle
1. Customer places an order/subscription.
2. Cook receives a "Pending" order and can Accept/Reject it.
3. Cook prepares the food and updates the status to "Ready for Pickup".
4. Driver claims the delivery and marks it "Out for Delivery" and finally "Delivered".

### 5.5 Administrative Control
Admins have a dedicated interface to view all registered users and safely remove malicious or inactive accounts. Profile approvals for cooks are also handled by admins to maintain food hygiene standards.

## 6. Challenges & Learnings
- **State Management & Hydration:** Managing authentication state across server components and client components in Next.js required implementing custom `useEffect` hooks and leveraging `localStorage` synchronously.
- **Database Hooks:** Encountered and resolved a critical issue where Mongoose `pre('save')` hooks were double-hashing passwords during user profile updates.
- **Data Optimization:** Refactored the frontend to fetch specific user profiles via targeted API endpoints instead of downloading the entire user collection, significantly improving load times and reducing bandwidth.

## 7. Future Enhancements (Production Readiness)
While the platform is functionally complete for the internship scope, moving it to a commercial production environment would involve:
- Integrating a real payment gateway (e.g., Stripe, Razorpay).
- Migrating local image uploads (`/uploads`) to cloud storage (e.g., AWS S3).
- Adding real-time WebSocket notifications or Twilio SMS for order status updates.

## 8. Conclusion
The HomeFeast project successfully demonstrates the ability to architect, develop, and deploy a complex, multi-role web application. It highlights strong proficiency in frontend UI/UX design, secure backend API development, and robust database modeling, fulfilling all requirements of the Unified Mentor Internship.

## 9. Demo Credentials
To fully experience the role-based functionality of the platform, you can use the following mock accounts (all passwords are `123456`):

- **Admin Account:** `admin@homefeast.com`
- **Customer Account:** `jane@example.com`
- **Cook Account:** `anita@example.com`
- **Driver Account:** `driver1@example.com`
