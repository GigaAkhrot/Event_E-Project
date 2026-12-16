import { BrowserRouter, Routes, Route } from "react-router-dom";
/*NOT ADMIN*/
import AlertProvider from "./AlertContext";
import Layout from "./layouts/layout";

import Home from "./pages/Home";
import About from "./pages/About";
import Events from "./pages/Events";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
/*ADMIN Routes below*/
import Adminlayout from "./assets/admin/Adminlayout";
import AdminDashboard from "./assets/admin/AdminContext";
import RegisterUser from "./assets/admin/RegisterUser";
import ShowUser from "./assets/admin/ShowUser";
import EditUser from "./assets/admin/EditUser";
import UpdateProfile from "./assets/admin/UpdateProfile";
import PageEditor from "./assets/admin/PageEditor";
import BookBooths from "./assets/admin/pages/EXHIBITOR/BookBooths";
import Addexpo from "./assets/admin/AddExpo";
import ShowExpo from "./assets/admin/ShowExpo";
import EditExpo from "./assets/admin/EditExpo";
import ShowBooths from "./assets/admin/ShowBooths";
import AddBooth from "./assets/admin/AddBooth";
import EditBooth from "./assets/admin/EditBooth";

function App() {
  return (
    <AlertProvider>
    <BrowserRouter>
      <Routes>

        {/* Public*/}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/events" element={<Events />} />
        </Route>
        {/* Login & RP*/}
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Admin */}
        <Route path="/admin" element={<Adminlayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="adduser" element={<RegisterUser />} />
          <Route path="showuser" element={<ShowUser />} />
          <Route path="edituser/:id" element={<EditUser />} />
          <Route path="update-profile" element={<UpdateProfile />} />
          <Route path="page-editor" element={<PageEditor />} />

          <Route path="bookbooths" element={<BookBooths />} />

          <Route path="addexpo" element={<Addexpo />} />
          <Route path="showexpo" element={<ShowExpo />} />
          <Route path="editexpo/:id" element={<EditExpo />} />


          <Route path="/admin/showbooths" element={<ShowBooths />} />
        <Route path="/admin/addbooth" element={<AddBooth/>} />
        <Route path="/admin/editbooth/:boothId" element={<EditBooth />} />

        {/* Optional default redirect */}
        {/* <Route path="*" element={<Navigate to="/admin/showbooths" replace />} /> */}
        </Route>
      </Routes>
    </BrowserRouter>
    </AlertProvider>
  );
}

export default App;
