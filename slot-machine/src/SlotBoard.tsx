import React, { useEffect, useRef, useState } from 'react';
import * as PIXI from 'pixi.js';
import type { SpinResult, Symbol } from './types';

interface SlotBoardProps {
  spinResult: SpinResult;
}

// Couleurs pour chaque symbole
const SYMBOL_COLORS: Record<Symbol, number> = {
  'H1': 0xFF0000,  // rouge
  'H2': 0x0000FF,  // bleu  
  'H3': 0x00FF00,  // vert
  'L1': 0xC0C0C0,  // gris clair
  'L2': 0x808080,  // gris moyen
  'L3': 0x404040,  // gris foncé
  'W': 0xFFD700,   // doré/jaune
};

const SlotBoard: React.FC<SlotBoardProps> = ({ spinResult }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<PIXI.Application | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const previousBoardRef = useRef<Symbol[][] | null>(null);
  const animationContainersRef = useRef<PIXI.Container[][]>([]);
  const winDisplayRef = useRef<PIXI.Container | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Créer le canvas manuellement
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 300;
    containerRef.current.appendChild(canvas);

    // Créer l'application PixiJS v8 avec le canvas existant
    const initApp = async () => {
      const app = new PIXI.Application();
      await app.init({
        canvas: canvas,
        backgroundColor: 0x222222,
        width: 600,
        height: 300,
      });
      
      appRef.current = app;
      setIsInitialized(true);
    };

    initApp();

    return () => {
      if (appRef.current) {
        appRef.current.destroy(true);
        appRef.current = null;
      }
      setIsInitialized(false);
      if (canvas && containerRef.current) {
        containerRef.current.removeChild(canvas);
      }
    };
  }, []);

  // Fonction pour créer un symbole individuel
  const createSymbol = (symbol: Symbol, x: number, y: number, rectSize: number, isHighlighted: boolean = false): PIXI.Container => {
    const container = new PIXI.Container();
    
    // Dessiner le rectangle coloré
    const rect = new PIXI.Graphics();
    rect.setFillStyle({ color: SYMBOL_COLORS[symbol] });
    rect.rect(0, 0, rectSize, rectSize);
    rect.fill();
    
    // Ajouter une bordure brillante si le symbole est highlighté
    if (isHighlighted) {
      const border = new PIXI.Graphics();
      border.setStrokeStyle({ width: 4, color: 0xFFD700 }); // Doré
      border.rect(0, 0, rectSize, rectSize);
      border.stroke();
      container.addChild(border);
    }
    
    // Ajouter le texte du symbole
    const text = new PIXI.Text({
      text: symbol,
      style: {
        fontFamily: 'Arial',
        fontSize: 20,
        fontWeight: 'bold',
        fill: 0xFFFFFF,
        align: 'center',
      }
    });
    
    text.anchor.set(0.5);
    text.x = rectSize / 2;
    text.y = rectSize / 2;
    
    container.addChild(rect);
    container.addChild(text);
    container.x = x;
    container.y = y;
    
    return container;
  };

  // Fonction pour créer l'affichage du gain
  const createWinDisplay = (amount: number): PIXI.Container => {
    const container = new PIXI.Container();
    
    // Fond semi-transparent
    const background = new PIXI.Graphics();
    background.setFillStyle({ color: 0x000000, alpha: 0.7 });
    background.rect(-150, -50, 300, 100);
    background.fill();
    
    // Bordure dorée
    const border = new PIXI.Graphics();
    border.setStrokeStyle({ width: 3, color: 0xFFD700 });
    border.rect(-150, -50, 300, 100);
    border.stroke();
    
    // Texte du gain
    const winText = new PIXI.Text({
      text: `WIN ${amount.toFixed(2)} EUR`,
      style: {
        fontFamily: 'Arial',
        fontSize: 32,
        fontWeight: 'bold',
        fill: 0xFFD700,
        align: 'center',
        dropShadow: {
          color: 0x000000,
          blur: 4,
          distance: 2
        }
      }
    });
    
    winText.anchor.set(0.5);
    winText.x = 0;
    winText.y = 0;
    
    container.addChild(background);
    container.addChild(border);
    container.addChild(winText);
    container.x = 300; // Centre du canvas
    container.y = 150; // Centre du canvas
    container.alpha = 0;
    
    return container;
  };

  // Fonction pour animer le board
  const animateBoard = (app: PIXI.Application, newBoard: Symbol[][]) => {
    const rectSize = 80;
    const spacing = 20;
    const startX = 50;
    const startY = 30;

    // Initialiser les conteneurs si nécessaire
    if (animationContainersRef.current.length === 0) {
      animationContainersRef.current = Array(5).fill(null).map(() => Array(3).fill(null));
    }

    const previousBoard = previousBoardRef.current;
    
    // Créer les nouveaux symboles
    const newSymbols: PIXI.Container[][] = Array(5).fill(null).map(() => Array(3).fill(null));
    
    // Déterminer quels symboles doivent être highlightés
    const highlightedPositions = new Set<string>();
    if (spinResult.wins.length > 0) {
      spinResult.wins.forEach(win => {
        win.positions.forEach(([col, row]) => {
          highlightedPositions.add(`${col}-${row}`);
        });
      });
    }
    
    for (let col = 0; col < 5; col++) {
      for (let row = 0; row < 3; row++) {
        const x = startX + col * (rectSize + spacing);
        const y = startY + row * (rectSize + spacing);
        const symbol = newBoard[col][row];
        const isHighlighted = highlightedPositions.has(`${col}-${row}`);
        
        newSymbols[col][row] = createSymbol(symbol, x, y, rectSize, isHighlighted);
      }
    }

    // Si c'est la première fois, juste afficher les symboles
    if (!previousBoard) {
      for (let col = 0; col < 5; col++) {
        for (let row = 0; row < 3; row++) {
          app.stage.addChild(newSymbols[col][row]);
          animationContainersRef.current[col][row] = newSymbols[col][row];
        }
      }
      previousBoardRef.current = newBoard;
      app.render();
      return;
    }

    // Animer les symboles
    for (let col = 0; col < 5; col++) {
      for (let row = 0; row < 3; row++) {
        const oldSymbol = animationContainersRef.current[col][row];
        const newSymbol = newSymbols[col][row];
        
        // Position initiale pour les nouveaux symboles (au-dessus)
        newSymbol.y = startY + row * (rectSize + spacing) - 300;
        
        // Ajouter le nouveau symbole
        app.stage.addChild(newSymbol);
        
        // Animer l'ancien symbole vers le bas
        if (oldSymbol) {
          const oldSymbolAnimation = {
            target: oldSymbol,
            startY: oldSymbol.y,
            endY: oldSymbol.y + 300,
            progress: 0
          };
          
          const animateOldSymbol = () => {
            oldSymbolAnimation.progress += 0.1; // Plus rapide pour 500ms total
            if (oldSymbolAnimation.progress >= 1) {
              app.stage.removeChild(oldSymbol);
              return;
            }
            
            const easeProgress = 1 - Math.pow(1 - oldSymbolAnimation.progress, 3); // ease-out cubic
            oldSymbol.y = oldSymbolAnimation.startY + (oldSymbolAnimation.endY - oldSymbolAnimation.startY) * easeProgress;
            oldSymbol.alpha = 1 - oldSymbolAnimation.progress;
            
            requestAnimationFrame(animateOldSymbol);
          };
          
          animateOldSymbol();
        }
        
        // Animer le nouveau symbole vers sa position finale
        const newSymbolAnimation = {
          target: newSymbol,
          startY: newSymbol.y,
          endY: startY + row * (rectSize + spacing),
          progress: 0
        };
        
        const animateNewSymbol = () => {
          newSymbolAnimation.progress += 0.1; // Plus rapide pour 500ms total
          if (newSymbolAnimation.progress >= 1) {
            newSymbol.y = newSymbolAnimation.endY;
            newSymbol.alpha = 1;
            return;
          }
          
          const easeProgress = 1 - Math.pow(1 - newSymbolAnimation.progress, 3); // ease-out cubic
          newSymbol.y = newSymbolAnimation.startY + (newSymbolAnimation.endY - newSymbolAnimation.startY) * easeProgress;
          newSymbol.alpha = Math.min(1, newSymbolAnimation.progress * 2);
          
          requestAnimationFrame(animateNewSymbol);
        };
        
        // Démarrer l'animation avec un léger décalage pour chaque colonne
        setTimeout(() => {
          animateNewSymbol();
        }, col * 50);
        
        animationContainersRef.current[col][row] = newSymbol;
      }
    }
    
    previousBoardRef.current = newBoard;
    
    // Gérer l'affichage du gain
    if (spinResult.wins.length > 0 && spinResult.totalWin > 0) {
      // Créer et afficher le message de gain
      const winDisplay = createWinDisplay(spinResult.totalWin);
      app.stage.addChild(winDisplay);
      winDisplayRef.current = winDisplay;
      
      // Animer l'apparition du message
      let fadeInProgress = 0;
      const fadeIn = () => {
        fadeInProgress += 0.05;
        if (fadeInProgress >= 1) {
          winDisplay.alpha = 1;
          
          // Attendre 2 secondes puis faire disparaître
          setTimeout(() => {
            let fadeOutProgress = 0;
            const fadeOut = () => {
              fadeOutProgress += 0.05;
              if (fadeOutProgress >= 1) {
                winDisplay.alpha = 0;
                app.stage.removeChild(winDisplay);
                winDisplayRef.current = null;
                return;
              }
              winDisplay.alpha = 1 - fadeOutProgress;
              app.render();
              requestAnimationFrame(fadeOut);
            };
            fadeOut();
          }, 2000);
          return;
        }
        winDisplay.alpha = fadeInProgress;
        app.render();
        requestAnimationFrame(fadeIn);
      };
      fadeIn();
    }
    
    // Continuer le rendu pendant l'animation
    let animationFrames = 60; // ~1 seconde à 60fps
    const renderAnimation = () => {
      if (animationFrames-- > 0) {
        app.render();
        requestAnimationFrame(renderAnimation);
      }
    };
    renderAnimation();
  };

  useEffect(() => {
    if (!appRef.current || !isInitialized) return;
    
    // Nettoyer l'affichage de gain précédent s'il existe
    if (winDisplayRef.current && appRef.current.stage.children.includes(winDisplayRef.current)) {
      appRef.current.stage.removeChild(winDisplayRef.current);
      winDisplayRef.current = null;
    }
    
    animateBoard(appRef.current, spinResult.board);
  }, [spinResult, isInitialized]);

  return (
    <div 
      ref={containerRef} 
      style={{
        width: '600px',
        height: '300px',
        border: '2px solid #fff',
        backgroundColor: '#222',
        margin: '20px auto'
      }}
    />
  );
};

export default SlotBoard;
