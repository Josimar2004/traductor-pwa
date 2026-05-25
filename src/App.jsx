import { useEffect, useRef, useState } from 'react';
import { translateText } from './services/translate';

const STORAGE_KEY = 'traductor_history';

export default function App() {
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('es');
  const [targetLang, setTargetLang] = useState('en');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveHistory = (items) => {
    const updated = items.slice(0, 5);
    setHistory(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleTranslate = async () => {
    if (!inputText.trim()) return;

    try {
      setLoading(true);
      const result = await translateText(inputText, sourceLang, targetLang);
      setTranslatedText(result);

      const newItem = {
        original: inputText,
        translated: result,
        from: sourceLang,
        to: targetLang,
        date: new Date().toLocaleString()
      };

      saveHistory([newItem, ...history]);
    } catch (error) {
      alert(error.message || 'Ocurrió un error al traducir.');
    } finally {
      setLoading(false);
    }
  };

  const startVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Tu navegador no soporta reconocimiento de voz.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = sourceLang === 'es' ? 'es-ES' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputText(transcript);
    };

    recognition.onerror = () => {
      alert('No se pudo escuchar el micrófono.');
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const speakTranslation = () => {
    if (!translatedText) return;

    const utterance = new SpeechSynthesisUtterance(translatedText);
    utterance.lang = targetLang === 'es' ? 'es-ES' : 'en-US';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const swapLanguages = () => {
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
    setTranslatedText('');
  };

  return (
    <div className="app">
      <div className="card">
        <h1>Traductor IA</h1>
        <p className="subtitle">Voz, texto y traducción en una sola pulse.</p>

        <div className="lang-row">
          <select value={sourceLang} onChange={(e) => setSourceLang(e.target.value)}>
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>

          <button className="swap-btn" onClick={swapLanguages}>⇄</button>

          <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)}>
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
        </div>

        <textarea
          className="text-area"
          placeholder="Escribe o dicta tu texto aquí..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />

        <div className="actions">
          <button className="secondary" onClick={startVoiceInput}>
            🎤 Hablar
          </button>
          <button className="primary" onClick={handleTranslate} disabled={loading}>
            {loading ? 'Traduciendo...' : 'Traducir'}
          </button>
        </div>

        <div className="result-box">
          <div className="result-header">
            <h2>Resultado</h2>
            <button className="secondary small" onClick={speakTranslation}>
              🔊 Escuchar
            </button>
          </div>
          <p>{translatedText || 'Aquí aparecerá la traducción...'}</p>
        </div>

        <div className="history-box">
          <h2>Historial</h2>
          {history.length === 0 ? (
            <p className="history-empty">Todavía no hay traducciones guardadas.</p>
          ) : (
            history.map((item, index) => (
              <div className="history-item" key={index}>
                <strong>{item.original}</strong>
                <span>{item.translated}</span>
                <small>{item.date}</small>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}