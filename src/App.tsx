import { Routes, Route, Outlet } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AdminNavbar from './components/AdminNavBar'
import ProtectedAdminRoute from './components/ProtectedAdminRoute'

import Home from './pages/Home'
import Services from './pages/Services'
import Stylists from './pages/Stylists'
import Gallery from './pages/Gallery'
import Consultation from './pages/Consultation'
import Login from './pages/Login'
import Book from './pages/Book'
import MyAppointments from './pages/MyAppointments'

import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import AdminAppointments from './pages/AdminAppointments'
import AdminServices from './pages/AdminServices'
import AdminStylists from './pages/AdminStylists'
import AdminConsultation from './pages/AdminConsultation'

import './App.css'

function CustomerLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  )
}

function AdminLayout() {
  return (
    <>
      <AdminNavbar />
      <Outlet />
    </>
  )
}

function App() {
  return (
    <Routes>
      {/* CUSTOMER PAGES */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/stylists" element={<Stylists />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/consultation" element={<Consultation />} />
        <Route path="/login" element={<Login />} />
        <Route path="/book" element={<Book />} />
        <Route path="/my-appointments" element={<MyAppointments />} />
      </Route>

      {/* ADMIN LOGIN */}
      <Route path="/admin-login" element={<AdminLogin />} />

      {/* PROTECTED ADMIN PAGES */}
      <Route element={<ProtectedAdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin-appointments" element={<AdminAppointments />} />
          <Route path="/admin-services" element={<AdminServices />} />
          <Route path="/admin-stylists" element={<AdminStylists />} />
        <Route path="/admin-consultation" element={<AdminConsultation />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
