import Loader from "../components/loader";
import { useEffect, useState } from "react";
import axios from "axios";
import axiosInstance from "../utills/axiosInstance";
import Navbar from "../components/Navbar";
import PostCard from '../components/Postcard';
import { getToken } from "../utills/auth";
import './Home.css';

function Home() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const [followStatusMap, setFollowStatusMap] = useState({});

  const fetchFollowStatuses = async (fetchedPosts) => {
    try {
      // 1. Collect unique user IDs
      const userIds = [...new Set(fetchedPosts.map(p => p.userId._id))];

      // 2. Make requests to backend for each user ID
      const statusMap = {};
      for (const id of userIds) {
        try {
          const res = await axiosInstance.get(`/follow/status/${id}`);
          statusMap[id] = res.data.status;   // backend should return something like: {status: "pending"}
        } catch (err) {
          // if user is not followed, fallback to "Follow"
          statusMap[id] = "Follow";
        }
      }

      // 3. Update global followStatusMap
      setFollowStatusMap(prev => ({
        ...prev,
        ...statusMap
      }));
    } catch (err) {
      console.error("Error fetching follow statuses", err);
    }
  };

  const handleGlobalFollow = (userId, status) => {
    setFollowStatusMap(prev => ({
      ...prev,
      [userId]: status
    }));
  };

  const fetchPosts = async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const res = await axiosInstance.get(`/posts/all?page=${page}`);

      if (res.data.length === 0) {
        setHasMore(false);
      } else {
        setPosts(prev => [...prev, ...res.data]);
        setPage(prev => prev + 1);
        await fetchFollowStatuses(res.data);
      }
    } catch (err) {
      console.error("Error loading posts", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop + 200 >=
        document.documentElement.scrollHeight &&
        !loading
      ) {
        fetchPosts();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading]);


  return (
    <>
      {loading && <Loader />}
      <Navbar />
      <div className="home-container">
        {posts.map((post) => (
          // <PostCard key={post._id} post={post} />
          <PostCard 
            key={post._id} 
            post={post}
            followStatus={followStatusMap[post.userId._id] || "Follow"} 
            onFollowStatusChange={handleGlobalFollow} // pass callback
          />
        ))}
        {loading && <p>Loading...</p>}
        {!hasMore && <p>No more posts</p>}
      </div>
    </>
  );
}

export default Home;
