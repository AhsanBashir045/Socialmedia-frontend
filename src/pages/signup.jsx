import Loader from "../components/loader";
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import './signup.css';



function Signup() {
    const [dataObj, setDataObj] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [editEmail, setEditEmail] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch("http://localhost:5000/user/getUsers");
            const data = await res.json();
            setDataObj(data);
        } catch (err) {
            console.error("Error fetching users:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const initialValues = {
        name: "",
        email: "",
        dob: "",
        password: "",
        confirmPassword: "",
    };


    const getValidationSchema = (isEditing) =>
        Yup.object().shape({
            name: Yup.string()
                .trim()
                .matches(/^[A-Za-z]+(?: [A-Za-z]+)*$/, "Only letters and one space allowed")
                .min(3, "Must be at least 3 characters")
                .required("Name is required"),
            email: Yup.string()
                .trim()
                .email("Invalid email format")
                .required("Email is required"),
            // age: Yup.number()
            //     .min(18, "Must be at least 18")
            //     .max(120, "Must be less than or equal to 120")
            //     .required("Age is required"),
            dob: Yup.date()
                .max(new Date(new Date().setFullYear(new Date().getFullYear() - 18)), "You must be at least 18 years old")
                .required("Date of Birth is required"),

            ...(isEditing
                ? {}
                : {
                    password: Yup.string()
                        .required("Password is required")
                        .matches(
                            /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,14}$/,
                            "Must be 8-14 chars, include letters, numbers, and special characters"
                        ),
                    confirmPassword: Yup.string()
                        .oneOf([Yup.ref("password"), null], "Passwords do not match")
                        .required("Confirm Password is required"),
                }),
        });

    const handleSubmit = async (values, { resetForm, setSubmitting, setFieldError }) => {
        const userPayload = {
            name: values.name.trim(),
            email: values.email.trim().toLowerCase(),
            dob: values.dob,
        };

        if (!isEditing && values.password) {
            userPayload.password = values.password;
        }

        setLoading(true);

        try {
            if (isEditing) {
                const res = await axios.put("http://localhost:5000/user/update", userPayload);
                if (res.status === 200) {
                    toast.success(res.data.message || "User updated successfully");
                }
            } else {
                const res = await axios.post("http://localhost:5000/user/signup", userPayload);
                if (res.status === 201) {
                    toast.success(res.data.message || "Signup successful");
                    // navigate("/");
                    navigate("/", { replace: true });
                }
            }

            resetForm();
            setIsEditing(false);
            setEditEmail(null);
            fetchData();
        } catch (err) {
            const status = err.response?.status;
            const message = err.response?.data?.message || "Unexpected error";

            if (status === 409) {
                setFieldError("email", "User already exists with this email.");
            } else if (status === 400) {
                toast.error("All fields are required.");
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

    const handleEdit = (user, setValues) => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setIsEditing(true);
        setEditEmail(user.email);
        setValues({
            name: user.name,
            email: user.email,
            age: user.age,
            password: "",
            confirmPassword: "",
        });
    };

    const handleDelete = async (email) => {
        try {
            await axios.delete(`http://localhost:5000/user/delete/${email}`);
            toast.success("User deleted");
            if (editEmail === email) {
                setIsEditing(false);
                setEditEmail(null);
            }
            fetchData();
        } catch (err) {
            toast.error("Delete failed");
            console.error(err);
        }
    };

    return (
        <div className="signup-container">
            {loading && <Loader />} {/* ⬅️ Show loader when loading */}
            <Formik
                enableReinitialize
                initialValues={initialValues}
                getValidationSchema={getValidationSchema}
                onSubmit={handleSubmit}
            >
                {({ setValues, isSubmitting }) => (
                    <Form id="userForm" autoComplete="off">
                        <h2>{isEditing ? "Update User" : "Signup Form"}</h2>

                        <Field
                            type="text"
                            name="name"
                            placeholder="Name"
                            onKeyDown={(e) => {
                                const key = e.key;
                                const value = e.target.value;
                                const cursorPos = e.target.selectionStart;

                                if (
                                    ["Backspace", "ArrowLeft", "ArrowRight", "Delete"].includes(key)
                                )
                                    return;

                                if (!/^[a-zA-Z ]$/.test(key)) {
                                    e.preventDefault();
                                    return;
                                }

                                if (cursorPos === 0 && key === " ") {
                                    e.preventDefault();
                                    return;
                                }

                                if (
                                    key === " " &&
                                    (value[cursorPos - 1] === " " || value[cursorPos] === " ")
                                ) {
                                    e.preventDefault();
                                    return;
                                }
                            }}
                        />
                        <ErrorMessage name="name" component="p" className="error" />

                        <Field
                            type="email"
                            name="email"
                            placeholder="Email"
                            readOnly={isEditing}
                            onKeyDown={(e) => e.key === " " && e.preventDefault()}
                        />
                        <ErrorMessage name="email" component="p" className="error" />

                        {/* <Field type="number" name="age" placeholder="Age" min="18" />
                        <ErrorMessage name="age" component="p" className="error" /> */}

                        <Field type="date" name="dob" placeholder="Date of Birth" />
                        <ErrorMessage name="dob" component="p" className="error" />


                        {!isEditing && (
                            <>
                                <Field
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Password"
                                    onKeyDown={(e) => e.key === " " && e.preventDefault()}
                                />
                                <ErrorMessage name="password" component="p" className="error" />

                                <Field
                                    type={showPassword ? "text" : "password"}
                                    name="confirmPassword"
                                    placeholder="Confirm Password"
                                    onKeyDown={(e) => e.key === " " && e.preventDefault()}
                                />
                                <ErrorMessage name="confirmPassword" component="p" className="error" />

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
                            </>
                        )}

                        <button type="submit" disabled={isSubmitting}>
                            {isEditing ? "Update" : "Signup"}
                        </button>

                        <p style={{ textAlign: "center", marginTop: "10px" }}>
                            Already have an account?{" "}
                            <Link to="/" style={{ color: "#007bff" }}>
                                Sign In
                            </Link>
                        </p>
                    </Form>
                )}
            </Formik>

            {/* Optional: table (commented out) */}
            {/* <div className="table-wrapper">
                <table id="dataTable">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Age</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {dataObj.map((user) => (
                            <tr key={user._id}>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>{user.age}</td>
                                <td>
                                    <button onClick={() => handleEdit(user, setValues)}>Edit</button>
                                    <button onClick={() => handleDelete(user.email)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div> */}
        </div>
    )

}

export default Signup;