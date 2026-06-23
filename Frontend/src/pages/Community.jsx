import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const CATEGORIES = [
  { id: 'all', label: '전체' },
  { id: 'free', label: '자유게시판', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)' },
  { id: 'tips', label: '노하우 & 팁', color: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
  { id: 'inquiries', label: '제안 및 문의', color: '#f97316', bg: 'rgba(249, 115, 22, 0.1)' }
];

function Community({ user }) {
  const [posts, setPosts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, [activeCategory]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const url = activeCategory === 'all' ? '/posts' : `/posts?category=${activeCategory}`;
      const res = await api.get(url);
      setPosts(res.data);
    } catch (err) {
      console.error('Failed to fetch posts', err);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryBadge = (catId) => {
    const cat = CATEGORIES.find(c => c.id === catId);
    if (!cat) return { label: catId, color: '#fff', bg: 'rgba(255,255,255,0.1)' };
    return { label: cat.label, color: cat.color, bg: cat.bg };
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '2.8rem', marginBottom: '0.5rem' }}>커뮤니티</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
            나만의 카드덱을 소개하고 암기 노하우를 공유해 보세요!
          </p>
        </div>
        {user ? (
          <Link to="/community/create" className="btn btn-primary">
            ✏️ 새 글 작성
          </Link>
        ) : (
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            로그인하면 글을 작성할 수 있습니다.
          </div>
        )}
      </div>

      {/* Category Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className="btn"
            style={{
              padding: '0.5rem 1.2rem',
              fontSize: '0.9rem',
              borderRadius: '20px',
              background: activeCategory === cat.id ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
              color: '#fff',
              border: '1px solid',
              borderColor: activeCategory === cat.id ? 'var(--primary)' : 'var(--surface-border)',
              boxShadow: activeCategory === cat.id ? '0 4px 12px rgba(99, 102, 241, 0.4)' : 'none',
              cursor: 'pointer'
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-secondary)' }}>로딩중...</div>
      ) : posts.length === 0 ? (
        <div className="glass-panel" style={{ padding: '5rem 2rem', textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)' }}>등록된 게시글이 없습니다.</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '0.95rem' }}>
            가장 먼저 첫 번째 글을 작성해 보세요!
          </p>
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--surface-border)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem 0.5rem', width: '120px' }}>구분</th>
                  <th style={{ padding: '1rem 0.5rem' }}>제목</th>
                  <th style={{ padding: '1rem 0.5rem', width: '150px' }}>작성자</th>
                  <th style={{ padding: '1rem 0.5rem', width: '150px' }}>작성일</th>
                </tr>
              </thead>
              <tbody>
                {posts.map(post => {
                  const badge = getCategoryBadge(post.category);
                  return (
                    <tr 
                      key={post.id} 
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '4px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                          color: badge.color,
                          background: badge.bg,
                          border: `1px solid ${badge.color}33`
                        }}>
                          {badge.label}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <Link 
                          to={`/community/posts/${post.id}`} 
                          style={{ color: 'var(--text-primary)', textDecoration: 'none', fontWeight: '500', transition: 'color 0.2s' }}
                          onMouseOver={e => e.target.style.color = 'var(--primary)'}
                          onMouseOut={e => e.target.style.color = 'var(--text-primary)'}
                        >
                          {post.title}
                        </Link>
                      </td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>
                        👤 {post.User?.username || '익명'}
                      </td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {formatDate(post.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Community;
