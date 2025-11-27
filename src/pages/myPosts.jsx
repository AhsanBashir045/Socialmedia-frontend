import React, { useEffect, useState, useRef } from "react";
import axiosInstance from "../utills/axiosInstance";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import styles from "./myPosts.module.css";
import Loader from "../components/loader";
import Navbar from "../components/Navbar";

function MyPosts() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [menuOpenId, setMenuOpenId] = useState(null);
    const menuRef = useRef(null);
    const navigate = useNavigate();

    const fetchPosts = async () => {
        setLoading(true);
        try {
            // const token = getToken();
            // const res = await axios.get("http://localhost:5000/posts/myPosts", {
            //     headers: { Authorization: `Bearer ${token}` },
            // });

            const res = await axiosInstance.get("/posts/myPosts");

            setPosts(res.data.posts || []);
        } catch (err) {
            console.error("Failed to fetch posts", err);
            toast.error("Failed to fetch your posts");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    useEffect(() => {
        function handleClickOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpenId(null);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleDelete = async (postId) => {
        if (!window.confirm("Are you sure you want to delete this post?")) return;

        try {
            // const token = getToken();
            // await axios.delete(`http://localhost:5000/posts/deletePost/${postId}`, {
            //     headers: {
            //         Authorization: `Bearer ${token}`,
            //     },
            // });

            await axiosInstance.delete(`/posts/deletePost/${postId}`);

            toast.success("Post deleted");
            setPosts(prev => prev.filter(p => p._id !== postId));
        } catch (err) {
            console.error("Delete failed", err);
            toast.error("Delete failed");
        }
    };

    const handleEdit = (postId) => {
        navigate(`/edit-post/${postId}`);
    }; 

    return (
        <>
        <Navbar/>
        <div className={styles.mypostsContainer}>
            <h2 className={styles.heading}>My Posts</h2>

            {loading ? (
                <Loader />
            ) : posts.length === 0 ? (
                <p>No posts found.</p>
            ) : (
                <div className={styles.postsList}>
                    {posts.map((post) => (
                        <div key={post._id} className={styles.postWrapper}>
                            <div className={styles.postCard}>
                                <div className={styles.postActions}>
                                    <button
                                        className={styles.menuToggle}
                                        onClick={() =>
                                            setMenuOpenId(menuOpenId === post._id ? null : post._id)
                                        }
                                    >
                                        ⋮
                                    </button>
                                    {menuOpenId === post._id && (
                                        <div className={styles.menuDropdown} ref={menuRef}>
                                            <button
                                                className={styles.menuItem}
                                                onClick={() => handleEdit(post._id)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className={styles.menuItem}
                                                onClick={() => handleDelete(post._id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className={styles.postContent}>
                                    <h3>{post.title}</h3>
                                    <p>{post.description}</p>

                                    {post.mediaUrl && post.mediaType && (
                                        <div className={styles.postMedia}>
                                            {post.mediaType === "video" ? (
                                                <video controls className={styles.videoPlayer}>
                                                    <source src={post.mediaUrl} type="video/mp4" />
                                                    Your browser does not support the video tag.
                                                </video>
                                            ) : (
                                                <img
                                                    src={post.mediaUrl}
                                                    alt={post.title}
                                                    className={styles.imageMedia}
                                                />
                                            )}
                                        </div>
                                    )}

                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
        </>
    );
}

export default MyPosts;
