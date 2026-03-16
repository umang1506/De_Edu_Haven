import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { BACKEND_URL } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Camera, FileText, MessageSquare, Award, Clock, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import './Profile.css';

const Profile = () => {
  const { user, fetchMe } = useAuth();
  const [uploading, setUploading] = useState(false);
  
  if (!user) return <div className="container">Please login to view profile.</div>;

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setUploading(true);
    try {
      await api.post('/auth/me/avatar/', formData);
      await fetchMe();
    } catch (err) {
      alert('Failed to upload avatar');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="profile-container container animate-fade">
      <div className="profile-grid">
        {/* Sidebar Info */}
        <aside className="profile-sidebar">
          <div className="profile-info-card glass">
            <div className="avatar-section">
              <div className="profile-avatar">
                <img 
                  src={user.profile?.avatar ? `${BACKEND_URL}${user.profile.avatar}` : '/default-avatar.png'} 
                  alt={user.user.username} 
                />
                <label className="avatar-upload-btn">
                  <Camera size={18} />
                  <input type="file" hidden onChange={handleAvatarChange} disabled={uploading} />
                </label>
              </div>
              <h1>{user.user.username}</h1>
              <div className="role-tag">🎓 Student</div>
            </div>

            <div className="profile-stats-grid">
              <div className="stat-box">
                <span className="stat-val">{user.posts.length}</span>
                <span className="stat-label">Posts</span>
              </div>
              <div className="stat-box">
                <span className="stat-val">{user.comments.length}</span>
                <span className="stat-label">Comments</span>
              </div>
            </div>

            <div className="member-since">
              <Clock size={16} />
              <span>Joined recently</span>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="profile-main">
          <section className="profile-section">
            <div className="section-header">
              <FileText size={20} />
              <h2>My Posts</h2>
            </div>
            <div className="user-activity-list">
              {user.posts.length > 0 ? (
                user.posts.map(post => (
                  <Link key={post.id} to={`/posts/${post.id}`} className="activity-item glass">
                    <div className="item-content">
                      <div className="item-type">{post.post_type}</div>
                      <h3>{post.title}</h3>
                      <div className="item-meta">
                        {formatDistanceToNow(new Date(post.created_at))} ago • {post.comment_count} comments
                      </div>
                    </div>
                    <ArrowRight size={18} className="item-arrow" />
                  </Link>
                ))
              ) : (
                <div className="empty-state glass">No posts yet. Start sharing!</div>
              )}
            </div>
          </section>

          <section className="profile-section">
            <div className="section-header">
              <MessageSquare size={20} />
              <h2>My Comments</h2>
            </div>
            <div className="user-activity-list">
              {user.comments.length > 0 ? (
                user.comments.map(comment => (
                  <Link key={comment.id} to={`/posts/${comment.post}`} className="activity-item glass">
                    <div className="item-content">
                      <p className="comment-preview">"{comment.body.substring(0, 80)}{comment.body.length > 80 ? '...' : ''}"</p>
                      <div className="item-meta">
                        On post #{comment.post} • {formatDistanceToNow(new Date(comment.created_at))} ago
                      </div>
                    </div>
                    <ArrowRight size={18} className="item-arrow" />
                  </Link>
                ))
              ) : (
                <div className="empty-state glass">No comments yet.</div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Profile;
