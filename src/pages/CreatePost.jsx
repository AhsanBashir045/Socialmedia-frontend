import Loader from "../components/loader";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
// import axios from "axios";
import { useState } from "react";
import axiosInstance from "../utills/axiosInstance";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import './CreatePost.css'
import { getToken } from "../utills/auth";
import toast from "react-hot-toast";
import { FaCamera } from "react-icons/fa";
import { useUser } from "../context/UserContext";


function CreatePost() {
  const navigate = useNavigate();
  const { user } = useUser();
  const [loading, setLoading] = useState(false);

  const initialValues = {
    title: "",
    description: "",
    file: null,
  };

  const validationSchema = Yup.object().shape({
    title: Yup.string().required("Title is required"),
    description: Yup.string().required("Description is required"),
    // file: Yup.mixed(),
  });

  const handleSubmit = async (values, { setSubmitting }) => {
    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("description", values.description);
    formData.append("file", values.file);

    setLoading(true);

    try {
      // await axios.post("http://localhost:5000/posts/create", formData, {
      //   headers: {
      //     "Content-Type": "multipart/form-data",
      //     Authorization: `Bearer ${getToken()}`,
      //   },
      // });
      await axiosInstance.post("/posts/create", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("Post Created Successfully");
      navigate("/home");
    } catch (error) {
      console.error("Post creation failed", error);
    } finally {
      setSubmitting(false);
      setLoading(false);
    }
  };

  return (
    <>
     {loading && <Loader />}
      <Navbar />
      <div className="form-container">
        <h2>Create New Post</h2>
        <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit}>
          {({ setFieldValue, isSubmitting, values }) => (
            <Form>
              <div className="image-upload-wrapper">
                <input
                  id="imageUpload"
                  type="file"
                  name="image"
                  // accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => setFieldValue("file", e.target.files[0])}
                />
                <label htmlFor="imageUpload" className="image-preview">
                  {values.file ? (
                    <img
                      src={URL.createObjectURL(values.file)}
                      alt="Preview"
                      className="preview-img"
                    />
                  ) : (
                    <FaCamera className="camera-icon" />
                  )}
                </label>
                {/* <ErrorMessage name="file" component="p" className="error" /> */}
              </div>
              <Field name="title" placeholder="Title" />
              <ErrorMessage name="title" component="p" className="error" />

              <Field as="textarea" name="description" placeholder="Description" rows="4" />
              <ErrorMessage name="description" component="p" className="error" />


              {/* <button type="submit" disabled={isSubmitting}>Create</button> */}

              <div className="form-buttons">
                <button type="submit" disabled={isSubmitting}>Create</button>
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => navigate("/home")}
                >
                  Cancel
                </button>
              </div>

            </Form>
          )}
        </Formik>

      </div>
    </>
  );
}

export default CreatePost;
