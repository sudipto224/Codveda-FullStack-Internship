import { useState } from "react";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import ToastMessage from "./components/ToastMessage";

function App() {
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <div className="app">
      <Header onShowToast={showToast} />
      <main className="main-content">
        <Dashboard onShowToast={showToast} />
      </main>
      {toast && <ToastMessage message={toast.message} type={toast.type} />}
    </div>
  );
}

export default App;
