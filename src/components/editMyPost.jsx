import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
// import axios from "axios";
// import { getToken } from "../utills/auth";
import axiosInstance from "../utills/axiosInstance";
import toast from "react-hot-toast";
import styles from "./editMyPost.module.css";
import Loader from "../components/loader";
import Navbar from "./Navbar";



function EditPost() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(false);
    const [updating, setUpdating] = useState(false);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    useEffect(() => {
        const fetchPost = async () => {
            setLoading(true);
            try {
                // const token = getToken();
                // const res = await axios.get(`http://localhost:5000/posts/showEditPost/${id}`, {
                //     headers: {
                //         Authorization: `Bearer ${token}`,
                //     },
                // });

                const res = await axiosInstance.get(`/posts/showEditPost/${id}`);

                const data = res.data.post;
                setPost(data);
                setTitle(data.title);
                setDescription(data.description);
            } catch (err) {
                console.error("Failed to fetch post", err);
                toast.error("Failed to load the post");
            } finally {
                setLoading(false);
            }
        };

        fetchPost();
    }, [id, navigate]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setUpdating(true);

        try {
            // const token = getToken();
            // await axios.put(
            //     `http://localhost:5000/posts/editPost/${id}`,
            //     { title, description },
            //     {
            //         headers: {
            //             Authorization: `Bearer ${token}`,
            //         },
            //     }
            // );
            
            await axiosInstance.put(`/posts/editPost/${id}`, { title, description });

            toast.success("Post updated successfully");
            navigate("/my-posts");
        } catch (err) {
            console.error("Update failed", err);
            toast.error("Failed to update post");
        } finally {
            setUpdating(false);
        }
    };

    if (loading || !post) return <Loader />;

    return (
        <>
            <Navbar />
            <div className={styles.editContainer}>
                <h2>Edit Post</h2>
                <form className={styles.form} onSubmit={handleUpdate}>
                    <label>Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />

                    <label>Description</label>
                    <textarea
                        rows="5"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                    />

                    <label>Media (not editable)</label>
                    {post.mediaUrl && post.mediaType && (
                        <div className={styles.mediaPreview}>
                            {post.mediaType === "image" ? (
                                <img
                                    src={post.mediaUrl}
                                    alt="preview"
                                    className={styles.imagePreview}
                                />
                            ) : (
                                <video controls className={styles.videoPreview}>
                                    <source src={post.mediaUrl} type="video/mp4" />
                                </video>
                            )}
                        </div>
                    )}

                    <div className= {styles.button}>
                        <button type="submit" disabled={updating}>
                            {updating ? "Updating..." : "Update Post"}
                        </button>
                        <button type="button"
                            className={styles.cancelButton} 
                            onClick={() => navigate('/my-posts', { replace: true })}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

export default EditPost;