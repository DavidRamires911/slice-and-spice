import { useEffect } from "react";
import { Outlet, useLocation, useNavigation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import CartOverview from "../features/cart/CartOverview";
import Loader from "./Loader";
import Toaster from "./Toaster";

function AppLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";
  const { pathname, hash } = useLocation();

  // New page: start at the top, or at the #anchor if there is one.
  useEffect(() => {
    // (newer browsers return a Promise from scrollTo, so don't return it as the cleanup)
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const id = setTimeout(
      () => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "center" }),
      150,
    );
    return () => clearTimeout(id);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col">
      {isLoading && <Loader />}
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartOverview />
      <Toaster />
    </div>
  );
}

export default AppLayout;
