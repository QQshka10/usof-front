// PostList.js

import React from 'react';
import PostCard from './PostCard';
import './PostList.css';

const PostList = ({ posts }) => {
  if (!posts || posts.length === 0) {
    return (
      <div className="no-posts">
        <h3>No posts found</h3>
        <p>Be the first to create a post!</p>
      </div>
    );
  }

  return (
    <div className="post-list">
      {posts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
};

export default PostList;