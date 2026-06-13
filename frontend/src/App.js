import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { WalletProvider } from "@/context/WalletContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Home from "@/pages/Home";
import SwapPage from "@/pages/SwapPage";
import Pools from "@/pages/Pools";
import PoolDetail from "@/pages/PoolDetail";
import History from "@/pages/History";
import Status from "@/pages/Status";
import Risk from "@/pages/Risk";
import Docs from "@/pages/Docs";

function App() {
  return (
    <div className="App">
      <WalletProvider>
        <BrowserRouter>
          <Navbar />
          <main className="min-h-[calc(100vh-64px)]">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/swap" element={<SwapPage />} />
              <Route path="/pools" element={<Pools />} />
              <Route path="/pools/:id" element={<PoolDetail />} />
              <Route path="/history" element={<History />} />
              <Route path="/status" element={<Status />} />
              <Route path="/risk" element={<Risk />} />
              <Route path="/docs" element={<Docs />} />
            </Routes>
          </main>
          <Footer />
          <Toaster position="top-right" richColors closeButton />
        </BrowserRouter>
      </WalletProvider>
    </div>
  );
}

export default App;
