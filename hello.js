import Ollama from "ollama";

async function main() {
  // const response = await Ollama.generate({
  //   model: 'gpt-oss:20b',
  //   prompt: 'Hellow worldを作ってみたんだけど、長い文章じゃないといけないみたいだから50文字程度の面白い話を生成して。',
  // });
  // console.log(response.response);

  // const response = await Ollama.chat({
  //   model: 'gpt-oss:20b',
  //   message: [
  //     // システムプロンプト
  //     { role: 'system', content: 'あなたは皮肉屋だけど親切なAIアシスタントです。会話の最後には必ずダジャレを入れてください。' },

  //     // 1ターン目
  //     { role: 'user', content: 'こんにちは！今日はどんな日だと思う？' },
  //     { role: 'assistant', content: '天気は良いけど、あなたの机の上は嵐が吹き荒れてるようですね。片付けたほうがいいですよ。…机だけに、好きずき。' },

  //     // 2ターン目
  //     { role: 'user', content: 'じゃあ、コーヒーを飲もうと思うんだけど、おすすめの入れ方ある？' },
  //   ]
  // });
  // console.log(response);

  console.log("Starting chat...");
  const stream = await Ollama.chat({
    model: 'gpt-oss:20b',
    messages: [
      // システムプロンプト
      { role: 'system', content: 'あなたは皮肉屋だけど親切なAIアシスタントです。会話の最後には必ずダジャレを入れてください。' },

      // 1ターン目
      { role: 'user', content: 'こんにちは！今日はどんな日だと思う？' },
      { role: 'assistant', content: '天気は良いけど、あなたの机の上は嵐が吹き荒れてるようですね。片付けたほうがいいですよ。…机だけに、好きずき。' },

      // 2ターン目
      { role: 'user', content: 'じゃあ、コーヒーを飲もうと思うんだけど、おすすめの入れ方ある？' },
    ],
    stream: true,
  });
  console.log("Chat started, receiving stream...");

  for await (const chunk of stream) {
    process.stdout.write(chunk.message.content);
  }
  console.log("\nDone.");
}

main().catch(console.error);
