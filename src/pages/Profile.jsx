import Loader from "../components/loader";
import { useUser } from "../context/UserContext";
import { useState, useEffect } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";
import toast from "react-hot-toast";
import { getToken } from "../utills/auth";
import "./userProfile.css";
import Navbar from "../components/Navbar";
import { FaCamera } from "react-icons/fa";
import axiosInstance from "../utills/axiosInstance";



function UserProfile() {
    const { user, setUser } = useUser();
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({ totalPosts: 0, totalLikes: 0, totalConnections: 0 });

    if (!user) return <p>Loading...</p>;

    const formattedDob = user.dob
        ? new Date(user.dob).toISOString().split("T")[0]
        : null;


    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axiosInstance.get("/user/stats");
                setStats(res.data);
            } catch (err) {
                console.error("Failed to fetch stats", err);
            }
        };
        fetchStats();
    }, []);


    const initialValues = {
        name: user.name,
        email: user.email,
        dob: formattedDob,
        profilePic: user.profilePic.fourfifty,
    };

    const validationSchema = Yup.object().shape({
        name: Yup.string().required("Name is required"),
        email: Yup.string().email("Invalid email").required("Email is required"),
        dob: Yup.date()
            .max(new Date(), "Date of Birth cannot be in the future")
            .required("Date of Birth is required"),
        profilePic: Yup.mixed(),
    });

    const handleSubmit = async (values, { setSubmitting }) => {
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("name", values.name);
            formData.append("email", values.email);
            formData.append("dob", values.dob);
            if (values.profilePic) {
                formData.append("profilePic", values.profilePic);
            }

            const res = await axios.put("http://localhost:5000/user/updateProfile", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    Authorization: `Bearer ${getToken()}`,
                },
            });

            // Update context with new user data
            setUser(res.data.updatedUser); // Assuming your backend returns updated user
            toast.success("Profile updated!");
        } catch (err) {
            toast.error("Profile update failed.");
            console.error(err);
        } finally {
            setSubmitting(false);
            setLoading(false);
        }
    };

    return (
        <>
            {loading && <Loader />}
            <Navbar />
            <div className="profile-container">
                <h2>Your Profile</h2>

                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                >
                    {({ setFieldValue, isSubmitting, values }) => (
                        <Form encType="multipart/form-data">
                            {/* Profile Picture Preview */}
                            <div className="profile-pic-wrapper">
                                <div className="profile-pic-container">
                                    <img
                                        src={
                                            preview
                                                ? URL.createObjectURL(preview)
                                                : user.profilePic
                                                    ? (`${user.profilePic.fourfifty}`)////
                                                    : "https://www.w3schools.com/howto/img_avatar.png"
                                        }
                                        alt="Profile"
                                        className="profile-pic"
                                    />

                                    {/* Hidden file input */}
                                    <input
                                        type="file"
                                        id="profilePicInput"
                                        name="profilePic"
                                        accept="image/*"
                                        style={{ display: "none" }}
                                        onChange={(e) => {
                                            setFieldValue("profilePic", e.target.files[0]);
                                            setPreview(e.target.files[0]);
                                        }}
                                    />

                                    {/* Camera Icon Label triggers file input */}
                                    <label htmlFor="profilePicInput" className="camera-overlay">
                                        <FaCamera />
                                    </label>
                                </div>
                            </div>
                            {/* ////////////////////////////////////////////////////////////////// */}
                            <div className="profile-stats">
                                <div className="stat-box">
                                    <h3>{stats.totalPosts}</h3>
                                    <p>Total Posts</p>
                                </div>
                                <div className="stat-box">
                                    <h3>{stats.totalLikes}</h3>
                                    <p>Total Likes</p>
                                </div>
                                <div className="stat-box">
                                    <h3>{stats.totalConnections}</h3>
                                    <p>Total Conections</p>
                                </div>
                            </div>

                            <div className="profile-field">
                                <label>Name</label>
                                <Field name="name" type="text" />
                                <ErrorMessage name="name" component="p" className="error" />
                            </div>

                            <div className="profile-field">
                                <label>Email</label>
                                <Field name="email" type="email" readOnly />
                                <ErrorMessage name="email" component="p" className="error" />
                            </div>

                            <div className="profile-field">
                                <label>Date of Birth</label>
                                <Field name="dob" type="date" />
                                <ErrorMessage name="dob" component="p" className="error" />
                            </div>

                            <button type="submit"  disabled={isSubmitting}>
                                Update Profile
                            </button>
                        </Form>
                    )}
                </Formik>
            </div>
        </>
    );
}

export default UserProfile;
