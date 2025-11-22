const messagesContainer = document.getElementById('messages');
const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.querySelector('.theme-icon');

// テーマ管理
const THEME_KEY = 'ollama-chat-theme';
const THEMES = {
    LIGHT: 'light',
    DARK: 'dark'
};

// 保存されたテーマを読み込む
function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = savedTheme || (prefersDark ? THEMES.DARK : THEMES.LIGHT);
    applyTheme(theme);
}

// テーマを適用
function applyTheme(theme) {
    if (theme === THEMES.LIGHT) {
        document.documentElement.setAttribute('data-theme', 'light');
        themeIcon.textContent = '☀️';
    } else {
        document.documentElement.removeAttribute('data-theme');
        themeIcon.textContent = '🌙';
    }
    localStorage.setItem(THEME_KEY, theme);
}

// テーマを切り替え
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? THEMES.DARK : THEMES.LIGHT;
    applyTheme(newTheme);
}

// テーマトグルボタンのイベントリスナー
themeToggle.addEventListener('click', toggleTheme);

// ページ読み込み時にテーマを適用
loadTheme();

// 会話履歴を保持
let conversationHistory = [
    {
        role: 'system',
        content: 'あなたは皮肉屋だけど親切なAIアシスタントです。会話の最後には必ずダジャレを入れてください。'
    }
];

// ウェルカムメッセージを削除
function removeWelcomeMessage() {
    const welcomeMessage = document.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.style.animation = 'fadeOut 0.3s ease-out forwards';
        setTimeout(() => welcomeMessage.remove(), 300);
    }
}

// メッセージを追加
function addMessage(role, content, isStreaming = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}-message`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? '👤' : '🤖';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';

    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    textDiv.textContent = content;

    contentDiv.appendChild(textDiv);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);

    messagesContainer.appendChild(messageDiv);
    scrollToBottom();

    return textDiv;
}

// タイピングインジケーターを追加
function addTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message assistant-message typing-message';
    messageDiv.id = 'typing-indicator';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = '🤖';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';

    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    typingDiv.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';

    contentDiv.appendChild(typingDiv);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);

    messagesContainer.appendChild(messageDiv);
    scrollToBottom();
}

// タイピングインジケーターを削除
function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.remove();
    }
}

// 最下部にスクロール
function scrollToBottom() {
    messagesContainer.parentElement.scrollTop = messagesContainer.parentElement.scrollHeight;
}

// テキストエリアの自動リサイズ
userInput.addEventListener('input', function () {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 200) + 'px';
});

// Enterキーで送信（Shift+Enterで改行）
userInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        chatForm.dispatchEvent(new Event('submit'));
    }
});

// フォーム送信
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const message = userInput.value.trim();
    if (!message) return;

    // ウェルカムメッセージを削除
    removeWelcomeMessage();

    // ユーザーメッセージを追加
    addMessage('user', message);
    conversationHistory.push({ role: 'user', content: message });

    // 入力をクリア
    userInput.value = '';
    userInput.style.height = 'auto';

    // 送信ボタンを無効化
    sendButton.disabled = true;

    // タイピングインジケーターを表示
    addTypingIndicator();

    try {
        // サーバーにリクエストを送信
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                messages: conversationHistory
            })
        });

        if (!response.ok) {
            throw new Error('サーバーエラーが発生しました');
        }

        // タイピングインジケーターを削除
        removeTypingIndicator();

        // ストリーミングレスポンスを処理
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let assistantMessage = '';
        let messageElement = null;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    if (data === '[DONE]') continue;

                    try {
                        const json = JSON.parse(data);
                        if (json.content) {
                            assistantMessage += json.content;

                            if (!messageElement) {
                                messageElement = addMessage('assistant', assistantMessage);
                            } else {
                                messageElement.textContent = assistantMessage;
                            }
                            scrollToBottom();
                        }
                    } catch (e) {
                        // JSON パースエラーは無視
                    }
                }
            }
        }

        // 会話履歴に追加
        conversationHistory.push({ role: 'assistant', content: assistantMessage });

    } catch (error) {
        console.error('エラー:', error);
        removeTypingIndicator();
        addMessage('assistant', 'エラーが発生しました。もう一度お試しください。');
    } finally {
        sendButton.disabled = false;
        userInput.focus();
    }
});

// ページ読み込み時に入力欄にフォーカス
window.addEventListener('load', () => {
    userInput.focus();
});
