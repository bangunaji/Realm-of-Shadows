export class GameEngine {
  constructor() {
    this.state = {
      status: 'TITLE', // TITLE, CREATE, EXPLORING, COMBAT, ENDING
      player: null,
      chapter: 1,
      turn: 1,
      history: [],
      morality: 0 // + Good, - Evil
    };
    this.listeners = [];
  }

  subscribe(listener) {
    this.listeners.push(listener);
  }

  notify() {
    this.listeners.forEach(listener => listener(this.state));
  }

  initPlayer(name, charClass, baseStats) {
    this.state.player = {
      name,
      class: charClass,
      level: 1,
      exp: 0,
      stats: { ...baseStats },
      inventory: [],
      equipment: { weapon: null, armor: null }
    };
    this.state.status = 'EXPLORING';
    this.notify();
  }

  addHistory(text) {
    this.state.history.push({ turn: this.state.turn, text });
    if (this.state.history.length > 20) {
      this.state.history.shift(); // Keep last 20
    }
  }

  nextTurn() {
    this.state.turn++;
    this.notify();
  }

  updateMorality(change) {
    this.state.morality += change;
    this.notify();
  }
}

export const gameEngine = new GameEngine();
