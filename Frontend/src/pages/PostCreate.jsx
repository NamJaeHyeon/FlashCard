import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

function PostCreate({ user }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('free');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      alert('로그인이 필요합니다.');
      navigate('/login');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert('모든 항목을 작성해 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/posts', { title, category, content });
      alert('게시글이 성공적으로 작성되었습니다.');
      navigate('/community');
    } catch (err) {
      console.error('Failed to create post', err);
      alert('게시글 작성에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '750px', margin: '0 auto', padding: '2rem 0' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/community')} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
          ← 취소하고 돌아가기
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <h2 style={{ marginBottom: '2rem' }}>새 글 작성하기</h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.95rem' }}>
              카테고리
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="input-field"
              style={{ padding: '0.75rem', cursor: 'pointer' }}
            >
              <option value="free">자유게시판</option>
              <option value="tips">노하우 & 팁</option>
              <option value="inquiries">제안 및 문의</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.95rem' }}>
              제목
            </label>
            <input
              type="text"
              placeholder="제목을 입력하세요"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              className="input-field"
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.95rem' }}>
              본문 내용
            </label>
            <textarea
              placeholder="내용을 작성하세요..."
              value={content}
              onChange={e => setContent(e.target.value)}
              required
              rows="12"
              className="input-field"
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <button 
              type="button" 
              onClick={() => navigate('/community')} 
              className="btn btn-secondary"
              disabled={submitting}
            >
              취소
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? '등록 중...' : '작성 완료'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PostCreate;
