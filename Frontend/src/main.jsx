import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";

import Login from "./components/pages/Login/Login.jsx";
import OTP from "./components/pages/OTP/otpVerification.jsx";
import CreateAccount from "./components/pages/CreateAccount/CreateAccount.jsx";
import Home from "./components/pages/Home/Home.jsx";
import CreateOrder from "./components/pages/CreateOrder/CreateOrder.jsx";
import ActiveOrders from "./components/pages/ActiveOrders/ActiveOrders.jsx";
import ChatRoom from "./components/pages/ChatRoom/ChatRoom.jsx";

import ProtectedRoute from "./components/ProtectedRoute";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/otp",
    element: <OTP />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/createAccount",
    element: (
      <ProtectedRoute>
        <CreateAccount />
      </ProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/home",
    element: (
      <ProtectedRoute>
        <Home />
      </ProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
  path: "/create-order",
  element: (
    <ProtectedRoute>
      <CreateOrder />
    </ProtectedRoute>
  ),
  errorElement: <ErrorBoundary />,
},
{
  path: "/active-orders",
  element: (
    <ProtectedRoute>
      <ActiveOrders />
    </ProtectedRoute>
  ),
  errorElement: <ErrorBoundary />,
},
{
  path: "/chat/:orderId",
  element: (
    <ProtectedRoute>
      <ChatRoom />
    </ProtectedRoute>
  ),
  errorElement: <ErrorBoundary />,
},
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <ThemeProvider>
    <RouterProvider router={router} />
  </ThemeProvider>
);