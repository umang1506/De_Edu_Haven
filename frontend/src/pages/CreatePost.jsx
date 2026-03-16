import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { PenTool, Check, AlertCircle, ChevronDown } from 'lucide-react';
import './CreatePost.css';

const CreatePost = () => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [postType, setPostType] = useState('discussion');
  const [tags, setTags] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const postTypes = [
    { value: 'discussion', label: '📝 Discussion', color: '#0d9488' },
    { value: 'question', label: '❓ Question', color: '#8b5cf6' },
    { value: 'resource', label: '📚 Resource', color: '#3b82f6' },
    { value: 'meme', label: '😄 Meme / Casual', color: '#f59e0b' },
    { value: 'news', label: '📰 News / Article', color: '#10b981' },
    { value: 'poll', label: '📊 Poll', color: '#ef4444' }
  ];

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    
    try {
      const tagList = tags.split(',').map(t => t.trim()).filter(t => t !== '');
      const res = await api.post('/posts/', { 
        title, 
        body, 
        post_type: postType,
        tag_names: tagList 
      });
      navigate(`/posts/${res.data.id}`);
    } catch (err) {
      setError('Failed to create post. Please check all fields.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="create-post-container container animate-fade">
      <div className="create-post-card glass">
        <div className="card-header">
          <PenTool className="header-icon" />
          <h1>Create New Post</h1>
          <p>Share your knowledge or ask a question to the community.</p>
        </div>

        {error && (
          <div className="error-msg">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <label>Post Type</label>
            <div className="type-selector">
              {postTypes.map(type => (
                <div 
                  key={type.value}
                  className={`type-option ${postType === type.value ? 'selected' : ''}`}
                  onClick={() => setPostType(type.value)}
                  style={{ '--type-color': type.color }}
                >
                  {type.label}
                  {postType === type.value && <Check size={14} className="check-icon" />}
                </div>
              ))}
            </div>
          </div>

          <div className="form-section">
            <label>Title</label>
            <input 
              type="text" 
              placeholder="Give your post a clear, descriptive title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={255}
            />
          </div>

          <div className="form-section">
            <label>Tags</label>
            <input 
              type="text" 
              placeholder="e.g. math, physics, study-tips (separate by commas)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          <div className="form-section">
            <label>Content</label>
            <textarea 
              placeholder="What do you want to share? Use line breaks to format your text."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              rows={12}
            ></textarea>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-btn" 
              onClick={() => navigate('/')}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="publish-btn" 
              disabled={submitting}
            >
              {submitting ? 'Publishing...' : 'Publish Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePost;
