import { useState, useRef } from 'react';
import placeSoundFile from './Sounds/place.mp3';
import winSoundFile from './Sounds/win.mp3';
import clickSoundFile from './Sounds/click.mp3';

export default function App() {
  return <Game />;
}

function Square({ value, onSquareClick, isWinning }) {
  return (
    <button 
      className={`square ${value ? value : ''} ${isWinning ? 'winning-square' : ''}`} 
      onClick={onSquareClick}
    >
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay, playPlaceSound, playWinSound }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) return;
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    playPlaceSound(); // sunet plasare
    onPlay(nextSquares);
  }

  const winnerInfo = calculateWinner(squares);
  let status;
  if (winnerInfo) {
    status = 'Winner: ' + winnerInfo.winner;
    playWinSound(); // sunet câștig
  } else if (!squares.includes(null)) {
    status = 'Draw Game';
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      {[0,1,2].map(row => (
        <div className="board-row" key={row}>
          {[0,1,2].map(col => {
            const idx = row*3 + col;
            const isWinning = winnerInfo?.line.includes(idx);
            return <Square key={idx} value={squares[idx]} onSquareClick={() => handleClick(idx)} isWinning={isWinning} />;
          })}
        </div>
      ))}
    </>
  );
}

function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const [score, setScore] = useState({ X: 0, O: 0, Draw: 0 });
  const [reverseMoves, setReverseMoves] = useState(false);

  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  // sunete
  const placeSound = useRef(new Audio(placeSoundFile));
  const winSound = useRef(new Audio(winSoundFile));
  const clickSound = useRef(new Audio(clickSoundFile));

  const playPlaceSound = () => { placeSound.current.currentTime = 0; placeSound.current.play(); };
  const playWinSound = () => { winSound.current.currentTime = 0; winSound.current.play(); };
  const playClickSound = () => { clickSound.current.currentTime = 0; clickSound.current.play(); };

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove+1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);

    const winnerInfo = calculateWinner(nextSquares);
    if (winnerInfo) {
      setScore(prev => ({ ...prev, [winnerInfo.winner]: prev[winnerInfo.winner]+1 }));
    } else if (!nextSquares.includes(null)) {
      setScore(prev => ({ ...prev, Draw: prev.Draw+1 }));
    }
  }

  function jumpTo(move) { 
    setCurrentMove(move); 
    playClickSound(); // sunet mutare istoric
  }

  function resetGame() { 
    setHistory([Array(9).fill(null)]); 
    setCurrentMove(0); 
    playClickSound(); // sunet reset
  }

  function toggleMoveOrder() { 
    setReverseMoves(prev => !prev); 
    playClickSound(); // sunet toggle
  }

  const moves = history.map((squares, move) => {
    let description = move > 0 ? `Go to move #${move} (${getMovePosition(history[move-1], squares)})` : 'Go to game start';
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  if (reverseMoves) moves.reverse();

  return (
    <div className="game">
      <div className="game-board">
        <Board 
          xIsNext={xIsNext} 
          squares={currentSquares} 
          onPlay={handlePlay} 
          playPlaceSound={playPlaceSound}
          playWinSound={playWinSound} 
        />
        <button onClick={resetGame} style={{ marginTop: '15px' }}>Reset Game</button>
        <div className="scoreboard">
          Score: X: {score.X} | O: {score.O} | Draws: {score.Draw}
        </div>
        <button onClick={toggleMoveOrder} style={{ marginTop: '10px' }}>Toggle Move Order</button>
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (let line of lines) {
    const [a,b,c] = line;
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line };
    }
  }
  return null;
}

function getMovePosition(prevSquares, currentSquares) {
  for (let i = 0; i < 9; i++) {
    if (prevSquares[i] !== currentSquares[i]) {
      const row = Math.floor(i/3)+1;
      const col = (i%3)+1;
      return `row: ${row}, col: ${col}`;
    }
  }
  return '';
}
