import React, { useState, useEffect } from "react";
import RichTextEditor from "./RichTextEditor";
import CryptoJS from "crypto-js";
import "./styles.css"

// Simple summarization
const simpleSummarize = (text) => {
  if (!text) return "";
  const sentences = text.replace(/<[^>]+>/g, "").split(/[.?!]\s/);
  return sentences.slice(0, 2).join(". ") + (sentences.length > 2 ? "..." : "");
};

// Glossary terms
const glossary = {
  stack: "A stack is a linear data structure following LIFO (Last In, First Out).",
  queue: "A queue is a linear data structure following FIFO (First In, First Out).",
  algorithm: "A step-by-step procedure to solve a problem.",
};

// Encryption helpers
const encryptNote = (text, password) => CryptoJS.AES.encrypt(text, password).toString();
const decryptNote = (cipher, password) => {
  try {
    const bytes = CryptoJS.AES.decrypt(cipher, password);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
    return "";
  }
};

// Grammar check (simple repeated words)
const checkGrammar = (text) => {
  const words = text.replace(/<[^>]+>/g, "").split(/\s+/);
  const errors = [];
  for (let i = 0; i < words.length - 1; i++) {
    if (words[i].toLowerCase() === words[i + 1].toLowerCase()) {
      errors.push({ word: words[i], index: i });
    }
  }
  return errors;
};

// Glossary Highlighter
const highlightGlossary = (html) => {
  if (!html) return "";
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const glossaryWords = Object.keys(glossary);

  const walk = (node) => {
    if (node.nodeType === 3) {
      let text = node.textContent;
      let replaced = false;

      glossaryWords.forEach((word) => {
        const regex = new RegExp(`\\b(${word})\\b`, "gi");
        if (regex.test(text)) {
          text = text.replace(
            regex,
            `<span class="glossary" title="${glossary[word]}">$1</span>`
          );
          replaced = true;
        }
      });

      if (replaced) {
        const span = document.createElement("span");
        span.innerHTML = text;
        node.replaceWith(span);
      }
    } else if (node.nodeType === 1 && node.childNodes) {
      node.childNodes.forEach(walk);
    }
  };

  doc.body.childNodes.forEach(walk);
  return doc.body.innerHTML;
};

// Highlight grammar mistakes
const highlightGrammar = (text, errors) => {
  if (!errors.length) return text;
  let html = text;
  errors.forEach((err) => {
    const regex = new RegExp(`\\b(${err.word})\\b`, "gi");
    html = html.replace(
      regex,
      `<span class="grammar-error" title="Repeated word">${err.word}</span>`
    );
  });
  return html;
};

function NotesApp() {
  const [notes, setNotes] = useState(() => {
    const stored = localStorage.getItem("notes");
    return stored ? JSON.parse(stored) : [];
  });

  const [currentNote, setCurrentNote] = useState({
    id: null,
    title: "",
    content: "",
    summary: "",
    encrypted: false,
  });

  const [search, setSearch] = useState("");
  const [grammarErrors, setGrammarErrors] = useState([]);

  useEffect(() => {
    localStorage.setItem("notes", JSON.stringify(notes));
  }, [notes]);

  const saveNoteNormal = () => {
    if (!currentNote.title.trim()) return alert("Title required");
    const noteData = { ...currentNote, encrypted: false };
    if (currentNote.id === null) {
      const newNote = { ...noteData, id: Date.now(), pinned: false };
      setNotes([newNote, ...notes]);
      setCurrentNote({ ...newNote });
    } else {
      setNotes(notes.map((n) => (n.id === currentNote.id ? { ...noteData } : n)));
      setCurrentNote({ ...noteData });
    }
  };

  const saveNoteEncrypted = () => {
    if (!currentNote.title.trim()) return alert("Title required");
    const password = prompt("Enter password to encrypt this note:");
    if (!password) return;
    const encryptedContent = encryptNote(currentNote.content, password);
    const noteData = { ...currentNote, content: encryptedContent, encrypted: true };
    if (currentNote.id === null) {
      const newNote = { ...noteData, id: Date.now(), pinned: false };
      setNotes([newNote, ...notes]);
      setCurrentNote({ ...newNote });
    } else {
      setNotes(notes.map((n) => (n.id === currentNote.id ? { ...noteData } : n)));
      setCurrentNote({ ...noteData });
    }
  };

  const deleteNote = (id) => {
    const filtered = notes.filter((n) => n.id !== id);
    setNotes(filtered);
    if (currentNote.id === id)
      setCurrentNote({ id: null, title: "", content: "", summary: "", encrypted: false });
  };

  const togglePin = (id) => {
    setNotes(notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)));
  };

  const summarizeNote = () => {
    const summary = simpleSummarize(currentNote.content);
    setCurrentNote({ ...currentNote, summary });
  };

  const grammarCheck = () => {
    const errors = checkGrammar(currentNote.content);
    setGrammarErrors(errors);
  };

  const filteredNotes = notes
    .filter(
      (n) =>
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.content.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => b.pinned - a.pinned);

  const viewNote = (note) => {
    if (note.encrypted) {
      const password = prompt("Enter password to view this note:");
      const decrypted = decryptNote(note.content, password);
      if (!decrypted) return alert("Incorrect password!");
      setCurrentNote({ ...note, content: decrypted });
    } else {
      setCurrentNote({ ...note });
    }
    setGrammarErrors([]);
  };

  return (
    <div className="flex gap-6 min-h-[80vh]">
      {/* Sidebar */}
      <div className="w-1/3 bg-[#1e1e1e] text-white rounded-2xl shadow-md p-4 flex flex-col max-h-[80vh]">
        <input
          type="text"
          placeholder="Search notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-indigo-400 focus:outline-none bg-[#2c2c2c] text-white"
        />
        <div className="flex-1 overflow-y-auto space-y-3">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className={`flex justify-between items-center p-3 rounded-lg cursor-pointer shadow-sm ${
                note.id === currentNote.id ? "bg-indigo-50 text-black" : "hover:bg-indigo-800"
              }`}
              onClick={() => viewNote(note)}
            >
              <div>
                <h3 className="font-semibold truncate">{note.title}</h3>
                {note.pinned && <span className="text-yellow-400">📌</span>}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePin(note.id);
                  }}
                  className="hover:text-yellow-500"
                >
                  📌
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNote(note.id);
                  }}
                  className="hover:text-red-500"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={() =>
            setCurrentNote({ id: null, title: "", content: "", summary: "", encrypted: false })
          }
          className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-500 transition"
        >
          + New Note
        </button>
      </div>

      {/* Editor */}
      <div className="w-2/3 flex flex-col bg-[#1e1e1e] text-white p-4 rounded-2xl">
        <input
          type="text"
          placeholder="Note Title"
          value={currentNote.title}
          onChange={(e) => setCurrentNote({ ...currentNote, title: e.target.value })}
          className="border rounded-lg px-3 py-2 mb-3 focus:ring-2 focus:ring-indigo-400 focus:outline-none text-lg font-semibold bg-[#2c2c2c] text-white"
        />

        <RichTextEditor
          key={currentNote.id || "new"}
          content={currentNote.content}
          onChange={(content) => setCurrentNote({ ...currentNote, content })}
        />

        <div className="flex gap-2 mt-3 flex-wrap">
          <button onClick={saveNoteNormal} className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg">Save</button>
          <button onClick={saveNoteEncrypted} className="bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded-lg">Save Encrypted</button>
          <button onClick={summarizeNote} className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded-lg">AI Summarize</button>
          <button onClick={grammarCheck} className="bg-red-600 hover:bg-red-500 px-4 py-2 rounded-lg">Grammar Check</button>
        </div>

        {currentNote.summary && <p className="mt-3 italic text-gray-400">Summary: {currentNote.summary}</p>}

        {grammarErrors.length > 0 && (
          <ul className="mt-2 text-red-500">
            {grammarErrors.map((err, idx) => (
              <li key={idx}>Repeated word: "{err.word}"</li>
            ))}
          </ul>
        )}

        <div
          className="mt-4 p-3 border rounded-lg preview"
          dangerouslySetInnerHTML={{
            __html: highlightGrammar(highlightGlossary(currentNote.content), grammarErrors),
          }}
        />
      </div>
    </div>
  );
}

export default NotesApp;
