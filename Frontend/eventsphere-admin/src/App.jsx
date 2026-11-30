import {BrowserRouter, Routes, Route} from "react-router-dom";

import Layout from "./Layouts/Layout";
import Home from "./Pages/Home";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Website */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
        </Route>

        {/* Admin Section - coming later */}
        <Route path="/admin">
          {/* Admin layout will go here */}
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
