import express from 'express';
import Ollama from 'ollama';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// ミドルウェア
app.use(express.json());
app.use(express.static('public'));

// チャットAPIエンドポイント
app.post('/api/chat', async (req, res) => {
    try {
        const { messages } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: 'メッセージが必要です' });
        }

        // Server-Sent Eventsのヘッダーを設定
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        // Ollamaでストリーミングチャット
        const stream = await Ollama.chat({
            model: 'gpt-oss:20b',
            messages: messages,
            stream: true,
        });

        // ストリーミングレスポンスを送信
        for await (const chunk of stream) {
            if (chunk.message && chunk.message.content) {
                const data = JSON.stringify({ content: chunk.message.content });
                res.write(`data: ${data}\n\n`);
            }
        }

        // ストリーム終了
        res.write('data: [DONE]\n\n');
        res.end();

    } catch (error) {
        console.error('チャットエラー:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: 'サーバーエラーが発生しました' });
        } else {
            res.end();
        }
    }
});

// サーバー起動
app.listen(PORT, () => {
    console.log(`🚀 サーバーが起動しました: http://localhost:${PORT}`);
    console.log(`📝 ブラウザで http://localhost:${PORT} を開いてください`);
});
