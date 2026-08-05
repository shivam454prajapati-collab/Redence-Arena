import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout.jsx';
import AuthLayout from '../layouts/AuthLayout.jsx';

import LandingPage from '../pages/LandingPage.jsx';
import HomePage from '../pages/HomePage.jsx';
import GamesPage from '../pages/GamesPage.jsx';
import GameDetailsPage from '../pages/GameDetailsPage.jsx';
import CategoriesPage from '../pages/CategoriesPage.jsx';
import SearchPage from '../pages/SearchPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import SignupPage from '../pages/SignupPage.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import DeveloperDashboard from '../pages/DeveloperDashboard.jsx';
import AdminDashboard from '../pages/AdminDashboard.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <NotFoundPage />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'home', element: <HomePage /> },
      { path: 'games', element: <GamesPage /> },
      { path: 'games/:slug', element: <GameDetailsPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'search', element: <SearchPage /> },

      // Protected routes
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'dashboard', element: <DashboardPage /> },
        ],
      },

      // Developer routes
      {
        element: <ProtectedRoute developerOnly />,
        children: [
          { path: 'developer', element: <DeveloperDashboard /> },
        ],
      },

      // Admin routes
      {
        element: <ProtectedRoute adminOnly />,
        children: [
          { path: 'admin', element: <AdminDashboard /> },
        ],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },

  // Auth routes (without navbar/footer)
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'signup', element: <SignupPage /> },
        ],
      },
    ],
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
