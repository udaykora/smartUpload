import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Portal } from "./pages/Portal";
import { useEffect, useState } from "react";


function App() {
  const [tokenReady, setTokenReady] = useState(false);

  useEffect(() => {
    const hash = window.location.hash;
    console.log("Hash:", hash);

    if (hash && hash.includes("token=")) {
      const token = hash.split("token=")[1];
      console.log("Token found:", token);
      if (token) {
        localStorage.setItem("token", token);
        window.history.replaceState({}, "", "/");
      }
    }

    
    setTokenReady(true);
  }, []);

  
  if (!tokenReady) return null;

  return (
    
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Portal />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;