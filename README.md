# Ollama Practice

このプロジェクトは、[Ollama](https://ollama.com/) を使用してローカルLLM（大規模言語モデル）とチャットを行う Node.js サンプルコードです。

## 概要

`hello.js` は、指定されたモデル（`gpt-oss:20b`）を使用して、AIアシスタントと対話するスクリプトです。
このサンプルのAIは「皮肉屋だけど親切で、最後に必ずダジャレを言う」というキャラクター設定になっています。

## 前提条件

*   [Node.js](https://nodejs.org/) (v18以上推奨)
*   [Ollama](https://ollama.com/) がインストールされ、実行されていること
*   Ollama で `gpt-oss:20b` モデルがプルされていること

```bash
ollama pull gpt-oss:20b
```

※ `gpt-oss:20b` が存在しない場合は、任意の他のモデル（`llama3` など）にコード内のモデル名を変更して試すことも可能です。

## インストール

依存パッケージをインストールします。

```bash
npm install
```

## 実行方法

以下のコマンドでスクリプトを実行します。

```bash
node hello.js
```

実行すると、ストリーミング形式でAIからの応答がコンソールに表示されます。
