import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import './AdminPanel.css';

const AdminPanel = () => {
  const [activeSection, setActiveSection] = useState('users');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState({});
  const { user } = useSelector((state) => state.auth);

  const API_BASE = 'http://localhost:3000/admin/api';

  // Функции API
  const apiGet = async (url) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_BASE}${url}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    if (!res.ok) throw new Error(`API request failed: ${res.status}`);
    return res.json();
  };

  const apiPost = async (url, data) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`API request failed: ${res.status}`);
    return res.json();
  };

  const apiPut = async (url, data) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`API request failed: ${res.status}`);
    return res.json();
  };

  const apiDelete = async (url) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!res.ok) throw new Error(`API request failed: ${res.status}`);
    return res.json();
  };

  // Загрузка данных
  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await apiGet(`/${activeSection}`);
      setData(result);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert(`Failed to load ${activeSection}: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeSection]);

  // Обработчики
  const handleAdd = () => {
    setModalData({});
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setModalData(item);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await apiDelete(`/${activeSection}/${id}`);
        fetchData();
      } catch (error) {
        alert(`Failed to delete item: ${error.message}`);
      }
    }
  };

  const handleSave = async (formData) => {
    try {
      if (modalData.id) {
        await apiPut(`/${activeSection}/${modalData.id}`, formData);
      } else {
        await apiPost(`/${activeSection}`, formData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert(`Failed to save item: ${error.message}`);
    }
  };

  // Рендер таблицы в зависимости от секции
  const renderTable = () => {
    if (loading) return <div className="loading">Loading...</div>;
    if (!data.length) return <div className="no-data">No data available</div>;

    const commonColumns = {
      users: ['ID', 'Login', 'Email', 'Role', 'Rating', 'Actions'],
      posts: ['ID', 'Title', 'Author', 'Status', 'Comments', 'Created', 'Actions'],
      categories: ['ID', 'Title', 'Description', 'Posts Count', 'Actions'],
      comments: ['ID', 'Post', 'Author', 'Content', 'Status', 'Created', 'Actions'],
      reports: ['ID', 'Type', 'Target', 'Reporter', 'Status', 'Reason', 'Actions'],
      tutorials: ['ID', 'Title', 'URL', 'Description', 'Created', 'Actions'],
      likes: ['ID', 'Type', 'Target', 'Author', 'Content', 'Actions']
    };

    const renderRow = (item) => {
      switch (activeSection) {
        case 'users':
          return (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.login}</td>
              <td>{item.email}</td>
              <td>{item.role}</td>
              <td>{item.rating}</td>
              <td>
                <button className="btn-edit" onClick={() => handleEdit(item)}>Edit</button>
                <button className="btn-delete" onClick={() => handleDelete(item.id)}>Delete</button>
              </td>
            </tr>
          );

        case 'posts':
          return (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.title}</td>
              <td>{item.author_name}</td>
              <td>{item.status}</td>
              <td>{item.comments_count}</td>
              <td>{new Date(item.created_at).toLocaleDateString()}</td>
              <td>
                <button className="btn-edit" onClick={() => handleEdit(item)}>Edit</button>
                <button className="btn-delete" onClick={() => handleDelete(item.id)}>Delete</button>
              </td>
            </tr>
          );

        case 'categories':
          return (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.title}</td>
              <td>{item.description || '-'}</td>
              <td>{item.posts_count}</td>
              <td>
                <button className="btn-edit" onClick={() => handleEdit(item)}>Edit</button>
                <button className="btn-delete" onClick={() => handleDelete(item.id)}>Delete</button>
              </td>
            </tr>
          );

        case 'comments':
          return (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.post_title}</td>
              <td>{item.author_name}</td>
              <td>{item.content?.substring(0, 50)}...</td>
              <td>{item.status}</td>
              <td>{new Date(item.created_at).toLocaleDateString()}</td>
              <td>
                <button className="btn-edit" onClick={() => handleEdit(item)}>Edit</button>
                <button className="btn-delete" onClick={() => handleDelete(item.id)}>Delete</button>
              </td>
            </tr>
          );

        case 'reports':
          return (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.target_type}</td>
              <td>{item.target_content}</td>
              <td>{item.reporter_name}</td>
              <td>{item.status}</td>
              <td>{item.reason?.substring(0, 30)}...</td>
              <td>
                <button className="btn-edit" onClick={() => handleEdit(item)}>Edit</button>
                <button className="btn-delete" onClick={() => handleDelete(item.id)}>Delete</button>
              </td>
            </tr>
          );

        case 'tutorials':
          return (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.title}</td>
              <td><a href={item.url} target="_blank" rel="noopener noreferrer">Link</a></td>
              <td>{item.description || '-'}</td>
              <td>{new Date(item.created_at).toLocaleDateString()}</td>
              <td>
                <button className="btn-edit" onClick={() => handleEdit(item)}>Edit</button>
                <button className="btn-delete" onClick={() => handleDelete(item.id)}>Delete</button>
              </td>
            </tr>
          );

        case 'likes':
          return (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.type}</td>
              <td>{item.target_type}</td>
              <td>{item.author_name}</td>
              <td>{item.target_content}</td>
              <td>
                <button className="btn-edit" onClick={() => handleEdit(item)}>Edit</button>
                <button className="btn-delete" onClick={() => handleDelete(item.id)}>Delete</button>
              </td>
            </tr>
          );

        default:
          return null;
      }
    };

    return (
      <table>
        <thead>
          <tr>
            {commonColumns[activeSection]?.map(column => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map(renderRow)}
        </tbody>
      </table>
    );
  };

  return (
    <div className="admin-panel">
      <div className="sidebar">
        <h2>Admin Panel</h2>
        <ul>
          {['users', 'posts', 'categories', 'comments', 'reports', 'tutorials', 'likes'].map(section => (
            <li key={section}>
              <a 
                href="#" 
                className={activeSection === section ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveSection(section);
                }}
              >
                {section.charAt(0).toUpperCase() + section.slice(1)}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="content">
        <h1>{activeSection.charAt(0).toUpperCase() + activeSection.slice(1)} Management</h1>
        
        <button className="btn-add" onClick={handleAdd}>
          Add New
        </button>

        {renderTable()}

        {showModal && (
          <AdminModal 
            section={activeSection}
            data={modalData}
            onSave={handleSave}
            onClose={() => setShowModal(false)}
          />
        )}
      </div>
    </div>
  );
};

// Компонент модального окна
const AdminModal = ({ section, data, onSave, onClose }) => {
  const [formData, setFormData] = useState(data);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const renderFormFields = () => {
    switch (section) {
      case 'users':
        return (
          <>
            <input type="text" placeholder="Login" value={formData.login || ''} onChange={(e) => handleChange('login', e.target.value)} />
            <input type="email" placeholder="Email" value={formData.email || ''} onChange={(e) => handleChange('email', e.target.value)} />
            <input type="text" placeholder="Full Name" value={formData.full_name || ''} onChange={(e) => handleChange('full_name', e.target.value)} />
            <select value={formData.role || 'user'} onChange={(e) => handleChange('role', e.target.value)}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <input type="number" placeholder="Rating" value={formData.rating || 0} onChange={(e) => handleChange('rating', parseInt(e.target.value))} />
          </>
        );

      case 'posts':
        return (
          <>
            <input type="text" placeholder="Title" value={formData.title || ''} onChange={(e) => handleChange('title', e.target.value)} />
            <textarea placeholder="Content" value={formData.content || ''} onChange={(e) => handleChange('content', e.target.value)} />
            <select value={formData.status || 'active'} onChange={(e) => handleChange('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </>
        );

      case 'categories':
        return (
          <>
            <input type="text" placeholder="Title" value={formData.title || ''} onChange={(e) => handleChange('title', e.target.value)} />
            <textarea placeholder="Description" value={formData.description || ''} onChange={(e) => handleChange('description', e.target.value)} />
          </>
        );

      case 'comments':
        return (
          <>
            <input type="number" placeholder="Post ID" value={formData.post_id || ''} onChange={(e) => handleChange('post_id', parseInt(e.target.value))} />
            <textarea placeholder="Content" value={formData.content || ''} onChange={(e) => handleChange('content', e.target.value)} />
            <select value={formData.status || 'active'} onChange={(e) => handleChange('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </>
        );

      case 'reports':
        return (
          <>
            <select value={formData.target_type || 'post'} onChange={(e) => handleChange('target_type', e.target.value)}>
              <option value="post">Post</option>
              <option value="comment">Comment</option>
            </select>
            <input type="number" placeholder="Target ID" value={formData.target_id || ''} onChange={(e) => handleChange('target_id', parseInt(e.target.value))} />
            <textarea placeholder="Reason" value={formData.reason || ''} onChange={(e) => handleChange('reason', e.target.value)} />
            <select value={formData.status || 'pending'} onChange={(e) => handleChange('status', e.target.value)}>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="rejected">Rejected</option>
            </select>
          </>
        );

      case 'tutorials':
        return (
          <>
            <input type="text" placeholder="Title" value={formData.title || ''} onChange={(e) => handleChange('title', e.target.value)} />
            <input type="url" placeholder="URL" value={formData.url || ''} onChange={(e) => handleChange('url', e.target.value)} />
            <textarea placeholder="Description" value={formData.description || ''} onChange={(e) => handleChange('description', e.target.value)} />
          </>
        );

      case 'likes':
        return (
          <>
            <select value={formData.type || 'like'} onChange={(e) => handleChange('type', e.target.value)}>
              <option value="like">Like</option>
              <option value="dislike">Dislike</option>
            </select>
            <select value={formData.target_type || 'post'} onChange={(e) => handleChange('target_type', e.target.value)}>
              <option value="post">Post</option>
              <option value="comment">Comment</option>
            </select>
            <input type="number" placeholder="Post ID" value={formData.post_id || ''} onChange={(e) => handleChange('post_id', parseInt(e.target.value))} />
            <input type="number" placeholder="Comment ID" value={formData.comment_id || ''} onChange={(e) => handleChange('comment_id', parseInt(e.target.value))} />
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>{data.id ? 'Edit' : 'Add'} {section.slice(0, -1)}</h2>
        <form onSubmit={handleSubmit}>
          {renderFormFields()}
          <div className="modal-actions">
            <button type="submit" className="btn-add">Save</button>
            <button type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminPanel;