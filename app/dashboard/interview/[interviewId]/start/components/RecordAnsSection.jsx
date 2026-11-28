"use client"
import React, { useState, useEffect } from 'react'
import Webcam from 'react-webcam'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import useSpeechToText from 'react-hook-speech-to-text'
import { Mic, StopCircle, LoaderCircle, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { chatSession } from '@/utils/GeminiAIModal'
import { useUser } from '@clerk/nextjs'
import moment from 'moment'

function RecordAnsSection({ mockInterviewQuestion, activeQuestionIndex, interviewData }) {
    const [userAnswer, setUserAnswer] = useState('');
    const [showAnswer, setShowAnswer] = useState(false);
    const [loading, setLoading] = useState(false);
    const { user } = useUser();

    const {
        error,
        interimResult,
        isRecording,
        results,
        startSpeechToText,
        stopSpeechToText,
        setResults,
    } = useSpeechToText({
        continuous: true,
        useLegacyResults: false
    });

    // Update userAnswer string as user speaks
    useEffect(() => {
        if (results && results.length > 0) {
            setUserAnswer(results.map((result) => result?.transcript || '').join(' ').trim());
        }
    }, [results]);

    const StartStopRecording = async () => {
        if (isRecording) {
            stopSpeechToText();
        } else {
            setUserAnswer('');
            if (typeof setResults === 'function') setResults([]);
            startSpeechToText();
        }
    };

    const UpdateUserAnswer = async () => {
        if (!userAnswer || userAnswer.trim().length < 10) {
            toast.warning("Please record a longer answer (at least 10 characters).");
            return;
        }

        const currentQuestion = mockInterviewQuestion?.[activeQuestionIndex]?.question;
        const currentCorrectAns =
            mockInterviewQuestion?.[activeQuestionIndex]?.answer ||
            mockInterviewQuestion?.[activeQuestionIndex]?.correctAns ||
            '';

        setLoading(true);
        try {
            const feedbackPrompt = `Question: ${currentQuestion}, User Answer: ${userAnswer}. Depends on question and user answer for given interview question, please give us rating for answer (out of 10) and feedback as areas of improvement if any in just 3 to 5 lines in JSON format with 'rating' field and 'feedback' field`;

            const result = await chatSession.sendMessage(feedbackPrompt);
            const mockJsonResp = (result.response.text()).replace(/```json/g, '').replace(/```/g, '').trim();
            const JsonFeedbackResp = JSON.parse(mockJsonResp);

            const res = await fetch('/api/user-answers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mockId: interviewData?.mockId,
                    question: currentQuestion,
                    correctAns: currentCorrectAns,
                    userAns: userAnswer,
                    feedback: JsonFeedbackResp?.feedback,
                    rating: JsonFeedbackResp?.rating,
                    userEmail: user?.primaryEmailAddress?.emailAddress || 'anonymous',
                    createdAt: moment().format('DD-MM-yyyy')
                })
            });

            if (res.ok) {
                toast.success("Answer & AI Feedback saved successfully!");
                setUserAnswer('');
                if (typeof setResults === 'function') setResults([]);
            } else {
                toast.error("Failed to save answer to database.");
            }
        } catch (err) {
            console.error("Error evaluating answer:", err);
            toast.error("Error evaluating answer. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // When recording stops and answer is long enough, save answer automatically
    useEffect(() => {
        if (!isRecording && userAnswer && userAnswer.length > 10) {
            UpdateUserAnswer();
        }
    }, [isRecording]);

    return (
        <div className='flex items-center justify-center flex-col'>
            <div className='relative flex flex-col justify-center my-6 items-center rounded-2xl bg-zinc-950 p-5 w-full max-w-md shadow-lg border border-zinc-800'>
                <Image
                    src={'/webcam.jpg'}
                    width={200}
                    height={200}
                    alt="Webcam"
                    className='absolute opacity-40 rounded-xl'
                />
                <Webcam
                    mirrored={true}
                    className='rounded-xl w-full object-cover'
                    style={{
                        height: 300,
                        width: '100%',
                        zIndex: 10,
                    }}
                />
            </div>

            {error && (
                <p className='mt-2 text-sm text-red-600 bg-red-50 dark:bg-red-950/40 p-2 rounded-lg border border-red-200 dark:border-red-800'>
                    Speech recognition error: {error}. Please ensure microphone permission is granted.
                </p>
            )}

            <div className='flex flex-wrap items-center justify-center gap-4 my-6'>
                <Button
                    type="button"
                    variant={isRecording ? "destructive" : "outline"}
                    className="h-12 px-6 shadow-sm font-semibold transition-all"
                    disabled={loading}
                    onClick={StartStopRecording}
                >
                    {loading ? (
                        <span className='flex items-center gap-2 text-zinc-500'>
                            <LoaderCircle className='animate-spin h-5 w-5' />
                            Saving & Analyzing...
                        </span>
                    ) : isRecording ? (
                        <span className='flex items-center gap-2 text-white animate-pulse'>
                            <StopCircle className='h-5 w-5' />
                            Stop Recording
                        </span>
                    ) : (
                        <span className='flex items-center gap-2 text-primary dark:text-zinc-100'>
                            <Mic className='h-5 w-5' />
                            Record Answer
                        </span>
                    )}
                </Button>

                <Button
                    type="button"
                    variant="secondary"
                    className="h-12 px-5 text-sm font-medium"
                    onClick={() => {
                        console.log("Current answer:", userAnswer);
                        setShowAnswer((prev) => !prev);
                    }}
                >
                    {showAnswer ? 'Hide User Answer' : 'Show User Answer'}
                </Button>
            </div>

            {showAnswer && (
                <div className='w-full max-w-md p-4 border rounded-xl bg-zinc-50 dark:bg-zinc-900 shadow-sm text-sm border-zinc-200 dark:border-zinc-800 transition-all'>
                    <div className='flex items-center gap-2 text-primary font-semibold mb-1'>
                        <Sparkles className='h-4 w-4' />
                        <strong>Your Transcribed Answer:</strong>
                    </div>
                    <p className='text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap'>
                        {userAnswer || interimResult || 'No speech recorded yet. Click "Record Answer" and start speaking.'}
                    </p>
                </div>
            )}
        </div>
    );
}

export default RecordAnsSection
