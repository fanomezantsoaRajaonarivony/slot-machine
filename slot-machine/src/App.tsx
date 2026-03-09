import { useState } from 'react'
import SlotBoard from './SlotBoard'
import { SPIN_RESULTS } from './mock-data'
import './App.css'

// Constantes
const INITIAL_BALANCE = 100.00
const BET_AMOUNT = 1.00

function App() {
  const [currentSpinIndex, setCurrentSpinIndex] = useState(0)
  const [balance, setBalance] = useState(INITIAL_BALANCE)
  const [isSpinning, setIsSpinning] = useState(false)
  const currentSpin = SPIN_RESULTS[currentSpinIndex]

  const handleSpin = () => {
    if (balance < BET_AMOUNT || isSpinning) return
    
    setIsSpinning(true)
    
    // Débiter la mise
    setBalance(prev => prev - BET_AMOUNT)
    
    // Passer au spin suivant
    setCurrentSpinIndex((prev) => (prev + 1) % SPIN_RESULTS.length)
    
    // Après l'animation (simulée avec un délai), créditer le gain
    setTimeout(() => {
      const nextSpinIndex = (currentSpinIndex + 1) % SPIN_RESULTS.length
      const nextSpin = SPIN_RESULTS[nextSpinIndex]
      setBalance(prev => prev + nextSpin.totalWin)
      setIsSpinning(false)
    }, 500) // 500ms pour l'animation comme requis
  }

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h1>Slot Machine - Simulation</h1>
      
      {/* Affichage du solde et de la mise */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        gap: '40px', 
        marginBottom: '20px',
        fontSize: '18px',
        fontWeight: 'bold'
      }}>
        <div style={{ color: '#4CAF50' }}>
          Solde: {balance.toFixed(2)} EUR
        </div>
        <div style={{ color: '#FF9800' }}>
          Mise: {BET_AMOUNT.toFixed(2)} EUR
        </div>
      </div>
      
      {/* Message si solde insuffisant */}
      {balance < BET_AMOUNT && (
        <div style={{ 
          color: '#f44336', 
          fontSize: '16px', 
          marginBottom: '10px',
          fontWeight: 'bold'
        }}>
          Solde insuffisant pour jouer!
        </div>
      )}
      
      <div style={{ marginBottom: '20px' }}>
        <h2>Spin {currentSpinIndex + 1} / {SPIN_RESULTS.length}</h2>
        <p>
          {currentSpin.totalWin > 0 
            ? `Gain: ${currentSpin.totalWin}€` 
            : 'Aucun gain'
          }
        </p>
        {currentSpin.wins.length > 0 && (
          <div>
            <p>Lignes gagnantes:</p>
            {currentSpin.wins.map((win, index) => (
              <span key={index} style={{ margin: '0 10px' }}>
                Ligne {win.lineIndex}: {win.payout}€
              </span>
            ))}
          </div>
        )}
      </div>

      <SlotBoard spinResult={currentSpin} />

      <div style={{ marginTop: '20px' }}>
        <button 
          onClick={handleSpin}
          disabled={balance < BET_AMOUNT || isSpinning}
          style={{ 
            margin: '0 10px', 
            padding: '15px 30px',
            fontSize: '18px',
            fontWeight: 'bold',
            backgroundColor: balance < BET_AMOUNT || isSpinning ? '#cccccc' : '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: balance < BET_AMOUNT || isSpinning ? 'not-allowed' : 'pointer',
            opacity: balance < BET_AMOUNT || isSpinning ? 0.6 : 1
          }}
        >
          {isSpinning ? 'SPIN EN COURS...' : 'SPIN'}
        </button>
      </div>
    </div>
  )
}

export default App
