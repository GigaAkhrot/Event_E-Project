import { BrowserRouter, Routes, Route } from "react-router-dom";
import Adminlayout from "./assets/admin/Adminlayout";
import AdminDashboard from "./assets/admin/AdminContext";
import Layout from "./layouts/layout";
import Home from "./pages/Home";
import About from "./pages/About";
import RegisterUser from "./assets/admin/RegisterUser";
import ShowUser from "./assets/admin/ShowUser";
import EditUser from "./assets/admin/EditUser";
import UpdateProfile from "./assets/admin/UpdateProfile";
import PageEditor from "./assets/admin/PageEditor";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import Events from "./pages/Events";
import Event from "./pages/Event";
import Addexpo from "./assets/admin/AddExpo";
import ShowExpo from "./assets/admin/ShowExpo";
import EditExpo from "./assets/admin/EditExpo";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Website */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/events" element={<Events />} />
          <Route path="/event-design" element={<Event />} />
        </Route>

        {/* Login Page */}
        <Route path="/login" element={<Login />} />

        {/* Reset Password */}
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Admin Section */}
        <Route path="/admin" element={<Adminlayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="adduser" element={<RegisterUser />} />
          <Route path="showuser" element={<ShowUser />} />
          <Route path="edituser/:id" element={<EditUser />} />
          <Route path="update-profile" element={<UpdateProfile />} />
          <Route path="page-editor" element={<PageEditor />} />
          <Route path="addexpo" element={<Addexpo />} />
          <Route path="showexpo" element={<ShowExpo/>} />
          <Route path="editexpo/:id" element={<EditExpo />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
