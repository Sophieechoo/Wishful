import React, { useState } from "react";
import { NextPage } from "./NextPage";
import { AuthPageFinal } from "./AuthPageFinal";
import { SignUpPage } from "./SignUpPage";
import { ParentDashboard } from "./ParentDashboard";
import { ChildDashboard } from "./ChildDashboard";
import { WishlistPage } from "./WishlistPage";
import { PaymentSuccess } from "./PaymentSuccess";
import { PaymentPage } from "./PaymentPage";
import { WalletPage } from "./WalletPage";
import "./index.css";

function App() {
  const [currentPage, setCurrentPage] = useState(() => {
    // Check URL parameters on initial load
    const urlParams = new URLSearchParams(window.location.search);
    const page = urlParams.get('page');
    const payment = urlParams.get('payment');
    
    if (page === 'wallet' && payment === 'success') {
      return 'wallet';
    }
    if (page === 'parent') {
      return 'parent';
    }
    return 'next';
  });

  const handleNavigate = (page) => {
    setCurrentPage(page);
    // Clear URL parameters when navigating
    window.history.replaceState({}, '', window.location.pathname);
  };

  return (
    <div className="App">
      {currentPage === 'next' && <NextPage onNavigate={handleNavigate} />}
      {currentPage === 'authFinal' && <AuthPageFinal onNavigate={handleNavigate} />}
      {currentPage === 'signup' && <SignUpPage onNavigate={handleNavigate} />}
      {currentPage === 'parent' && <ParentDashboard onNavigate={handleNavigate} />}
      {currentPage === 'child' && <ChildDashboard onNavigate={handleNavigate} />}
      {currentPage === 'wishlist' && <WishlistPage onNavigate={handleNavigate} />}
      {currentPage === 'success' && <PaymentSuccess onNavigate={handleNavigate} />}
      {currentPage === 'payment' && <PaymentPage onNavigate={handleNavigate} />}
      {currentPage === 'wallet' && <WalletPage onNavigate={handleNavigate} />}
    </div>
  );
}

export default App;