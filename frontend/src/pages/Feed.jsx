import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/api';
import { MessageSquare, Clock, ArrowUpCircle, Flame, Sparkles, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import './Feed.css';

const PostCard = ({ post }) => {
  const [score, setScore] = useState(post.vote_score || 0);
  const typeColors = {
    discussion: '#0d9488',
    question: '#8b5cf6',
    resource: '#3b82f6',
    meme: '#f59e0b',
    news: '#10b981',
    poll: '#ef4444'
  };

  const handleVote = async (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await api.post(`/posts/${post.id}/${type}/`);
      setScore(res.data.vote_score);
    } catch (err) {
      console.error('Voting failed');
    }
  };

  return (
    <div className="post-card-wrapper">
      <div className="vote-sidebar">
        <button className="vote-btn up" onClick={(e) => handleVote(e, 'upvote')}>
          <ArrowUpCircle size={20} />
        </button>
        <span className="vote-count">{score}</span>
        <button className="vote-btn down" onClick={(e) => handleVote(e, 'downvote')}>
          <ArrowUpCircle size={20} style={{ transform: 'rotate(180deg)' }} />
        </button>
      </div>
      <Link to={`/posts/${post.id}`} className="post-card glass animate-fade">
        <div className="post-type-tag" style={{ backgroundColor: typeColors[post.post_type] }}>
          {post.post_type}
        </div>
        <div className="post-card-body">
          <h3 className="post-title">{post.title}</h3>
          <p className="post-preview">{post.body.substring(0, 160)}{post.body.length > 160 ? '...' : ''}</p>
          <div className="post-tags">
            {post.tags && post.tags.map(tag => (
              <span key={tag.id} className="tag">#{tag.name}</span>
            ))}
          </div>
        </div>
        <div className="post-footer">
          <div className="post-meta">
            <span className="post-author">@{post.author_username}</span>
            <span className="dot">•</span>
            <span className="post-date">
              <Clock size={14} />
              {formatDistanceToNow(new Date(post.created_at))} ago
            </span>
          </div>
          <div className="post-stats">
            <div className="stat">
              <MessageSquare size={16} />
              <span>{post.comment_count}</span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('hot');
  const location = useLocation();

  useEffect(() => {
    fetchPosts();
  }, [filter, location.search]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const searchParams = new URLSearchParams(location.search);
      const search = searchParams.get('search');
      const tag = searchParams.get('tag');

      let url = '/posts/';
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (tag) params.append('tag', tag);
      
      const queryString = params.toString();
      if (queryString) url += `?${queryString}`;

      const res = await api.get(url);
      setPosts(res.data);
    } catch (err) {
      console.error('Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feed-container container">
      <header className="feed-header">
        <h1>Global Feed</h1>
        <div className="feed-filters glass">
          <button 
            className={filter === 'hot' ? 'active' : ''} 
            onClick={() => setFilter('hot')}
          >
            <Flame size={18} />
            Hot
          </button>
          <button 
            className={filter === 'new' ? 'active' : ''} 
            onClick={() => setFilter('new')}
          >
            <Sparkles size={18} />
            New
          </button>
          <button 
            className={filter === 'top' ? 'active' : ''} 
            onClick={() => setFilter('top')}
          >
            <ArrowUpCircle size={18} />
            Top
          </button>
          <button 
            className={filter === 'rising' ? 'active' : ''} 
            onClick={() => setFilter('rising')}
          >
            <TrendingUp size={18} />
            Rising
          </button>
        </div>
      </header>

      {loading ? (
        <div className="skeletons">
          {[1,2,3,4].map(i => <div key={i} className="skeleton-card glass"></div>)}
        </div>
      ) : (
        <div className="posts-grid">
          {posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Feed;
