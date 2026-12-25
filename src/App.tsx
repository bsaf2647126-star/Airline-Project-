import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { BookFlightsPage } from './pages/BookFlightsPage';
import { AirlinesPage } from './pages/AirlinesPage';
import { DestinationsPage } from './pages/DestinationsPage';
import { FlightResultsPage } from './pages/FlightResultsPage';
import { FareSelectionPage } from './pages/FareSelectionPage';
import { SeatSelectionPage } from './pages/SeatSelectionPage';
import { PassengerDetailsPage } from './pages/PassengerDetailsPage';
import { PaymentPage } from './pages/PaymentPage';
import { BookingConfirmationPage } from './pages/BookingConfirmationPage';
import { ManageBookingPage } from './pages/ManageBookingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BaggageInfoPage } from './pages/BaggageInfoPage';
import { TravelPoliciesPage } from './pages/TravelPoliciesPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/book" element={<BookFlightsPage />} />
            <Route path="/airlines" element={<AirlinesPage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/flights" element={<FlightResultsPage />} />
            <Route path="/fares" element={<FareSelectionPage />} />
            <Route path="/seats" element={<SeatSelectionPage />} />
            <Route path="/passengers" element={<PassengerDetailsPage />} />
            <Route path="/payment" element={<PaymentPage />} />
            <Route path="/confirmation" element={<BookingConfirmationPage />} />
            <Route path="/manage-booking" element={<ManageBookingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<CustomerDashboardPage />} />
            <Route path="/baggage" element={<BaggageInfoPage />} />
            <Route path="/policies" element={<TravelPoliciesPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/flights" element={<AdminDashboardPage />} />
            <Route path="/admin/fares" element={<AdminDashboardPage />} />
            <Route path="/admin/bookings" element={<AdminDashboardPage />} />
            <Route path="/admin/payments" element={<AdminDashboardPage />} />
            <Route path="/admin/reports" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
