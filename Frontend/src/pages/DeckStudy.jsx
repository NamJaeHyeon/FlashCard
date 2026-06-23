import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

function DeckStudy() {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const [deck, setDeck] = useState(null);
  const [cards, setCards] = useState([]);
  const [allCards, setAllCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [studyMode, setStudyMode] = useState('spaced'); // 'spaced' or 'free'
  const [isStudying, setIsStudying] = useState(false);

  // Response Time States
  const [startTime, setStartTime] = useState(Date.now());
  const [timerActive, setTimerActive] = useState(true);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [hoveredCardId, setHoveredCardId] = useState(null);

  // New card creation states
  const [showAddCard, setShowAddCard] = useState(false);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');

  useEffect(() => {
    fetchDeckDetails();
    fetchAllCards();
  }, [deckId]);

  useEffect(() => {
    if (isStudying) {
      fetchCards();
    }
  }, [isStudying, studyMode]);

  // Timer Effect
  useEffect(() => {
    let intervalId;
    if (timerActive && isStudying) {
      intervalId = setInterval(() => {
        setElapsedMs(Date.now() - startTime);
      }, 100);
    }
    return () => clearInterval(intervalId);
  }, [timerActive, startTime, isStudying]);

  const fetchDeckDetails = async () => {
    try {
      const res = await api.get(`/decks/${deckId}`);
      setDeck(res.data);
    } catch (err) {
      console.error('Failed to fetch deck details', err);
    }
  };

  const fetchCards = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (token && studyMode === 'spaced') {
        const res = await api.get(`/study/decks/${deckId}/cards/due`);
        setCards([...res.data.dueCards, ...res.data.newCards]);
      } else {
        const res = await api.get(`/decks/${deckId}/cards`);
        setCards(res.data);
      }
      setCurrentIndex(0);
      setIsFlipped(false);
      resetTimer();
    } catch (err) {
      console.error('Failed to fetch study queue', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllCards = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/decks/${deckId}/cards`);
      setAllCards(res.data);
    } catch (err) {
      console.error('Failed to fetch all cards', err);
    } finally {
      setLoading(false);
    }
  };

  const resetTimer = () => {
    setStartTime(Date.now());
    setTimerActive(true);
    setElapsedMs(0);
  };

  const handleReview = async (quality) => {
    const card = cards[currentIndex];
    const endTime = Date.now();
    const responseTimeMs = endTime - startTime;
    setTimerActive(false);
    
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await api.post(`/study/decks/${deckId}/cards/${card.id}/review`, { 
          quality,
          response_time: responseTimeMs
        });
      } catch (err) {
        console.error('Failed to update progress', err);
      }
    }

    nextCard();
  };

  const nextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      if (currentIndex < cards.length - 1) {
        setCurrentIndex(currentIndex + 1);
        resetTimer();
      } else {
        alert('학습을 완료했습니다!');
        setIsStudying(false);
        fetchAllCards();
      }
    }, 300); // Wait for flip animation to finish
  };

  const handleSingleCardStudy = (card) => {
    setCards([card]);
    setCurrentIndex(0);
    setIsFlipped(false);
    resetTimer();
    setIsStudying(true);
  };

  const handleStartStudy = (mode) => {
    setStudyMode(mode);
    setIsStudying(true);
  };

  const handleAddCard = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/decks/${deckId}/cards`, { front_content: front, back_content: back });
      setShowAddCard(false);
      setFront('');
      setBack('');
      fetchAllCards();
    } catch (err) {
      alert('카드 추가 실패. 권한이 없거나 오류가 발생했습니다.');
    }
  };

  const getTimerColor = () => {
    const seconds = elapsedMs / 1000;
    if (seconds < 4) return 'var(--success)';
    if (seconds < 6) return 'var(--warning)';
    return 'var(--danger)';
  };

  const formatNextReview = (cardProgresses) => {
    const progress = cardProgresses && cardProgresses[0];
    if (!progress) return { text: '새 카드', color: 'var(--primary)' };
    
    const nextDate = new Date(progress.next_review_date);
    const today = new Date();
    today.setHours(0,0,0,0);
    const compareDate = new Date(nextDate);
    compareDate.setHours(0,0,0,0);
    
    const diffTime = compareDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const dateString = nextDate.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    if (diffDays < 0) {
      return { text: `복습 지연 (${Math.abs(diffDays)}일 경과)`, color: 'var(--danger)', date: dateString };
    } else if (diffDays === 0) {
      return { text: '오늘 복습 예정', color: 'var(--warning)', date: dateString };
    } else {
      return { text: `${diffDays}일 뒤 복습`, color: 'var(--success)', date: dateString };
    }
  };

  const getDueCount = () => {
    const today = new Date();
    return allCards.filter(card => {
      const progress = card.CardProgresses?.[0];
      if (!progress) return true; // new card
      return new Date(progress.next_review_date) <= today;
    }).length;
  };

  if (loading && allCards.length === 0) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>로딩중...</div>;

  const dueCount = getDueCount();

  // Active Study Screen
  if (isStudying) {
    const currentCard = cards[currentIndex];
    
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ margin: 0 }}>
              {studyMode === 'spaced' ? '🧠 스마트 복습 모드' : '📖 자유 추가 복습 모드'}
            </h2>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              덱: {deck?.title}
            </span>
          </div>
          <button 
            onClick={() => {
              if (confirm('학습을 중단하고 나가시겠습니까?')) {
                setIsStudying(false);
                fetchAllCards();
              }
            }} 
            className="btn btn-secondary" 
            style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
          >
            학습 중단
          </button>
        </div>

        {cards.length === 0 ? (
          <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <h3>학습할 카드가 없습니다.</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              오늘 예정된 학습을 모두 마쳤습니다!
            </p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', color: 'var(--text-secondary)', padding: '0 0.5rem' }}>
              <div>진행도: {currentIndex + 1} / {cards.length}</div>
            </div>
            
            {/* Reaction Time Display */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginBottom: '1rem',
              fontSize: '1.1rem',
              fontWeight: 'bold',
              color: getTimerColor(),
              transition: 'color 0.2s'
            }}>
              <span style={{ fontSize: '1.2rem' }}>⏱️</span>
              <span>{(elapsedMs / 1000).toFixed(1)}초</span>
              {elapsedMs / 1000 >= 6 && (
                <span style={{ fontSize: '0.8rem', fontWeight: 'normal', color: 'var(--text-secondary)' }}>
                  (6초 경과: 반응 속도 패널티 적용 시작)
                </span>
              )}
            </div>

            <div className="flashcard-container" style={{ marginBottom: '2.5rem' }}>
              <div className={`flashcard ${isFlipped ? 'flipped' : ''}`} onClick={() => setIsFlipped(!isFlipped)}>
                <div className="flashcard-face flashcard-front glass-panel">
                  <div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '2rem' }}>클릭하여 뒤집기</div>
                    {currentCard?.front_content}
                  </div>
                </div>
                <div className="flashcard-face flashcard-back glass-panel">
                  <div>{currentCard?.back_content}</div>
                </div>
              </div>
            </div>

            {isFlipped && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
                <button onClick={(e) => { e.stopPropagation(); handleReview(1); }} className="btn btn-secondary" style={{ borderColor: 'var(--danger)', color: '#fff', background: 'rgba(239, 68, 68, 0.1)' }}>
                  🔴 다시 (Hard)
                </button>
                <button onClick={(e) => { e.stopPropagation(); handleReview(3); }} className="btn btn-secondary" style={{ borderColor: 'var(--warning)', color: '#fff', background: 'rgba(245, 158, 11, 0.1)' }}>
                  🟡 알맞음 (Good)
                </button>
                <button onClick={(e) => { e.stopPropagation(); handleReview(5); }} className="btn btn-secondary" style={{ borderColor: 'var(--success)', color: '#fff', background: 'rgba(16, 185, 129, 0.1)' }}>
                  🟢 쉬움 (Easy)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // Landing Deck Dashboard Screen (Hidden during study to prevent cheating)
  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <button onClick={() => navigate('/dashboard')} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
          ← 대시보드로 돌아가기
        </button>
        <button onClick={() => setShowAddCard(!showAddCard)} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
          {showAddCard ? '닫기' : '새 카드 추가하기'}
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
              {deck?.title || '암기장 정보'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
              {deck?.description || '설명이 등록되지 않은 암기장입니다.'}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {deck?.Tags?.map(tag => (
                <span key={tag.id} style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)', padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.85rem' }}>
                  #{tag.name}
                </span>
              ))}
            </div>
          </div>
          
          {/* Deck Stats & Action Box */}
          <div className="glass-card" style={{ padding: '1.5rem', minWidth: '280px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--surface-border)', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>전체 카드 수</span>
              <span style={{ fontWeight: 'bold' }}>{allCards.length}개</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>오늘 복습 대상</span>
              <span style={{ fontWeight: 'bold', color: dueCount > 0 ? 'var(--warning)' : 'var(--success)' }}>
                {dueCount}개
              </span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button 
                onClick={() => handleStartStudy('spaced')} 
                className="btn btn-primary"
                disabled={allCards.length === 0}
                style={{ width: '100%', padding: '0.6rem', fontSize: '0.95rem', opacity: allCards.length === 0 ? 0.6 : 1 }}
              >
                🧠 스마트 복습 시작
              </button>
              <button 
                onClick={() => handleStartStudy('free')} 
                className="btn btn-secondary"
                disabled={allCards.length === 0}
                style={{ width: '100%', padding: '0.6rem', fontSize: '0.95rem', opacity: allCards.length === 0 ? 0.6 : 1 }}
              >
                📖 자유 전체 복습 시작
              </button>
            </div>
          </div>
        </div>
      </div>

      {showAddCard && (
        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>새로운 카드 추가</h3>
          <form onSubmit={handleAddCard} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <textarea placeholder="앞면 (문제)" className="input-field" value={front} onChange={e => setFront(e.target.value)} required rows="2" />
            <textarea placeholder="뒷면 (정답)" className="input-field" value={back} onChange={e => setBack(e.target.value)} required rows="2" />
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end' }}>추가하기</button>
          </form>
        </div>
      )}

      {/* Cards List with blurred answers */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--surface-border)', paddingBottom: '0.5rem' }}>
          <h3 style={{ margin: 0 }}>📚 암기장 카드 목록 및 복습 현황</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            💡 정답(뒷면)에 마우스를 올리면 내용을 확인하실 수 있습니다.
          </span>
        </div>
        {allCards.length === 0 ? (
          <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>등록된 카드가 없습니다.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--surface-border)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '0.75rem 0.5rem' }}>앞면 (질문)</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>뒷면 (정답)</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>주기 (일)</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>반복 횟수</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>다음 복습 예정일</th>
                  <th style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>작업</th>
                </tr>
              </thead>
              <tbody>
                {allCards.map(card => {
                  const schedule = formatNextReview(card.CardProgresses);
                  return (
                    <tr 
                      key={card.id} 
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }} 
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} 
                      onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '0.75rem 0.5rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={card.front_content}>
                        {card.front_content}
                      </td>
                      <td 
                        style={{ 
                          padding: '0.75rem 0.5rem', 
                          maxWidth: '200px', 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis', 
                          whiteSpace: 'nowrap',
                          filter: hoveredCardId === card.id ? 'none' : 'blur(5px)',
                          transition: 'filter 0.2s',
                          cursor: 'pointer'
                        }}
                        onMouseEnter={() => setHoveredCardId(card.id)}
                        onMouseLeave={() => setHoveredCardId(null)}
                        title={hoveredCardId === card.id ? card.back_content : '마우스를 올려서 확인'}
                      >
                        {card.back_content}
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem' }}>
                        {card.CardProgresses?.[0]?.interval !== undefined ? `${card.CardProgresses[0].interval}일` : '-'}
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem' }}>
                        {card.CardProgresses?.[0]?.repetitions !== undefined ? `${card.CardProgresses[0].repetitions}회` : '-'}
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem' }}>
                        <span style={{ 
                          display: 'inline-block',
                          padding: '0.2rem 0.5rem', 
                          borderRadius: '4px', 
                          fontSize: '0.8rem', 
                          background: `${schedule.color}22`, 
                          color: schedule.color,
                          fontWeight: '600'
                        }}>
                          {schedule.text}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>
                        <button 
                          onClick={() => handleSingleCardStudy(card)}
                          className="btn"
                          style={{
                            padding: '0.25rem 0.6rem',
                            fontSize: '0.8rem',
                            borderRadius: '4px',
                            background: 'rgba(99, 102, 241, 0.1)',
                            color: 'var(--primary)',
                            border: '1px solid rgba(99, 102, 241, 0.2)'
                          }}
                        >
                          즉시 학습
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default DeckStudy;
