import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Clock, User as UserIcon, Send, Trash2, Edit2, CheckCircle, ArrowUpCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import './PostDetail.css';

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPostAndComments();
  }, [id]);

  const fetchPostAndComments = async () => {
    setLoading(true);
    try {
      const [postRes, commentRes] = await Promise.all([
        api.get(`/posts/${id}/`),
        api.get(`/posts/${id}/comments/`)
      ]);
      setPost(postRes.data);
      setComments(commentRes.data);
    } catch (err) {
      console.error('Failed to fetch post');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (type) => {
    try {
      const res = await api.post(`/posts/${id}/${type}/`);
      setPost(prev => ({ ...prev, vote_score: res.data.vote_score }));
    } catch (err) {
      console.error('Voting failed');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post('/posts/comments/', { post: id, body: newComment });
      setComments([res.data, ...comments]);
      setNewComment('');
      // Update local post comment count
      setPost(prev => ({ ...prev, comment_count: prev.comment_count + 1 }));
    } catch (err) {
      alert('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePost = async () => {
    if (window.confirm('Delete this post permanently?')) {
      try {
        await api.delete(`/posts/${id}/`);
        navigate('/');
      } catch (err) {
        alert('Failed to delete post');
      }
    }
  };

  if (loading) return <div className="container">Loading post...</div>;
  if (!post) return null;

  return (
    <div className="post-detail-container container animate-fade">
      <div className="post-detail-layout">
        <div className="vote-sidebar-large glass">
          <button className="vote-btn" onClick={() => handleVote('upvote')}>
            <ArrowUpCircle size={28} />
          </button>
          <span className="vote-count">{post.vote_score || 0}</span>
          <button className="vote-btn" onClick={() => handleVote('downvote')}>
            <ArrowUpCircle size={28} style={{ transform: 'rotate(180deg)' }} />
          </button>
        </div>
        
        <article className="post-main glass">
          <header className="post-detail-header">
            <div className="post-type-badge">{post.post_type}</div>
            <h1>{post.title}</h1>
            <div className="post-header-meta">
              <div className="author-info">
                <UserIcon size={18} />
                <span>{post.author_username}</span>
              </div>
              <div className="date-info">
                <Clock size={16} />
                {formatDistanceToNow(new Date(post.created_at))} ago
              </div>
              {user?.user?.id === post.author && (
                <div className="post-actions">
                  <button className="icon-btn delete" onClick={handleDeletePost}>
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </div>
          </header>

          <div className="post-content">
            {post.body.split('\n').map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <div className="post-tags-large">
            {post.tags && post.tags.map(tag => (
              <span key={tag.id} className="tag-large">#{tag.name}</span>
            ))}
          </div>
        </article>
      </div>

      <section className="comments-section">
        <div className="comments-header">
          <MessageSquare size={20} />
          <h2>Comments ({comments.length})</h2>
        </div>

        {user ? (
          <form className="comment-form glass" onSubmit={handleAddComment}>
            <textarea 
              placeholder="What are your thoughts?"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              required
            ></textarea>
            <div className="form-footer">
              <button type="submit" className="send-btn" disabled={submitting}>
                <Send size={18} />
                {submitting ? 'Posting...' : 'Post Comment'}
              </button>
            </div>
          </form>
        ) : (
          <div className="login-prompt glass">
            Join the conversation! <Link to="/login">Login</Link> to post a comment.
          </div>
        )}

        <div className="comments-list">
          {comments.map(comment => (
            <div key={comment.id} className="comment-item glass animate-fade">
              <div className="comment-meta">
                <span className="comment-author">@{comment.author_username}</span>
                <span className="dot">•</span>
                <span className="comment-date">{formatDistanceToNow(new Date(comment.created_at))} ago</span>
              </div>
              <p className="comment-body">{comment.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default PostDetail;
