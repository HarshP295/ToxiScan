import React, { useState } from 'react';

const toxicWordsList = ['stupid', 'idiot', 'dumb', 'hate', 'kill', 'die', 'ugly', 'moron', 'loser', 'trash', 'scum', 'bitch', 'fuck', 'shit'];

function Home() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const sampleTexts = [
    { label: "Safe Example", text: "I think you did a great job on this project!" },
    { label: "Toxic Example", text: "You are an absolute idiot and a loser. I hate you." }
  ];

  const handleAnalyze = async (inputText) => {
    const textToAnalyze = inputText || text;
    if (!textToAnalyze.trim()) {
      setError("Please enter some text to analyze.");
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: textToAnalyze }),
      });

      if (!response.ok) {
        throw new Error('Analysis failed. Make sure the backend is running.');
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getOverallClassification = () => {
    if (!results) return null;
    const maxScore = Math.max(...Object.values(results));
    if (maxScore > 0.8) return { label: "Toxic", color: "text-red-600", bg: "bg-red-100" };
    if (maxScore > 0.4) return { label: "Moderate", color: "text-orange-600", bg: "bg-orange-100" };
    return { label: "Safe", color: "text-green-600", bg: "bg-green-100" };
  };

  const getDominantLabel = () => {
    if (!results) return null;
    let maxLabel = '';
    let maxVal = -1;
    for (const [key, val] of Object.entries(results)) {
      if (val > maxVal) {
        maxVal = val;
        maxLabel = key;
      }
    }
    return { label: maxLabel, score: maxVal };
  };

  const highlightText = (inputText) => {
    if (!inputText) return null;
    const words = inputText.split(/\b/);
    return words.map((word, index) => {
      const cleanWord = word.replace(/[^\w\s]|_/g, "");
      if (toxicWordsList.includes(cleanWord.toLowerCase())) {
        return <span key={index} className="bg-red-200 text-red-800 font-medium px-1 mx-[1px] rounded">{word}</span>;
      }
      return word;
    });
  };

  const classification = getOverallClassification();
  const dominant = getDominantLabel();

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="text-center space-y-3 mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-brand-100 rounded-full mb-2">
            <span className="text-xl">🛡️</span>
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            Real-Time <span className="text-brand-600">Hate Speech</span> Detection
          </h1>
          <p className="text-slate-500 max-w-2xl mx-auto text-lg">
            Analyze text for toxicity, insults, and threats using advanced AI models. 
            Powered by BERT and the Jigsaw dataset.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Input Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 transition-all hover:shadow-md">
              <label htmlFor="text-input" className="block text-sm font-semibold text-slate-700 mb-3">
                Enter text to analyze
              </label>
              <textarea
                id="text-input"
                rows={5}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all resize-none mb-5 text-slate-800"
                placeholder="Type something here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              
              <div className="flex flex-wrap gap-2 mb-6">
                {sampleTexts.map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => setText(sample.text)}
                    className="text-xs font-semibold px-4 py-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800 transition-colors"
                  >
                    Try {sample.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => handleAnalyze()}
                disabled={loading}
                className={`w-full py-3.5 px-4 rounded-xl text-white font-bold text-lg transition-all transform active:scale-[0.98] ${
                  loading ? 'bg-brand-400 cursor-not-allowed' : 'bg-brand-600 hover:bg-brand-700 shadow-md hover:shadow-lg'
                } flex justify-center items-center`}
              >
                {loading ? 'Analyzing Text...' : 'Analyze Text'}
              </button>

              {error && (
                <div className="mt-5 p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100 flex items-start gap-3">
                  ⚠️ {error}
                </div>
              )}
            </div>

            {/* Analysis Box */}
            {text && !loading && results && (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 animate-fade-in-up">
                <h3 className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-wider">Highlighted Text</h3>
                <div className="p-5 bg-slate-50 rounded-2xl text-slate-800 whitespace-pre-wrap font-medium leading-relaxed border border-slate-100">
                  {highlightText(text)}
                </div>
              </div>
            )}

            {/* Bias Note */}
            <div className="bg-blue-50/80 rounded-2xl p-5 border border-blue-100 flex gap-4">
              <div className="text-blue-500 mt-1 flex-shrink-0 text-xl">ℹ️</div>
              <div>
                <h4 className="text-sm font-bold text-blue-900">Note on Model Bias</h4>
                <p className="text-sm text-blue-800 mt-1.5 leading-relaxed">
                  Automated toxicity detection can exhibit biases based on the data it was trained on. 
                  It may incorrectly flag neutral text containing specific identity terms as toxic.
                </p>
              </div>
            </div>
          </div>

          {/* Results Sidebar Column */}
          <div className="lg:col-span-1 space-y-6">
            {results ? (
              <div className="space-y-6 animate-fade-in-up">
                {/* Overall Classification Dashboard */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                  <h2 className="text-lg font-bold text-slate-800 mb-5 border-b border-slate-100 pb-3 flex items-center justify-between">
                    Results Overview
                    <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">Real-time</span>
                  </h2>
                  
                  <div className="text-center mb-6 py-2">
                    <div className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-widest">Classification</div>
                    <div className={`inline-block px-6 py-2.5 rounded-full text-xl font-bold shadow-sm ${classification.bg} ${classification.color}`}>
                      {classification.label}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100">
                      <div className="text-xs font-semibold text-slate-500 mb-1">Max Toxicity</div>
                      <div className="text-2xl font-black text-slate-800">
                        {(dominant.score * 100).toFixed(1)}<span className="text-lg text-slate-400">%</span>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100 flex flex-col justify-center">
                      <div className="text-xs font-semibold text-slate-500 mb-1">Dominant</div>
                      <div className="text-sm font-bold text-brand-600 uppercase break-words">
                        {dominant.label}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Score Bars */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                  <h3 className="text-sm font-bold text-slate-800 mb-5 uppercase tracking-wider">Toxicity Metrics</h3>
                  <div className="space-y-5">
                    {Object.entries(results).map(([label, score]) => {
                      const percentage = (score * 100).toFixed(1);
                      const isHighest = label === dominant.label;
                      
                      return (
                        <div key={label} className="group">
                          <div className="flex justify-between text-sm mb-1.5">
                            <span className={`capitalize font-semibold ${isHighest ? 'text-red-600' : 'text-slate-600 group-hover:text-slate-900 transition-colors'}`}>
                              {label}
                            </span>
                            <span className={`font-mono text-xs ${isHighest ? 'text-red-600 font-bold' : 'text-slate-500'}`}>
                              {percentage}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                            <div 
                              className={`h-3 rounded-full transition-all duration-1000 ease-out ${isHighest ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-brand-500'}`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 h-full min-h-[400px] flex flex-col items-center justify-center text-center space-y-5 text-slate-400">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-2">
                  <span className="text-3xl grayscale opacity-50">📊</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-600">No Data Yet</h3>
                <p className="text-sm">Enter some text and click Analyze to view detailed toxicity metrics and classification.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
