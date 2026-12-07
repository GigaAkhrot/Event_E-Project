import { BrowserRouter, Routes, Route } from "react-router-dom";

import Adminlayout from "./assets/admin/Adminlayout";
import AdminDashboard from "./assets/admin/AdminContext";
import Layout from "./layouts/layout";
import Home from "./pages/Home";
import About from "./pages/About";
import RegisterUser from "./assets/admin/RegisterUser";
<<<<<<< HEAD
import ShowUser from "./assets/admin/ShowUser";
import EditUser from "./assets/admin/EditUser";
import UpdateProfile from "./assets/admin/UpdateProfile";
=======
import PageEditor from "./assets/admin/PageEditor";
import Login from "./pages/Login";
>>>>>>> 7d7467e48cccd30967ce1a204a234c17dded5645

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Website */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/about" element={<About />} />
        </Route>

        {/* Login Page */}
        <Route path="/login" element={<Login />} />

        {/* Admin Section */}
        <Route path="/admin" element={<Adminlayout />}>
          <Route index element={<AdminDashboard />} />
<<<<<<< HEAD
           <Route path="adduser" element={<RegisterUser />} />
              <Route path="showuser" element={<ShowUser/>} />
              <Route path="edituser/:id" element={<EditUser />} />

              <Route path="update-profile" element={<UpdateProfile />} />
=======
          <Route path="adduser" element={<RegisterUser />} />
          <Route path="page-editor" element={<PageEditor />} />
>>>>>>> 7d7467e48cccd30967ce1a204a234c17dded5645
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
