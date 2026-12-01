import { BrowserRouter, Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import Login from "./pages/Login"
import BookingHistory from "./pages/BookingHistory"
import Review from "./pages/Review"
import Services from "./pages/Services"
import Booking from "./pages/Booking"
import MyBookings from "./pages/MyBookings"
import Profile from "./pages/Profile"
import BookingImageUpload from "./pages/BookingImageUpload"
import ProviderDashboard from "./pages/ProviderDashboard"
import OwnerDashboard from "./pages/OwnerDashboard"
import Register from "./pages/Register"
import Properties from "./pages/Properties"
import PropertyDetails from "./pages/PropertyDetails"
import MyRental from "./pages/MyRental"
import Inspection from "./pages/Inspection"
import Maintenance from "./pages/Maintenance"
import CreateMaintenance from "./pages/CreateMaintenance"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/login"
          element={<Login onLogin={() => {}} />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/dashboard"
          element={<Home />}
        />

        <Route
          path="/properties"
          element={<Properties />}
        />

        <Route
          path="/properties/:propertyId"
          element={<PropertyDetails />}
        />

        <Route
          path="/my-rental"
          element={<MyRental />}
        />

        <Route
          path="/inspection"
          element={<Inspection />}
        />

        <Route
          path="/inspection/:propertyId"
          element={<Inspection />}
        />

        <Route
          path="/maintenance"
          element={<Maintenance />}
        />

        <Route
          path="/maintenance/create"
          element={<CreateMaintenance />}
        />

        <Route
          path="/services"
          element={<Services />}
        />

        <Route
          path="/booking/:serviceId"
          element={<Booking />}
        />

        <Route
          path="/bookings"
          element={<MyBookings />}
        />

        <Route
          path="/booking-history"
          element={<BookingHistory />}
        />

        <Route
          path="/review/:bookingId"
          element={<Review />}
        />

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/booking/:bookingId/upload"
          element={<BookingImageUpload />}
        />

        <Route
          path="/provider-dashboard"
          element={<ProviderDashboard />}
        />

        <Route
          path="/owner-dashboard"
          element={<OwnerDashboard />}
        />
      </Routes>
    </BrowserRouter>
  )
}


export default App