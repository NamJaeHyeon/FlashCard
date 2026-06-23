import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function Home() {
  const [decks, setDecks] = useState([]);
  const [searchTag, setSearchTag] = useState('');

  useEffect(() => {
    fetchPublicDecks(searchTag);
  }, [searchTag]);

  const fetchPublicDecks = async (tag = '') => {
    try {
      const url = tag ? `/decks?tag=${encodeURIComponent(tag)}` : '/decks';
      const response = await api.get(url);
      setDecks(response.data);
    } catch (error) {
      console.error('Failed to fetch decks', error);
    }
  };

  const handleTagClick = (tagName) => {
    setSearchTag(tagName);
  };

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '4rem', marginTop: '2rem' }}>
        <h1 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          Welcome to FlashCard Master
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
          대한민국 최고의 암기장 사이트. 공유된 덱을 탐색하고 로그인 없이도 학습을 시작하세요!
        </p>
      </div>

      <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>Public Decks</span>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input 
            type="text" 
            placeholder="태그 검색 (예: Math)" 
            className="input-field" 
            style={{ width: '250px', padding: '0.5rem 1rem' }}
            value={searchTag}
            onChange={(e) => setSearchTag(e.target.value)}
          />
          {searchTag && (
            <button onClick={() => setSearchTag('')} className="btn btn-secondary" style={{ padding: '0.5rem' }}>
              초기화
            </button>
          )}
        </div>
      </h2>
      
      <div className="grid grid-cols-3">
        {decks.map(deck => (
          <div key={deck.id} className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>{deck.title}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
              {deck.description || '설명이 없습니다.'}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              {deck.Tags?.map(tag => (
                <span 
                  key={tag.id} 
                  onClick={() => handleTagClick(tag.name)}
                  style={{ 
                    background: 'rgba(99, 102, 241, 0.2)', 
                    color: 'var(--primary)', 
                    padding: '0.2rem 0.5rem', 
                    borderRadius: '4px', 
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.background = 'rgba(99, 102, 241, 0.4)'}
                  onMouseOut={(e) => e.target.style.background = 'rgba(99, 102, 241, 0.2)'}
                >
                  #{tag.name}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                By: {deck.User?.username || '익명'}
              </span>
              <Link to={`/study/${deck.id}`} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                Study Now
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;
