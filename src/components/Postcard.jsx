import { useState, useEffect } from 'react';
import styles from './PostCard.module.css';
import { FaThumbsUp, FaRegThumbsUp, FaRegComment } from 'react-icons/fa';
import axiosInstance from "../utills/axiosInstance";
import socket from '../socket';
import toast from 'react-hot-toast';
import { useUser } from '../context/UserContext';




function PostCard({ post, followStatus, onFollowStatusChange }) {
  const formattedDate = new Date(post.createdAt).toLocaleString();
  const [liked, setLiked] = useState(post.isLiked || false);
  const [likeCount, setLikeCount] = useState(post.likeCount || 0);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");

  const [replies, setReplies] = useState({});
  const [showReplies, setShowReplies] = useState({});
  const [replyInputs, setReplyInputs] = useState({});
  const [showReplyForm, setShowReplyForm] = useState({});


  const { user } = useUser();
  // console.log(user)


  useEffect(() => {
    //  Listen for accept event
    socket.on("followRequestAccepted", ({ followedId, status }) => {
      if (followedId === post.userId._id) {
        onFollowStatusChange(followedId, status);
        toast.success("Your follow request was accepted!");
      }
    });

    // ✅ Listen for reject event
    socket.on("followRequestRejected", ({ followedId, status }) => {
      if (followedId === post.userId._id) {
        onFollowStatusChange(followedId, status);
        toast.error("Your follow request was rejected.");
      }
    });

    return () => {
      socket.off("followRequestAccepted");
      socket.off("followRequestRejected");
    };
  }, [post.userId._id]);


  useEffect(() => {
    const handleNewReply = ({ commentId: updatedCommentId, reply }) => {
      setReplies(prevReplies => {
        const commentReplies = prevReplies[updatedCommentId] || [];
        return {
          ...prevReplies,
          [updatedCommentId]: [reply, ...commentReplies],
        };
      });
    };

    socket.on('replyAdded', handleNewReply);

    return () => {
      socket.off('replyAdded', handleNewReply);
    };
  }, []);



  useEffect(() => {
    const handleNewComment = ({ postId: updatedPostId, comment }) => {
      if (updatedPostId === post._id) {
        // Insert new comment at top if it's a top-level comment (no parentId)
        if (!comment.parentId) {
          setComments(prevComments => [comment, ...prevComments]);
        } else {
          // It's a reply to a comment — update replies state
          setReplies(prevReplies => {
            const parentReplies = prevReplies[comment.parentId] || [];
            return {
              ...prevReplies,
              [comment.parentId]: [comment, ...parentReplies],
            };
          });
        }
      }
    };

    socket.on("commentAdded", handleNewComment);

    return () => {
      socket.off("commentAdded", handleNewComment);
    };
  }, [post._id]);


  useEffect(() => {
    const handleLikeUpdate = ({ postId, likeCount: newCount, likerId, liked }) => {
      // Only update the post if it matches this card
      if (postId === post._id) {
        setLikeCount(newCount);
        if (likerId !== user?._id && liked && user?._id === post.userId?._id) {
          toast.success("Someone  liked your post");
        }
      }
    };

    socket.on("likeUpdated", handleLikeUpdate);

    return () => {
      socket.off("likeUpdated", handleLikeUpdate); // Clean up on unmount
    };
  }, [post._id, user?._id, post.userId?._id, liked]);



  const fetchReplies = async (commentId) => {
    try {
      const res = await axiosInstance.get(`/commentreply/${commentId}/replies`);

      setReplies(prev => ({ ...prev, [commentId]: res.data.replies }));
      setShowReplies(prev => ({ ...prev, [commentId]: true }));
    } catch (err) {
      console.error('Error fetching replies', err);
    }
  };

  const toggleReplies = (commentId) => {
    if (!showReplies[commentId]) {
      fetchReplies(commentId);
    } else {
      setShowReplies(prev => ({ ...prev, [commentId]: false }));
    }
  };

  const handleReplyChange = (commentId, text) => {
    setReplyInputs(prev => ({ ...prev, [commentId]: text }));
  };


  const handleReplySubmit = async (commentId) => {
    if (!replyInputs[commentId]?.trim()) return;

    try {

      await axiosInstance.post(`/commentreply/${commentId}/replies`, {
        text: replyInputs[commentId],
      });


      // Clear input after sending
      setReplyInputs(prev => ({ ...prev, [commentId]: '' }));

      // No need to update replies here; socket event will handle it

    } catch (err) {
      console.error('Error adding reply', err);
    }
  };



  const handleLike = async () => {
    try {
      const res = await axiosInstance.put(`/posts/${post._id}/like`);

      setLiked(res.data.liked);
      setLikeCount(res.data.likeCount);
    } catch (err) {
      console.error(err);
    }
  };


  const fetchComments = async () => {
    try {
      const res = await axiosInstance.get(`/comment/${post._id}/comments`);

      setComments(res.data.comments);
    } catch (err) {
      console.error("Error fetching comments", err);
    }
  };


  const toggleComments = () => {
    if (!showComments) fetchComments();  // only fetch on open
    setShowComments(!showComments);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await axiosInstance.post(`/comment/${post._id}/comments`, {
        text: newComment,
      });

      setComments(prev => [res.data.comment, ...prev]);
      setNewComment("");
    } catch (err) {
      console.error("Error adding comment", err);
    }
  };

  // const handlefollow = async () => {
  //   try {
  //     const res = await axiosInstance.post(`/follow/request`, {
  //       followedId: post.userId._id,
  //     })
  //     toast.success(`Follow request sent with status ${res.data.status}`)
  //     onFollowStatusChange(post.userId._id, res.data.status);
  //     // setFollowStatus(res.data.status);
  //     console.log(`${res.data.status}`)
  //     return res.data.status;
  //     // console.log(post.userId._id);
  //   } catch (err) {
  //     toast.error(err.message)
  //     console.error("Error follow request : ", err);
  //   }
  // }

const handlefollow = async () => {
  try {
    if (followStatus === "following" || followStatus === "accepted") {
      // Unfollow action
      await axiosInstance.post(`/follow/unfollow`, {
        unfollowedId: post.userId._id,
      });
      toast.success("You unfollowed the user");
      onFollowStatusChange(post.userId._id, "follow"); // Set back to "follow" or whatever default you use
    } else if (followStatus === "pending") {
      // Optionally handle cancel follow request if your API supports it
      toast("Follow request is pending");
    } else {
      // Follow request
      const res = await axiosInstance.post(`/follow/request`, {
        followedId: post.userId._id,
      });
      toast.success(`Follow request sent with status ${res.data.status}`);
      onFollowStatusChange(post.userId._id, res.data.status);
    }
  } catch (err) {
    toast.error(err.message);
    console.error("Error follow request : ", err);
  }
};


  const profilePic = post.userId?.profilePic
    ? `${post.userId.profilePic.hundred}`
    : "https://www.w3schools.com/howto/img_avatar.png";

  return (
    <div className={styles.postCard}>
      <div className={styles.postHeader}>
        <div className={styles.div}>
          <img
            src={profilePic}
            alt="User Avatar"
            className={styles.userAvatar}
          />
          <div>
            <h4 className={styles.userName}>{post.userId?.name || "Anonymous"}</h4>
            <p className={styles.postTime}>{formattedDate}</p>
          </div>
        </div>

        {user && post.userId?._id !== user._id && (
          <button
            className={styles.button}
            onClick={handlefollow}
            disabled={followStatus === "pending" }
          >
            {followStatus === "pending" ? "Pending" :
              followStatus === "following" || followStatus === "accepted" ? "Following" :
                "Follow"}
          </button>

        )}


      </div>

      <div className={styles.postContent}>
        <h3>{post.title}</h3>
        <p>{post.description}</p>
      </div>

      {post.mediaUrl && post.mediaType && (
        <div className={styles.postMedia}>
          {post.mediaType === 'video' ? (
            <video controls className={styles.videoPlayer}>
              <source src={post.mediaUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          ) : (
            <img src={post.mediaUrl} alt={post.title} className={styles.imageMedia} />
          )}
        </div>
      )}



      <div className={styles.postActions}>
        <button className={styles.iconButton} onClick={handleLike}>
          {liked ? <FaThumbsUp /> : <FaRegThumbsUp size={22} />} {likeCount}
          <span className={styles.likedUsersAvatars}>
            {post.likedUsers?.map(user => (
              <img
                key={user._id}
                src={`${user.profilePic.hundred}`}
                alt={user.name}
                className={styles.likedUserAvatar}
                title={user.name}
              />
            ))}
          </span>
        </button>

        <button className={styles.iconButton} onClick={toggleComments}>
          <FaRegComment size={22} />
        </button>


      </div>

      {showComments && (
        <div className={styles.commentsSection}>
          <form onSubmit={handleCommentSubmit} className={styles.commentForm}>
            <input
              type="text"
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className={styles.commentInput}
            />
            <button type="submit" className={styles.commentButton}>Comment</button>
          </form>

          <div className={styles.commentList}>
            {comments.map((comment) => (
              <div key={comment._id} className={styles.comment}>
                <img
                  src={`${user.profilePic.hundred}`}///user.profilePic.hundred
                  alt={comment.user.name}
                  className={styles.commentAvatar}
                />

                <div className={styles.commentBody}>
                  <div className={styles.commentText}>
                    <span className={styles.commentUsername}>{comment.user.name}</span> {comment.text}
                  </div>
                  <span className={styles.commentTime}>
                    {new Date(comment.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>


                  <div style={{ display: 'flex', gap: '16px', marginTop: '4px' }}>

                    <button
                      className={styles.viewRepliesBtn}
                      onClick={() =>
                        setShowReplyForm(prev => ({
                          ...prev,
                          [comment._id]: !prev[comment._id],
                        }))
                      }
                    >
                      {showReplyForm[comment._id] ? "Cancel" : "Reply"}
                    </button>


                    <button
                      className={styles.viewRepliesBtn}
                      onClick={() => toggleReplies(comment._id)}
                    >
                      {showReplies[comment._id]
                        ? "Hide replies"
                        : (replies[comment._id]?.length || 0) > 0
                          ? `View ${replies[comment._id].length} replies`
                          : "View replies"}
                    </button>
                  </div>

                  {/*  Reply input under the comment */}
                  {showReplyForm[comment._id] && (
                    <form
                      className={styles.replyForm}
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleReplySubmit(comment._id);
                      }}
                    >
                      <input
                        type="text"
                        className={styles.replyInput}
                        placeholder="Reply..."
                        value={replyInputs[comment._id] || ""}
                        onChange={(e) =>
                          handleReplyChange(comment._id, e.target.value)
                        }
                      />
                      <button type="submit" className={styles.replyButton}>Reply</button>
                    </form>
                  )}

                  {/* Show replies if expanded */}
                  {showReplies[comment._id] && (
                    <div className={styles.replyList}>
                      {(replies[comment._id] || []).map((reply) => (
                        <div key={reply._id} className={styles.reply}>
                          <img
                            src={`${user.profilePic.hundred}`}
                            alt={reply.user.name}
                            className={styles.replyAvatar}
                          />
                          <div>
                            <div className={styles.replyText}>
                              <span className={styles.commentUsername}>{reply.user.name}</span> {reply.text}
                            </div>
                            <span className={styles.commentTime}>
                              {new Date(reply.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>

                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            ))}
          </div>

        </div>
      )}

    </div>
  );
}

export default PostCard;
