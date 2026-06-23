import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';

const CATEGORIES = [
  { id: 'free', label: '자유게시판', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)' },
  { id: 'tips', label: '노하우 & 팁', color: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
  { id: 'inquiries', label: '제안 및 문의', color: '#f97316', bg: 'rgba(249, 115, 22, 0.1)' }
];

function PostDetail({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/posts/${id}`);
      setPost(res.data);
      setComments(res.data.Comments || []);
    } catch (err) {
      console.error('Failed to fetch post details', err);
      alert('게시글을 불러오는 데 실패했습니다.');
      navigate('/community');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async () => {
    if (!confirm('정말 이 게시글을 삭제하시겠습니까?')) return;
    try {
      await api.delete(`/posts/${id}`);
      alert('게시글이 삭제되었습니다.');
      navigate('/community');
    } catch (err) {
      console.error('Failed to delete post', err);
      alert('게시글 삭제에 실패했습니다.');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await api.post(`/posts/${id}/comments`, { content: newComment });
      setComments([...comments, res.data]);
      setNewComment('');
    } catch (err) {
      console.error('Failed to add comment', err);
      alert('댓글 등록에 실패했습니다.');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!confirm('댓글을 삭제하시겠습니까?')) return;
    try {
      await api.delete(`/posts/comments/${commentId}`);
      setComments(comments.filter(c => c.id !== commentId));
    } catch (err) {
      console.error('Failed to delete comment', err);
      alert('댓글 삭제에 실패했습니다.');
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>로딩중...</div>;
  if (!post) return null;

  const badge = getCategoryBadge(post.category);
  const isPostAuthor = user && post.user_id === user.id;

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto', padding: '2rem 0' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/community')} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
          ← 목록으로 돌아가기
        </button>
      </div>

      {/* Main Post Section */}
      <div className="glass-panel" style={{ padding: '2.5rem', marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1rem' }}>
          <span style={{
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
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            👤 {post.User?.username || '익명'} • {formatDate(post.created_at)}
          </span>
        </div>

        <h1 style={{ fontSize: '2.2rem', marginBottom: '2rem', lineHeight: '1.3' }}>
          {post.title}
        </h1>

        <div style={{ 
          fontSize: '1.05rem', 
          lineHeight: '1.7', 
          whiteSpace: 'pre-wrap', 
          color: 'var(--text-primary)',
          borderTop: '1px solid var(--surface-border)',
          paddingTop: '2rem',
          minHeight: '200px'
        }}>
          {post.content}
        </div>

        {isPostAuthor && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem', borderTop: '1px solid var(--surface-border)', paddingTop: '1.5rem' }}>
            <button 
              onClick={handleDeletePost} 
              className="btn btn-secondary" 
              style={{ borderColor: 'var(--danger)', color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.05)' }}
            >
              🗑️ 글 삭제
            </button>
          </div>
        )}
      </div>

      {/* Comments Section */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--surface-border)', paddingBottom: '0.5rem' }}>
          💬 댓글 ({comments.length})
        </h3>

        {/* Comments List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
          {comments.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1.5rem 0' }}>
              아직 댓글이 없습니다. 첫 댓글을 작성해 보세요!
            </div>
          ) : (
            comments.map(comment => {
              const isCommentAuthor = user && comment.user_id === user.id;
              return (
                <div 
                  key={comment.id} 
                  style={{ 
                    padding: '1rem', 
                    borderRadius: '8px', 
                    background: 'rgba(255,255,255,0.02)', 
                    border: '1px solid rgba(255,255,255,0.03)',
                    position: 'relative'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
                      👤 {comment.User?.username || '익명'}
                    </span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                      {formatDate(comment.created_at)}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.95rem', lineHeight: '1.5', whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>
                    {comment.content}
                  </p>
                  
                  {isCommentAuthor && (
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      style={{
                        position: 'absolute',
                        right: '1rem',
                        bottom: '0.8rem',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--danger)',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        opacity: 0.7
                      }}
                      onMouseOver={e => e.target.style.opacity = 1}
                      onMouseOut={e => e.target.style.opacity = 0.7}
                    >
                      삭제
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Comment Form */}
        {user ? (
          <form onSubmit={handleAddComment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <textarea
              placeholder="댓글 내용을 입력하세요..."
              className="input-field"
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              required
              rows="3"
            />
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', padding: '0.5rem 1.5rem', fontSize: '0.9rem' }}>
              댓글 등록
            </button>
          </form>
        ) : (
          <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
            댓글을 달려면 <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>로그인</Link>이 필요합니다.
          </div>
        )}
      </div>
    </div>
  );
}

export default PostDetail;
