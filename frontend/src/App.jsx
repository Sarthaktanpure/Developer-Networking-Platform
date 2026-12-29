import { useEffect, useState } from "react";
import SiteLayout from "./components/SiteLayout.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import {
  LoginPage,
  SignupPage,
  ForgotPasswordPage,
  ResetPasswordPage,
} from "./pages/AuthPages.jsx";
import {
  FeedPage,
  ConnectionsPage,
  RequestsPage,
  ProfilePage,
} from "./pages/NetworkPages.jsx";
import ChatPage from "./pages/ChatPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import DeveloperProfilePage from "./pages/DeveloperProfilePage.jsx";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:7777" : window.location.origin);

export default function App() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    fetch(`${API_URL}/profile/view`, { credentials: "include" })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => setUser(result?.data || null))
      .catch(() => setUser(null));
  }, []);
  const path = window.location.pathname;
  let page;
  if (path === "/") page = <LandingPage />;
  else if (path === "/login") page = <LoginPage />;
  else if (path === "/signup") page = <SignupPage />;
  else if (path === "/forgot-password") page = <ForgotPasswordPage />;
  else if (path.startsWith("/reset-password/"))
    page = (
      <ResetPasswordPage
        token={decodeURIComponent(path.slice("/reset-password/".length))}
      />
    );
  else if (path === "/feed") page = <FeedPage />;
  else if (path === "/connections") page = <ConnectionsPage />;
  else if (path === "/requests") page = <RequestsPage />;
  else if (path === "/profile") page = <ProfilePage />;
  else if (path.startsWith("/developers/")) page = <DeveloperProfilePage userId={decodeURIComponent(path.slice("/developers/".length))} />;
  else if (path.startsWith("/chat/"))
    page = (
      <ChatPage
        targetUserId={decodeURIComponent(path.slice("/chat/".length))}
      />
    );
  else page = <NotFoundPage />;
  return <SiteLayout user={user}>{page}</SiteLayout>;
}

