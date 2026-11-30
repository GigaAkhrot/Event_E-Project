import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";
import Adminlayout from "./assets/admin/Adminlayout";
import AdminContext from "./assets/admin/";
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* <Route element={<Layout />}>
          
        </Route> */}

        {/* Admin */}
        <Route path="/admin" element={<Adminlayout />}>
        <Route path="/" element={<AdminContext />}></Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;



