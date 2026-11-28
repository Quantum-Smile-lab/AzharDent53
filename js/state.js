// ============================================================
// state.js - shared state and small helpers
// (all scripts share these globals; they are loaded in this order)
// ============================================================

// ===== STATE =====
let currentSubject = null;
let currentInfo    = null;
let selected       = new Set();     // indexes of selected chapters
let examMode       = 'random';
let questionTypes  = new Set(['mcq', 'written']);      // 'random' | 'ordered'
let allQuestions   = [];
let currentQ       = 0;
let score          = 0;
let wrongAnswers   = [];
let answered       = false;
let examTitle      = '';
let examChapters   = '';

// ===== DOM =====
const screens        = document.querySelectorAll('.screen');
const loadingOverlay = document.getElementById('loadingOverlay');
const subjectsGrid   = document.getElementById('subjectsGrid');
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
  c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
