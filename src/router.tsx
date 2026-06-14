import { createRootRoute, createRoute, createRouter, Navigate, Outlet } from "@tanstack/react-router";
import { AppShell } from "./components/layout/AppShell";
import { useAuthStore } from "./store/auth.store";
import { LoginPage } from "./pages/auth/LoginPage";
import { DashboardPage } from "./pages/dashboard/DashboardPage";
import { CompaniesPage } from "./pages/companies/CompaniesPage";
import { CompanyDetailPage } from "./pages/companies/CompanyDetailPage";
import { ContactsPage } from "./pages/contacts/ContactsPage";
import { DealsPage } from "./pages/deals/DealsPage";
import { DealDetailPage } from "./pages/deals/DealDetailPage";
import { QuotesPage } from "./pages/quotes/QuotesPage";
import { QuoteEditorPage } from "./pages/quotes/QuoteEditorPage";
import { ServicesPage } from "./pages/services/ServicesPage";
import { SettingsPage } from "./pages/settings/SettingsPage";

function Protected() {
  const token = useAuthStore((state) => state.token);
  if (!token) return <Navigate to="/login" />;
  return <AppShell />;
}

const rootRoute = createRootRoute({ component: Outlet });
const loginRoute = createRoute({ getParentRoute: () => rootRoute, path: "/login", component: LoginPage });
const protectedRoute = createRoute({ getParentRoute: () => rootRoute, id: "protected", component: Protected });
const indexRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/", component: () => <Navigate to="/dashboard" /> });
const dashboardRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/dashboard", component: DashboardPage });
const companiesRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/companies", component: CompaniesPage });
const companyDetailRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/companies/$id", component: CompanyDetailPage });
const contactsRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/contacts", component: ContactsPage });
const dealsRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/deals", component: DealsPage });
const dealDetailRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/deals/$id", component: DealDetailPage });
const quotesRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/quotes", component: QuotesPage });
const quoteNewRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/quotes/new", component: QuoteEditorPage });
const quoteEditRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/quotes/$id/edit", component: QuoteEditorPage });
const servicesRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/services", component: ServicesPage });
const settingsRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/settings", component: SettingsPage });

const routeTree = rootRoute.addChildren([
  loginRoute,
  protectedRoute.addChildren([
    indexRoute,
    dashboardRoute,
    companiesRoute,
    companyDetailRoute,
    contactsRoute,
    dealsRoute,
    dealDetailRoute,
    quotesRoute,
    quoteNewRoute,
    quoteEditRoute,
    servicesRoute,
    settingsRoute,
  ]),
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
