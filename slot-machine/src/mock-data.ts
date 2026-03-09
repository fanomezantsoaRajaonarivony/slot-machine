import type { SpinResult } from './types';

export const SPIN_RESULTS: SpinResult[] = [
  {
    // Spin 1 : un gain sur la ligne du milieu
    board: [
      ["L2", "H1", "L3"],  // reel 0
      ["H3", "H1", "L1"],  // reel 1
      ["L1", "H1", "H2"],  // reel 2
      ["H2", "H1", "L2"],  // reel 3
      ["L3", "L1", "H3"],  // reel 4
    ],
    wins: [
      {
        lineIndex: 0,
        symbols: ["H1", "H1", "H1", "H1"],
        positions: [[0,1], [1,1], [2,1], [3,1]],
        payout: 5.0
      }
    ],
    totalWin: 5.0
  },
  {
    // Spin 2 : aucun gain
    board: [
      ["L1", "H3", "L2"],
      ["H2", "L1", "H1"],
      ["L3", "H2", "L3"],
      ["H1", "L2", "H3"],
      ["L2", "H1", "L1"],
    ],
    wins: [],
    totalWin: 0
  },
  {
    // Spin 3 : deux gains
    board: [
      ["H2", "L1", "H2"],
      ["H2", "L3", "L1"],
      ["H2", "H3", "L2"],
      ["L1", "L2", "H1"],
      ["H3", "L1", "L3"],
    ],
    wins: [
      {
        lineIndex: 2,
        symbols: ["H2", "H2", "H2"],
        positions: [[0,0], [1,0], [2,0]],
        payout: 3.0
      },
      {
        lineIndex: 5,
        symbols: ["H2", "L1"],
        positions: [[0,2], [1,2]],
        payout: 0.5
      }
    ],
    totalWin: 3.5
  },
  {
    // Spin 4 : wild + gros gain
    board: [
      ["W", "L2", "H3"],
      ["W", "H1", "L1"],
      ["W", "L3", "H2"],
      ["H1", "H2", "L2"],
      ["L3", "H3", "L1"],
    ],
    wins: [
      {
        lineIndex: 0,
        symbols: ["W", "W", "W"],
        positions: [[0,0], [1,0], [2,0]],
        payout: 15.0
      }
    ],
    totalWin: 15.0
  }
];
