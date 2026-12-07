import {BrowserRouter, Routes, Route} from "react-router-dom";

import Adminlayout from "./assets/admin/Adminlayout";
import AdminDashboard from "./assets/admin/AdminContext";
import Layout from "./layouts/layout";
import Home from "./pages/Home";
import RegisterUser from "./assets/admin/RegisterUser";
import ShowUser from "./assets/admin/ShowUser";
import EditUser from "./assets/admin/EditUser";
import UpdateProfile from "./assets/admin/UpdateProfile";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Website */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
        </Route>

        {/* Admin Section - coming later */}
    
            <Route path="/admin"  element={<Adminlayout />}>
          <Route index element={<AdminDashboard />} />
           <Route path="adduser" element={<RegisterUser />} />
              <Route path="showuser" element={<ShowUser/>} />
              <Route path="edituser/:id" element={<EditUser />} />

              <Route path="update-profile" element={<UpdateProfile />} />
        </Route>
          {/* Admin layout will go here */}
        

      </Routes>
    </BrowserRouter>
  );
}

export default App;