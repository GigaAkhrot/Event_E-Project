
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Adminlayout from "./assets/admin/Adminlayout";
import AdminDashboard from "./assets/admin/AdminContext";
import Layout from "./layouts/layout";
import Home from "./pages/Home";
import About from "./pages/About";
import RegisterUser from "./assets/admin/RegisterUser";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Website */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/about" element={<About />} />
        </Route>

        {/* Admin Section */}
        <Route path="/admin" element={<Adminlayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="adduser" element={<RegisterUser />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
