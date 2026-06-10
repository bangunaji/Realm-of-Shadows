import { gameEngine } from './engine/gameEngine.js';
import { CLASSES } from './data/classes.js';
import { aiClient } from './ai/aiClient.js';
import { buildSystemPrompt, buildUserPrompt } from './ai/promptBuilder.js';
import { parseAIResponse } from './ai/responseParser.js';

// DOM Elements
const screens = {
  loading: document.getElementById('loading-screen'),
  title: document.getElementById('title-screen'),
  create: document.getElementById('create-screen'),
  game: document.getElementById('game-screen'),
  combat: document.getElementById('combat-screen')
};

// State Flags
let isAiThinking = false;

// Helpers
const switchScreen = (screenName) => {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  if (screens[screenName]) screens[screenName].classList.add('active');
};

const updateStatsUI = () => {
  if (!gameEngine.state.player) return;
  const p = gameEngine.state.player;
  
  document.getElementById('header-name').textContent = p.name;
  document.getElementById('header-class').textContent = p.class;
  document.getElementById('header-lvl').textContent = `Lv. ${p.level}`;
  
  const hpPercent = (p.stats.hp / p.stats.maxHp) * 100;
  const mpPercent = (p.stats.mp / p.stats.maxMp) * 100;
  
  document.getElementById('top-hp').style.width = `${hpPercent}%`;
  document.getElementById('top-mp').style.width = `${mpPercent}%`;
  
  // Side panel stats
  const statsHtml = `
    <div class="stat-item"><span>STR</span><span>${p.stats.str}</span></div>
    <div class="stat-item"><span>DEF</span><span>${p.stats.def}</span></div>
    <div class="stat-item"><span>AGI</span><span>${p.stats.agi}</span></div>
    <div class="stat-item"><span>INT</span><span>${p.stats.int}</span></div>
    <div class="stat-item"><span>LCK</span><span>${p.stats.lck}</span></div>
  `;
  document.getElementById('stats-display').innerHTML = statsHtml;
};

// UI Interactions
document.getElementById('btn-new-game').addEventListener('click', () => {
  switchScreen('create');
  renderClassSelection();
});

let selectedClass = null;
const renderClassSelection = () => {
  const container = document.querySelector('.class-selection');
  container.innerHTML = '';
  
  Object.values(CLASSES).forEach(cls => {
    const card = document.createElement('div');
    card.className = 'class-card';
    card.innerHTML = `
      <div style="font-size: 3rem; margin-bottom: 1rem;">${cls.icon}</div>
      <h3>${cls.name}</h3>
      <p style="font-size: 0.9rem; color: var(--text-muted); margin: 1rem 0;">${cls.description}</p>
      <div style="display: grid; grid-template-columns: 1fr 1fr; font-size: 0.8rem; text-align: left; padding: 0 1rem;">
        <span>HP: ${cls.baseStats.hp}</span>
        <span>MP: ${cls.baseStats.mp}</span>
        <span>STR: ${cls.baseStats.str}</span>
        <span>INT: ${cls.baseStats.int}</span>
      </div>
    `;
    
    card.addEventListener('click', () => {
      document.querySelectorAll('.class-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedClass = cls;
      checkCreateForm();
    });
    
    container.appendChild(card);
  });
};

const checkCreateForm = () => {
  const name = document.getElementById('char-name').value.trim();
  document.getElementById('btn-start-journey').disabled = !(name && selectedClass);
};

document.getElementById('char-name').addEventListener('input', checkCreateForm);

document.getElementById('btn-start-journey').addEventListener('click', () => {
  const name = document.getElementById('char-name').value.trim();
  gameEngine.initPlayer(name, selectedClass.name, selectedClass.baseStats);
  switchScreen('game');
  updateStatsUI();
  
  // Trigger initial AI response
  handleChoice(null);
});

// AI Flow
const handleChoice = async (choiceText) => {
  if (isAiThinking) return;
  isAiThinking = true;
  
  const aiTextBox = document.getElementById('ai-text');
  const choicesBox = document.getElementById('choices-box');
  const historyContainer = document.getElementById('story-history');
  
  // Move current story to history in the background engine, but DO NOT show in UI
  if (aiTextBox.textContent && choiceText) {
    // Hanya simpan di memori AI agar tidak menumpuk di layar
    gameEngine.addHistory(aiTextBox.textContent);
    gameEngine.addHistory(`Player memilih: ${choiceText}`);
  }
  
  aiTextBox.innerHTML = '<i>Menghubungkan pikiran dengan Game Master...</i>';
  choicesBox.innerHTML = '';
  
  const systemPrompt = buildSystemPrompt(gameEngine.state);
  const userPrompt = buildUserPrompt(choiceText, gameEngine.state.history);
  
  const rawResponse = await aiClient.generateResponse(
    systemPrompt, 
    userPrompt,
    (chunk, fullText) => {
      // Ekstrak bagian narasi dari JSON yang belum selesai menggunakan Regex
      // Mencari teks di dalam "narration": "..."
      const match = fullText.match(/"narration"\s*:\s*"([^]*?)(?:",\s*"choices"|"\s*\n\s*,|$)/);
      if (match && match[1]) {
        let partialText = match[1];
        // Bersihkan escape character dasar
        partialText = partialText.replace(/\\n/g, '<br>').replace(/\\"/g, '"');
        aiTextBox.innerHTML = partialText + '<span style="animation: blink 1s step-end infinite;">|</span>';
      } else {
        aiTextBox.innerHTML = '<i>Menuliskan takdirmu...</i>'; 
      }
    }
  );
  
  isAiThinking = false;
  gameEngine.nextTurn();
  
  if (rawResponse) {
    const data = parseAIResponse(rawResponse);
    
    // Karena teks sudah di-stream, kita langsung set full text + choices
    if (data.narration) {
      aiTextBox.innerHTML = data.narration.replace(/\n/g, '<br>');
    }
    renderChoices(data.choices);
    handleEvents(data.event, data.eventValue);
    
  } else {
    aiTextBox.textContent = 'Koneksi ke Game Master terputus. Coba muat ulang halaman.';
  }
};

const renderChoices = (choices) => {
  const choicesBox = document.getElementById('choices-box');
  choicesBox.innerHTML = '';
  
  if (!choices || choices.length === 0) return;
  
  choices.forEach(choice => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.innerHTML = `<span style="color: var(--accent-purple); font-weight: bold; margin-right: 10px;">[${choice.id}]</span> ${choice.text}`;
    btn.addEventListener('click', () => handleChoice(choice.text));
    choicesBox.appendChild(btn);
  });
};

const handleEvents = (event, value) => {
  if (event === 'combat_start') {
    // Implement combat flow
    console.log("Combat started with", value);
    // TODO: implement switch to combat screen
  } else if (event === 'heal') {
    // Implement heal
    if (gameEngine.state.player) {
      const healAmount = parseInt(value) || 20;
      gameEngine.state.player.stats.hp = Math.min(gameEngine.state.player.stats.hp + healAmount, gameEngine.state.player.stats.maxHp);
      updateStatsUI();
      // Flash screen green
      document.body.style.boxShadow = "inset 0 0 100px var(--heal-green)";
      setTimeout(() => document.body.style.boxShadow = "none", 500);
    }
  } else if (event === 'damage') {
    if (gameEngine.state.player) {
      const dmgAmount = parseInt(value) || 10;
      gameEngine.state.player.stats.hp = Math.max(gameEngine.state.player.stats.hp - dmgAmount, 0);
      updateStatsUI();
      // Flash screen red
      document.body.style.boxShadow = "inset 0 0 100px var(--danger-red)";
      setTimeout(() => document.body.style.boxShadow = "none", 500);
    }
  }
};

// Init
setTimeout(() => {
  switchScreen('title');
}, 1500); // Fake loading screen for dramatic effect
