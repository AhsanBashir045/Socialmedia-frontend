import Loader from "../components/loader";
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import './signup.css';
import { setToken } from "../utills/auth";
import { useUser } from "../context/UserContext";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useUser();
  const [loading, setLoading] = useState(false);

  const initialValues = {
    email: "",
    password: "",
  };

  const validationSchema = Yup.object().shape({
    email: Yup.string()
      .trim()
      .email("Invalid email format")
      .required("Email is required"),
    password: Yup.string()
      .required("Password is required")
      .matches(
        /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,14}$/,
        "Must be 8-14 chars, include letters, numbers, and special characters"
      ),
  });

  const handleSubmit = async (values, { setSubmitting }) => {
     setLoading(true); 
    try {
      const res = await axios.post("http://localhost:5000/user/signin", {
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      if (res.status === 200) {
        toast.success("Login successful");
        const token = res.data.token;
        const user = res.data.user;
        setToken(token); 
        setUser(user);
        navigate("/home", { replace: true });
      }
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message || "Unexpected error";

      if (status === 401) {
        toast.error("Invalid email or password");
      } else if (status >= 500) {
        toast.error("Server error. Please try again later.");
      } else {
        toast.error(message);
      }
    } finally {
      setSubmitting(false);
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
       {loading && <Loader />}
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form id="userForm" autoComplete="off">
            <h2>Login</h2>

            <Field
              type="email"
              name="email"
              placeholder="Email"
              onKeyDown={(e) => e.key === " " && e.preventDefault()}
            />
            <ErrorMessage name="email" component="p" className="error" />

            <Field
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              onKeyDown={(e) => e.key === " " && e.preventDefault()}
            />
            <ErrorMessage name="password" component="p" className="error" />

            <div style={{ marginBottom: "10px" }}>
              <label>
                <Field
                  type="checkbox"
                  name="showPassword"
                  checked={showPassword}
                  onChange={() => setShowPassword(!showPassword)}
                />{" "}
                Show Password
              </label>
            </div>

            <button type="submit" disabled={isSubmitting}>
              Login
            </button>

            <p style={{ textAlign: "center", marginTop: "10px" }}>
              Don't have an account?{" "}
              <Link to="/signup" style={{ color: "#007bff" }}>
                Sign Up
              </Link>
            </p>
          </Form>
        )}
      </Formik>
    </div>
  );
}

export default Login;