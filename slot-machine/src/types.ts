// Types pour notre slot machine
export type Symbol = "H1" | "H2" | "H3" | "L1" | "L2" | "L3" | "W";

export interface SpinResult {
  board: Symbol[][];      // 5 colonnes x 3 lignes
  wins: WinLine[];
  totalWin: number;       // en euros
}

export interface WinLine {
  lineIndex: number;
  symbols: Symbol[];
  positions: [number, number][];  // [col, row]
  payout: number;
}
