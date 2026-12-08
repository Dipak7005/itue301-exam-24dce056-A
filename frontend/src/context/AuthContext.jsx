import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Read saved auth data from localStorage on initial load
function getSavedAuth() {
  const savedToken = localStorage.getItem('token');
  const savedCustomer = localStorage.getItem('customer');
  if (!savedToken || !savedCustomer) {
    return { customer: null, token: null, role: null };
  }
  try {
    const customer = JSON.parse(savedCustomer);
    return { customer, token: savedToken, role: customer?.role || null };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getSavedAuth);

  // Save user info and token in both state and localStorage
  const login = (customer, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('customer', JSON.stringify(customer));
    setAuth({
      customer,
      token,
      role: customer?.role || null,
    });
  };

  // Clear auth state and localStorage on logout
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('customer');
    setAuth({ customer: null, token: null, role: null });
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for easy access to auth state and actions
export function useAuth() {
  return useContext(AuthContext);
}
