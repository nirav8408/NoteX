

import NotesApp from "./components/NotesApp";

function App() {
  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center p-6">
      <div className="w-full max-w-6xl">
        <h1 className="text-4xl font-bold text-indigo-500 mb-8 text-center">
          📝 NoteX
        </h1>
        <NotesApp />
      </div>
    </div>
  );
}

export default App;
