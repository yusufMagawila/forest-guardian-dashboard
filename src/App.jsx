// src/App.jsx
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';

function App() {
  return (
    <Router>                          {/* ← Router at the top */}
      <AuthProvider>                  {/* ← AuthProvider inside Router */}
        <CssBaseline />
        <Box>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route
              path="/dashboard/*"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            {/* Add more protected routes here */}
          </Routes>
        </Box>
      </AuthProvider>
    </Router>
  );
}

export default App;