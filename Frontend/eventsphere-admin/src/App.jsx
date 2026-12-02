import {BrowserRouter, Routes, Route} from "react-router-dom";

import Adminlayout from "./assets/admin/Adminlayout";
import AdminDashboard from "./assets/admin/AdminContext";
import Layout from "./layouts/layout";
import Home from "./pages/Home";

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
        </Route>
          {/* Admin layout will go here */}
        

      </Routes>
    </BrowserRouter>
  );
}

export default App;
