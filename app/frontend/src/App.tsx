import React, { useState } from "react";
import Login from './Login';
import Dashboard from './Dashboard';

function App() {
  const [auth, setAuth] = useState<any>(null);

  if (!auth) {
    return <Login setAuth={setAuth} />;
  }

  return <Dashboard auth={auth} logout={() => setAuth(null)} />;
}

export default App;
