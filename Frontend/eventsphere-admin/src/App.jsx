import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route element={<Layout />}>
          
        </Route>

        {/* Admin */}
        <Route path="/admin" element={<LayoutAdmin />}>

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
