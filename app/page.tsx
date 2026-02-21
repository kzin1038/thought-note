"use client";

import { useState, useEffect } from "react";

type Note = {
  id: number;
  content: string;
};

/* -----------------------------
   Processor（AIもどきエンジン）
----------------------------- */
const processEngine = (input: string, mode: string) => {
  if (!input) return "";

  switch (mode) {
    case "clear":
      return input.trim();

    case "summary":
      return input
        .split("。")
        .filter(Boolean)
        .map((t) => "・" + t.trim())
        .join("\n");

    case "action":
      return (
        input
          .split("。")
          .filter(Boolean)
          .map((t, i) => `${i + 1}. ${t.trim()}`)
          .join("\n") +
        "\n\n→ 今日やるならどれ？"
      );

    case "reflect":
      return `🧠 Reflect

${input.trim()}

---
まず、ここまで考えているのは大事なこと。

・今感じているのは「事実」？それとも「予想」？
・いちばん引っかかっているポイントは？
・今日できる小さな一歩は？`;

    default:
      return input;
  }
};

/* -----------------------------
   Page Component
----------------------------- */
export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [mode, setMode] = useState("clear");

  const modeDescriptions: { [key: string]: string } = {
    clear: "レポートや提出用に文章を整えます。",
    summary: "話した内容を要点だけにまとめます。",
    action: "やるべきことを整理します。",
    reflect: "頭の中を整理し、自分で考えるヒントを出します。"
  };

  /* LocalStorage読み込み */
  useEffect(() => {
    if (typeof window === "undefined") return;

    const saved = localStorage.getItem("notes");
    if (saved) setNotes(JSON.parse(saved));
  }, []);

  /* メモ保存 */
  const saveNote = () => {
    if (!result) return;

    const newNotes = [...notes, { id: Date.now(), content: result }];
    setNotes(newNotes);

    localStorage.setItem("notes", JSON.stringify(newNotes));
  };

  /* AIもどき処理 */
  const processText = () => {
    setResult(processEngine(text, mode));
  };

  /* クリップボード */
  const copyToClipboard = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    alert("コピーしました！");
  };

  /* 音声入力 */
  const startVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("このブラウザは音声入力に対応していません");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "ja-JP";
    recognition.start();

    recognition.onresult = (event: any) => {
      setText(event.results[0][0].transcript);
    };
  };

  return (
    <main className="min-h-screen p-6 bg-gray-100">
      <h1 className="text-2xl font-bold mb-2">🧠 思考OS</h1>

      <p className="text-sm text-gray-600 mb-6">
        話すだけで、思考は整理できる。
      </p>

      <textarea
        autoFocus
        className="w-full p-4 rounded-xl border mb-4"
        rows={4}
        placeholder="考えていることをそのまま書いてみよう..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {/* ボタン群 */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <button
          onClick={startVoiceInput}
          className="bg-blue-500 text-white px-4 py-2 rounded-xl"
        >
          🎤 音声入力
        </button>

        <button
          onClick={processText}
          className="bg-green-500 text-white px-4 py-2 rounded-xl"
        >
          実行
        </button>

        <button
          onClick={copyToClipboard}
          className="bg-purple-500 text-white px-4 py-2 rounded-xl"
        >
          📋 コピー
        </button>

        <button
          onClick={saveNote}
          className="bg-gray-700 text-white px-4 py-2 rounded-xl"
        >
          💾 保存
        </button>
      </div>

      {/* モード選択 */}
      <div className="flex gap-2 mb-2 flex-wrap">
        <button onClick={() => setMode("clear")} className="px-3 py-1 bg-white rounded-xl border">
          ✍️ Clear
        </button>

        <button onClick={() => setMode("summary")} className="px-3 py-1 bg-white rounded-xl border">
          🗂 Summary
        </button>

        <button onClick={() => setMode("action")} className="px-3 py-1 bg-white rounded-xl border">
          ✅ Action
        </button>

        <button onClick={() => setMode("reflect")} className="px-3 py-1 bg-white rounded-xl border">
          🧠 Reflect
        </button>
      </div>

      <div className="mb-4 text-sm text-gray-600">
        {modeDescriptions[mode]}
      </div>

      {result && (
        <div className="bg-white p-4 rounded-xl shadow mb-6 whitespace-pre-wrap">
          {result}
        </div>
      )}

      <h2 className="text-xl font-semibold mb-2">📚 保存メモ</h2>

      {notes.map((note) => (
        <div
          key={note.id}
          onClick={() => {
            setText(note.content);
            setResult(note.content);
          }}
          className="bg-white p-3 rounded-xl shadow mb-2 cursor-pointer"
        >
          {note.content.slice(0, 60)}...
        </div>
      ))}
    </main>
  );
}