import NotFound from './components/notFound.jsx';
import { Routes, Route } from 'react-router-dom';
import Signup from './pages/signup.jsx';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Profile from './pages/Profile.jsx'
import MyPosts from './pages/myPosts.jsx';
import EditPost from './components/editMyPost.jsx';
import { Toaster } from 'react-hot-toast';
import PrivateRoute from './components/PrivateRoute.jsx';
import CreatePost from "./pages/CreatePost";
import GuestRoute from './components/guestRoute.jsx';
import FollowRequests from './pages/followRequests.jsx';
import socket from "./socket";
import { useUser } from "./context/UserContext";
import { useEffect } from 'react';


function App() {

  const { user } = useUser();
  useEffect(() => {
    if (user?._id) {
      socket.emit("register", user._id);
    }
  }, [user?._id]);

  return (
    <>
      <Routes>
        
        {/* Public Routes */}
        <Route path="/" element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        } />
        <Route path="/signup" element={
          <GuestRoute>
            <Signup />
          </GuestRoute>
        } />

        <Route path="/home" element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/create-post" element={<PrivateRoute><CreatePost /></PrivateRoute>} />
        <Route path="/my-posts" element={<PrivateRoute><MyPosts /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/follow-requests" element={<PrivateRoute><FollowRequests /></PrivateRoute>} />//
        <Route path="/edit-post/:id" element={<PrivateRoute><EditPost /></PrivateRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster position="top-right" toastOptions={{
        success: {
          className: "toast-success",
        },
        error: {
          className: "toast-error",
        },
      }} />
    </>
  );
}

export default App;
