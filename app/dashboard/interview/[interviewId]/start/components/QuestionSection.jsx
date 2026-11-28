"use client"
import React from 'react'
import { Lightbulb, Volume2 } from 'lucide-react'

function QuestionSection({ mockInterviewQuestion, activeQuestionIndex = 0, setActiveQuestionIndex }) {
  const textToSpeech = (text) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop any previous speech
      const speech = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(speech);
    } else {
      alert('Sorry, your browser does not support text to speech');
    }
  };

  return mockInterviewQuestion && (
    <div className='p-6 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 shadow-sm flex flex-col justify-between'>
      <div>
        <div className='flex flex-wrap gap-2.5'>
          {mockInterviewQuestion.map((question, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setActiveQuestionIndex && setActiveQuestionIndex(index)}
              className={`px-4 py-2 rounded-full text-xs md:text-sm font-semibold transition-all cursor-pointer ${activeQuestionIndex === index
                ? 'bg-primary text-white shadow-sm'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
            >
              Question #{index + 1}
            </button>
          ))}
        </div>

        <div className='my-6'>
          <span className='text-xs font-bold uppercase tracking-wider text-primary'>
            Question {activeQuestionIndex + 1} of {mockInterviewQuestion.length}
          </span>
          <h2 className='text-lg md:text-xl font-semibold text-zinc-900 dark:text-zinc-100 mt-2 leading-relaxed'>
            {mockInterviewQuestion[activeQuestionIndex]?.question}
          </h2>

          <button
            type="button"
            className='inline-flex items-center gap-2 mt-4 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-primary hover:border-primary transition-colors cursor-pointer'
            onClick={() => textToSpeech(mockInterviewQuestion[activeQuestionIndex]?.question)}
            title="Listen to question"
          >
            <Volume2 className='h-4 w-4' />
            <span>Listen</span>
          </button>
        </div>
      </div>

      <div className='border border-sky-200 dark:border-sky-900 rounded-xl p-4 bg-sky-50 dark:bg-sky-950/40 text-sky-950 dark:text-sky-200 mt-6'>
        <h3 className='flex gap-2 items-center font-bold text-sky-900 dark:text-sky-300 text-sm'>
          <Lightbulb className='h-4 w-4 shrink-0' />
          Note:
        </h3>
        <p className='text-xs md:text-sm text-sky-900/90 dark:text-sky-200/90 mt-1 leading-relaxed'>
          Click on <strong>Record Answer</strong> when you are ready. Once you finish recording, our AI will evaluate your answer, compare it to the ideal answer, and generate constructive feedback.
        </p>
      </div>
    </div>
  );
}

export default QuestionSection
