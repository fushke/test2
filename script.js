// API 키 저장 및 불러오기
const apikeyInput = document.getElementById('apikey-input');
const saveApikeyBtn = document.getElementById('save-apikey-btn');
const apikeyStatus = document.getElementById('apikey-status');

const APIKEY_STORAGE_KEY = 'musicbank_gemini_apikey';

function loadApiKey() {
  const key = localStorage.getItem(APIKEY_STORAGE_KEY);
  if (key) {
    apikeyInput.value = key;
    apikeyStatus.textContent = '저장됨';
  }
}

saveApikeyBtn.addEventListener('click', () => {
  const key = apikeyInput.value.trim();
  if (key) {
    localStorage.setItem(APIKEY_STORAGE_KEY, key);
    apikeyStatus.textContent = '저장됨';
  } else {
    apikeyStatus.textContent = 'API 키를 입력하세요';
  }
});

apikeyInput.addEventListener('input', () => {
  apikeyStatus.textContent = '';
});

window.addEventListener('DOMContentLoaded', loadApiKey);

// 가사 생성 기능
const topicInput = document.getElementById('topic-input');
const generateBtn = document.getElementById('generate-btn');
const lyricsOutput = document.getElementById('lyrics-output');
const copyBtn = document.getElementById('copy-btn');

function formatPrompt(topic) {
  return `다음 주제 또는 내용으로 노래 가사를 써줘. SUNO AI에 넣을 수 있도록 아래 양식에 맞춰줘.\n\n[가사]\n(노래 가사, 2~3절, 한글, 창의적이고 감성적으로)\n\n[스타일]\n(예: 발라드, 댄스, 힙합, 락, 시티팝 등. 곡의 분위기와 어울리는 스타일을 추천)\n\n주제: ${topic}`;
}

async function generateLyrics() {
  const apikey = apikeyInput.value.trim();
  const topic = topicInput.value.trim();
  if (!apikey) {
    apikeyStatus.textContent = 'API 키를 입력하세요';
    apikeyInput.focus();
    return;
  }
  if (!topic) {
    lyricsOutput.textContent = '주제 또는 내용을 입력하세요.';
    topicInput.focus();
    return;
  }
  lyricsOutput.textContent = '가사를 생성 중입니다...';

  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=' + encodeURIComponent(apikey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: formatPrompt(topic) }] }]
      })
    });
    if (!response.ok) throw new Error('API 호출 실패');
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '가사 생성 실패';
    lyricsOutput.textContent = text;
  } catch (e) {
    lyricsOutput.textContent = '가사 생성 중 오류가 발생했습니다.';
  }
}

generateBtn.addEventListener('click', generateLyrics);

topicInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    generateLyrics();
  }
});

// 복사 기능
copyBtn.addEventListener('click', () => {
  const text = lyricsOutput.textContent;
  if (text) {
    navigator.clipboard.writeText(text);
    copyBtn.textContent = '복사됨!';
    setTimeout(() => { copyBtn.textContent = '복사'; }, 1200);
  }
});