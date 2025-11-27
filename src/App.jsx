import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import Navbar from './Components/Navbar'
import GroqPage from './pages/GroqPage'
import ProductsPage from './pages/ProductsPage'
import Excel from './Components/Excel'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Excel />} />
        <Route path="/groq" element={<GroqPage />} />
      </Routes>
    </BrowserRouter>
  )
}
