import { createBrowserRouter } from "react-router-dom"

import { AppLayout } from "@/app/app-layout"
import { CreateAccountPage, ForgotPasswordPage, LoginPage, NewPasswordPage } from "@/features/auth/auth-pages"
import { AdminPage } from "@/features/admin/admin-page"
import { BookRoute } from "@/features/collections/book-page"
import { CollectionRoute } from "@/features/collections/collection-page"
import { ReleasesPage } from "@/features/releases/releases-page"
import { ShelfPage } from "@/features/shelf/shelf-page"
import { StatsPage } from "@/features/shelf/stats-page"
import { ReadingNowPage } from "@/features/shelf/reading-now-page"
import { NotFoundPage } from "@/features/errors/not-found-page"
import { HomePage } from "@/features/home/home-page"
import { CookiesPage, FaqPage, PrivacyPage, TermsPage } from "@/features/info/info-pages"
import { ReservationsPage } from "@/features/reservations/reservations-page"
import { SettingsPage } from "@/features/settings/settings-page"

/** Todas las rutas de la app. Cada página vive en src/features/<funcionalidad>. */
export const router = createBrowserRouter([
  // Acceso: fuera del diseño con menú.
  { path: "/entrar", element: <LoginPage /> },
  { path: "/crear-cuenta", element: <CreateAccountPage /> },
  { path: "/recuperar-contrasena", element: <ForgotPasswordPage /> },
  { path: "/nueva-contrasena", element: <NewPasswordPage /> },
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "coleccion/:slug", element: <CollectionRoute /> },
      { path: "coleccion/:slug/nuevo", element: <CollectionRoute creating /> },
      { path: "coleccion/:slug/:bookId", element: <BookRoute /> },
      { path: "estanteria", element: <ShelfPage /> },
      { path: "estanteria/nuevo", element: <ShelfPage adding /> },
      { path: "estanteria/estadisticas", element: <StatsPage /> },
      { path: "estanteria/leyendo", element: <ReadingNowPage /> },
      { path: "calendario", element: <ReleasesPage /> },
      { path: "mis-reservas", element: <ReservationsPage /> },
      { path: "configuracion", element: <SettingsPage /> },
      { path: "administracion", element: <AdminPage /> },
      { path: "preguntas-frecuentes", element: <FaqPage /> },
      { path: "condiciones-de-uso", element: <TermsPage /> },
      { path: "privacidad", element: <PrivacyPage /> },
      { path: "cookies", element: <CookiesPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
])
