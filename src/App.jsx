import { Routes, Route } from "react-router";
import Layout from './components/Layout';
import CatalogPage from './pages/CatalogPage';
import CategoryPage from './pages/CategoryPage';
import ElementPage from './pages/ElementPage';
import AdminLayout from './admin/AdminLayout';
import AdminElementsPage from './admin/AdminElementsPage';
import AdminLoginPage from './admin/AdminLoginPage';

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<CatalogPage />} />
        <Route path="category/:id" element={<CategoryPage />} />
        <Route path="element/:id" element={<ElementPage />} />
      </Route>
      <Route path="admin/login" element={<AdminLoginPage />} />
      <Route element={<AdminLayout />}>
        <Route path="admin" element={<AdminElementsPage />} />
      </Route>
    </Routes>
  )
}

export default App
