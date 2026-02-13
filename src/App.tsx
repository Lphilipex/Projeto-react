
import { useState, useEffect } from 'react'
import axios from 'axios'
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'

import { Search, Star, Trophy, Trash2, PlusCircle, Gamepad2, BookOpen, CheckCircle2 } from 'lucide-react'
import './App.css'

interface Jogo {
  id: number;
  name: string;
  background_image: string;
  status?: string;
  progresso?: number;
}

function App() {
  const [busca, setBusca] = useState('')
  const [jogosBusca, setJogosBusca] = useState<Jogo[]>([])
  const [biblioteca, setBiblioteca] = useState<Jogo[]>(() => {
    const salvo = localStorage.getItem('meus-favoritos');
    return salvo ? JSON.parse(salvo) : [];
  });

  const API_KEY = "ce81b8fbf0644e17a399d178df5baea6" 

  useEffect(() => {
    localStorage.setItem('meus-favoritos', JSON.stringify(biblioteca));
  }, [biblioteca]);

  const pesquisarJogos = async () => {
    if (!busca) return;
    try {
      const response = await axios.get(`https://api.rawg.io/api/games?key=${API_KEY}&search=${busca}`);
      setJogosBusca(response.data.results);
    } catch (err) {
      console.error("Erro na busca:", err);
    }
  };

  const adicionarAosFavoritos = (jogo: Jogo) => {
    if (!biblioteca.find((f) => f.id === jogo.id)) {
      setBiblioteca([...biblioteca, { ...jogo, progresso: 0, status: 'Backlog' }]);
    }
  };

  const atualizarJogo = (id: number, campo: keyof Jogo, valor: string | number) => {
    setBiblioteca(biblioteca.map(f => f.id === id ? { ...f, [campo]: valor } : f));
  };

  const removerJogo = (id: number) => {
    setBiblioteca(biblioteca.filter(f => f.id !== id));
  };

  const GameCard = ({ jogo, showControls = true }: { jogo: Jogo, showControls?: boolean }) => (
    <div className="game-card">
      <img src={jogo.background_image} alt={jogo.name} />
      <div className="game-card-content">
        <h3>{jogo.name}</h3>
        {showControls && (
          <>
            <div className="select-container">
              <select 
                className="select-status"
                aria-label="Status do jogo"
                value={jogo.status} 
                onChange={(e) => atualizarJogo(jogo.id, 'status', e.target.value)}
              >
                <option value="Jogando">Jogando</option>
                <option value="Zerado">Zerado</option>
              </select>
            </div>
            
            <div className="game-card-info">
              <span>Progresso</span>
              <span>{jogo.progresso}%</span>
            </div>
            
            <input 
              type="range" 
              className="progress-slider"
              aria-label="Barra de progresso"
              value={jogo.progresso}
              onChange={(e) => atualizarJogo(jogo.id, 'progresso', Number(e.target.value))}
            />
            <button className="btn-remove" onClick={() => removerJogo(jogo.id)}>
              <Trash2 size={16} /> Remover
            </button>
          </>
        )}
        {!showControls && (
           <div className="badge-concluido">
             <CheckCircle2 size={16} /> Concluído
           </div>
        )}
      </div>
    </div>
  );

  return (
    <Router>
      <div className="container">
        <nav className="navbar">
          <NavLink to="/" className="nav-link">
            <Search size={18} /> Pesquisar
          </NavLink>
          <NavLink to="/favoritos" className="nav-link">
            <Star size={18} /> Favoritos ({biblioteca.length})
          </NavLink>
          <NavLink to="/concluidos" className="nav-link">
            <Trophy size={18} /> Concluídos
          </NavLink>
        </nav>

        <Routes>
          <Route path="/" element={
            <div className="page">
              <h1><Gamepad2 size={40} /> Buscar Jogos</h1>
              <div className="search-box">
                <input 
                  className="search-input" 
                  value={busca} 
                  onChange={(e) => setBusca(e.target.value)} 
                  placeholder="Ex: Resident Evil, Mario..." 
                />
                <button
                  type="button"
                  className="btn-buscar"
                  onClick={pesquisarJogos}
                  aria-label="Buscar jogos"
                  title="Buscar jogos"
                >
                  <Search size={20} />
                </button>
              </div>
              <div className="library-grid">
                {jogosBusca.map(j => (
                  <div key={j.id} className="game-card">
                    <img src={j.background_image} alt={j.name} />
                    <div className="game-card-content">
                      <h3>{j.name}</h3>
                      <button className="btn-add" onClick={() => adicionarAosFavoritos(j)}>
                        <PlusCircle size={18} /> Minha Lista
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          } />

          <Route path="/favoritos" element={
            <div className="page">
              <h1><BookOpen size={40} /> Minha Biblioteca</h1>
              <div className="library-grid">
                {biblioteca.length === 0 && <p className="empty-message">Nenhum jogo adicionado ainda.</p>}
                {biblioteca.map(j => <GameCard key={j.id} jogo={j} />)}
              </div>
            </div>
          } />

          <Route path="/concluidos" element={
            <div className="page">
              <h1><Trophy size={40} color="#FFD700" /> Jogos Zerados</h1>
              <div className="library-grid">
                {biblioteca.filter(j => j.status === 'Zerado').length === 0 && (
                  <p className="empty-message">Você ainda não marcou nenhum jogo como Zerado.</p>
                )}
                {biblioteca.filter(j => j.status === 'Zerado').map(j => (
                  <GameCard key={j.id} jogo={j} showControls={false} />
                ))}
              </div>
            </div>
          } />
        </Routes>
      </div>
    </Router>
  )
}

export default App