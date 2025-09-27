import React, { useRef, useEffect } from "react";
import { FaBold, FaItalic, FaUnderline, FaAlignLeft, FaAlignCenter, FaAlignRight } from "react-icons/fa";

function RichTextEditor({ content = "", onChange }) {
  const editorRef = useRef(null);
  const isTyping = useRef(false);

  const handleFormat = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current.focus();
  };

  const handleInput = () => {
    isTyping.current = true;
    onChange(editorRef.current.innerHTML);
  };

  useEffect(() => {
    if (!isTyping.current) {
      editorRef.current.innerHTML = content;
    }
    isTyping.current = false;
  }, [content]);

  return (
    <div className="bg-[#2c2c2c] shadow-md rounded-xl p-4 mb-4">
      <div className="flex gap-2 mb-4 flex-wrap">
        <button onClick={() => handleFormat("bold")}><FaBold /></button>
        <button onClick={() => handleFormat("italic")}><FaItalic /></button>
        <button onClick={() => handleFormat("underline")}><FaUnderline /></button>
        <button onClick={() => handleFormat("justifyLeft")}><FaAlignLeft /></button>
        <button onClick={() => handleFormat("justifyCenter")}><FaAlignCenter /></button>
        <button onClick={() => handleFormat("justifyRight")}><FaAlignRight /></button>
        <select onChange={(e) => handleFormat("fontSize", e.target.value)} className="bg-[#1e1e1e] text-white border border-gray-600">
          <option value="3">Normal</option>
          <option value="4">Large</option>
          <option value="5">X-Large</option>
        </select>
      </div>

      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="border border-gray-600 rounded p-4 min-h-[250px] focus:outline-none bg-[#1e1e1e] text-white"
        spellCheck={true}
      ></div>
    </div>
  );
}

export default RichTextEditor;
