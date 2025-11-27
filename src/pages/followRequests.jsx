import { useEffect, useState } from "react";
import axiosInstance from "../utills/axiosInstance";
import socket from "../socket";
import styles from "./FollowRequests.module.css";
import Navbar from "../components/Navbar";



function FollowRequests() {
    const [requests, setRequests] = useState([]);

    // Fetch pending requests when component mounts
    const fetchRequests = async () => {
        try {
            const res = await axiosInstance.get("/follow/pending");
            setRequests(res.data.requests);
        } catch (err) {
            console.error("Error fetching follow requests:", err);
        }
    };

    useEffect(() => {
        fetchRequests();

        //  Listen for new follow requests in real-time
        socket.on("newFollowRequest", (newRequest) => {
            setRequests((prev) => [newRequest, ...prev]);
        });

        // Cleanup to prevent duplicate listeners
        return () => {
            socket.off("newFollowRequest");
        };
    }, []);

    // Accept follow request
    const handleAccept = async (id) => {
        try {
            await axiosInstance.post(`/follow/accept`, { requestId: id });
            setRequests((prev) => prev.filter((req) => req._id !== id));
        } catch (err) {
            console.error("Error accepting follow request:", err);
        }
    };


    // Reject follow request
    const handleReject = async (id) => {
        try {
            await axiosInstance.post(`/follow/reject/${id}`);
            setRequests((prev) => prev.filter((req) => req._id !== id));
        } catch (err) {
            console.error("Error rejecting follow request:", err);
        }
    };

    return (
        <>
            <Navbar />
            <div className={styles.followRequestsContainer}>
                <h2>Follow Requests</h2>
                {requests.length === 0 && <p>No pending requests</p>}
                {requests.map((req) => (
                    <div key={req._id} className={styles.followRequestCard}>
                        <div className={styles.outer}>
                            <img
                                src={req.followedById?.profilePic.hundred || "/default-avatar.png"}
                                alt="profile"
                                className={styles.profilePic}
                            />
                            <div className={styles.inner}>
                                <h4 className={styles.userName}>{req.followedById?.name}</h4>
                                <p className={styles.postTime}>{new Date(req.createdAt).toLocaleString()}</p>
                            </div>
                        </div>
                        <div>
                            <button
                                onClick={() => handleAccept(req._id)}
                                className={styles.acceptBtn}
                            >
                                Accept
                            </button>
                            <button
                                onClick={() => handleReject(req._id)}
                                className={styles.rejectBtn}
                            >
                                Reject
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}

export default FollowRequests;
