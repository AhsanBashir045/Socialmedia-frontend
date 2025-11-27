export const setToken = (token) => localStorage.setItem("Usertoken", token);
export const getToken = () => localStorage.getItem("Usertoken");
export const isLoggedIn = () => !!getToken();
export const logout = () => localStorage.removeItem("Usertoken");
