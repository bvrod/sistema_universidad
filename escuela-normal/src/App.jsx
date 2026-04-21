import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Sistema from "./pages/Sistema";



export default function App() {

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/sistema" element={<Sistema />} />
      </Routes>
    </Router>
  );
}