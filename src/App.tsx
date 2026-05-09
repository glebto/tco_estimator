import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { CalculationListPage } from './pages/CalculationListPage';
import { CalculationFormPage } from './pages/CalculationFormPage';
import { CalculationViewPage } from './pages/CalculationViewPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<CalculationListPage />} />
          <Route path="/calculation/new" element={<CalculationFormPage />} />
          <Route path="/calculation/:id/edit" element={<CalculationFormPage />} />
          <Route path="/calculation/:id" element={<CalculationViewPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
