<<<<<<< HEAD
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import LogoLoader from "./components/LogoLoader";
=======
import { BrowserRouter, Routes, Route } from "react-router-dom";
>>>>>>> 80fbcd6b2f6d68da50d3e2244ffcadaa1359c15f

/* NOT ADMIN */
import AlertProvider from "./AlertContext";
import Layout from "./layouts/layout";

import Home from "./pages/Home";
import About from "./pages/About";
import Events from "./pages/Events";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";

/* ADMIN */
import Adminlayout from "./assets/admin/Adminlayout";
import AdminDashboard from "./assets/admin/AdminContext";
import RegisterUser from "./assets/admin/RegisterUser";
import ShowUser from "./assets/admin/ShowUser";
import EditUser from "./assets/admin/EditUser";
import UpdateProfile from "./assets/admin/UpdateProfile";
import PageEditor from "./assets/admin/PageEditor";

import Addexpo from "./assets/admin/AddExpo";
import ShowExpo from "./assets/admin/ShowExpo";
import EditExpo from "./assets/admin/EditExpo";
import ShowBooths from "./assets/admin/ShowBooths";
import AddBooth from "./assets/admin/AddBooth";
import EditBooth from "./assets/admin/EditBooth";
import ExhibitorRequests from "./assets/admin/ExhibitorRequests";
import ShowSchedule from "./assets/admin/ShowSchedule";
import AddSession from "./assets/admin/AddSession";
import UpdateSession from "./assets/admin/UpdateSession";
import ShowCompanies from "./assets/admin/ShowCompanies";

/* EXHIBITOR */
import ExhibitorLayout from "./assets/admin/ExhibitorLayout";
import ExhibitorDashboard from "./assets/admin/pages/exhibitor/Dashboard";
import CompanyProfile from "./assets/admin/pages/exhibitor/CompanyProfile";
import ExhibitorBookBooths from "./assets/admin/pages/exhibitor/BookBooths";
import MyBookings from "./assets/admin/pages/exhibitor/MyBookings";
<<<<<<< HEAD
import ExhibitorMessages from "./assets/admin/ExhibitorMessages";
=======
import AdminMessages from "./assets/admin/AdminMessages";

function AppRoutes() {
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1100);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <>
      <LogoLoader size={120} fullScreen visible={loading} />

      <Routes>
        {/* PUBLIC PAGES */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/events" element={<Events />} />
        </Route>

        {/* LOGIN & PASSWORD RESET */}
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* ADMIN PANEL */}
        <Route path="/admin" element={<Adminlayout />}>
          <Route index element={<AdminDashboard />} />

          <Route path="adduser" element={<RegisterUser />} />
          <Route path="showuser" element={<ShowUser />} />
          <Route path="edituser/:id" element={<EditUser />} />
          <Route path="update-profile" element={<UpdateProfile />} />
          <Route path="page-editor" element={<PageEditor />} />

          <Route path="addexpo" element={<Addexpo />} />
          <Route path="showexpo" element={<ShowExpo />} />
          <Route path="editexpo/:id" element={<EditExpo />} />

          <Route path="showbooths" element={<ShowBooths />} />
          <Route path="addbooth" element={<AddBooth />} />
          <Route path="editbooth/:boothId" element={<EditBooth />} />

          <Route path="exhibitor-requests" element={<ExhibitorRequests />} />

          <Route path="schedule" element={<ShowSchedule />} />
          <Route path="schedule/add" element={<AddSession />} />
          <Route path="schedule/update/:sessionId" element={<UpdateSession />} />

          <Route path="companies" element={<ShowCompanies />} />
        </Route>

        {/* EXHIBITOR PANEL */}
        <Route path="/exhibitor" element={<ExhibitorLayout />}>
          <Route index element={<ExhibitorDashboard />} />
          <Route path="company-profile" element={<CompanyProfile />} />
          <Route path="book-booths" element={<ExhibitorBookBooths />} />
          <Route path="my-bookings" element={<MyBookings />} />
        </Route>
      </Routes>
    </>
  );
}

>>>>>>> 49f3a053c8bf2ed6d9a55128de0d1bccdd2d0979
function App() {
  return (
    <AlertProvider>
      <BrowserRouter>
<<<<<<< HEAD
        <AppRoutes />
=======
        <Routes>

          {/* PUBLIC PAGES */}
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/events" element={<Events />} />
          </Route>

          {/* LOGIN & PASSWORD RESET */}
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* ADMIN PANEL */}
          <Route path="/admin" element={<Adminlayout />}>
            <Route index element={<AdminDashboard />} />

            <Route path="adduser" element={<RegisterUser />} />
            <Route path="showuser" element={<ShowUser />} />
            <Route path="edituser/:id" element={<EditUser />} />
            <Route path="update-profile" element={<UpdateProfile />} />
            <Route path="page-editor" element={<PageEditor />} />

            <Route path="addexpo" element={<Addexpo />} />
            <Route path="showexpo" element={<ShowExpo />} />
            <Route path="editexpo/:id" element={<EditExpo />} />
            
            <Route path="showbooths" element={<ShowBooths />} />
            <Route path="bookbooths" element={<ShowBooths />} />
            <Route path="addbooth" element={<AddBooth />} />
            <Route path="editbooth/:boothId" element={<EditBooth />} />

            <Route path="exhibitor-requests" element={<ExhibitorRequests />} />

            <Route path="schedule" element={<ShowSchedule />} />
            <Route path="schedule/add" element={<AddSession />} />
            <Route path="schedule/update/:sessionId" element={<UpdateSession />} />

            <Route path="companies" element={<ShowCompanies />} />
            <Route path="messages" element={<AdminMessages/>} />
          </Route>

          {/* EXHIBITOR PANEL */}
          <Route path="/exhibitor" element={<ExhibitorLayout />}>
            <Route index element={<ExhibitorDashboard />} />
            <Route path="company-profile" element={<CompanyProfile />} />
            <Route path="book-booths" element={<ExhibitorBookBooths />} />
            <Route path="my-bookings" element={<MyBookings />} />
            <Route path="/exhibitor/messages" element={<ExhibitorMessages />} />
          </Route>

        </Routes>
>>>>>>> 80fbcd6b2f6d68da50d3e2244ffcadaa1359c15f
      </BrowserRouter>
    </AlertProvider>
  );
}

export default App;