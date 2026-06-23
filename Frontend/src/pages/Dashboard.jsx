import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

function Dashboard({ user }) {
  const [decks, setDecks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTags, setNewTags] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchMyDecks();
  }, [user, navigate]);

  const fetchMyDecks = async () => {
    try {
      const res = await api.get('/decks/my');
      setDecks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateDeck = async (e) => {
    e.preventDefault();
    try {
      const tagsArray = newTags.split(',').map(t => t.trim()).filter(t => t);
      await api.post('/decks', {
        title: newTitle,
        description: newDesc,
        is_public: isPublic,
        tags: tagsArray
      });
      setShowModal(false);
      setNewTitle('');
      setNewDesc('');
      setNewTags('');
      setIsPublic(false);
      fetchMyDecks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDeck = async (id) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;
    try {
      await api.delete(`/decks/${id}`);
      fetchMyDecks();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>내 암기장 (Dashboard)</h2>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">새 덱 만들기</button>
      </div>

      <div className="grid grid-cols-3">
        {decks.map(deck => (
          <div key={deck.id} className="glass-card" style={{ padding: '1.5rem' }}>
            <h3>{deck.title}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
              {deck.description}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
              <Link to={`/study/${deck.id}`} className="btn btn-primary" style={{ padding: '0.4rem 1rem' }}>학습하기</Link>
              <button onClick={() => handleDeleteDeck(deck.id)} className="btn btn-secondary" style={{ padding: '0.4rem 1rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                삭제
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ padding: '2rem', width: '100%', maxWidth: '500px' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>새 덱 만들기</h2>
            <form onSubmit={handleCreateDeck} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input 
                placeholder="덱 제목" className="input-field" 
                value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required 
              />
              <textarea 
                placeholder="설명" className="input-field" rows="3"
                value={newDesc} onChange={(e) => setNewDesc(e.target.value)} 
              />
              <input 
                placeholder="태그 (쉼표로 구분)" className="input-field" 
                value={newTags} onChange={(e) => setNewTags(e.target.value)} 
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
                공개 (다른 사용자도 볼 수 있음)
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">취소</button>
                <button type="submit" className="btn btn-primary">생성</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
