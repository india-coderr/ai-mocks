"use client";
import React, { Suspense, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import QuestionSection from './components/QuestionSection'
import { Button } from '@/components/ui/button'
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'

const RecordAnsSection = dynamic(() => import('./components/RecordAnsSection'), {
    ssr: false,
});

function StartInterviewContent() {
    const params = useParams();
    const [interviewData, setInterviewData] = useState();
    const [mockInterviewQuestion, setMockInterviewQuestion] = useState();
    const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);

    useEffect(() => {
        if (params.interviewId) {
            GetInterviewDetails();
        }
    }, [params.interviewId]);

    const GetInterviewDetails = async () => {
        if (!params.interviewId) return;
        try {
            const res = await fetch('/api/interview?interviewId=' + params.interviewId);
            const result = await res.json();
            if (Array.isArray(result) && result.length > 0) {
                const jsonMockResp = JSON.parse(result[0].jsonMockResp);
                setMockInterviewQuestion(jsonMockResp);
                setInterviewData(result[0]);
            }
        } catch (error) {
            console.error('Failed to load interview details:', error);
        }
    };

    return (
        <div className='p-6 md:p-10 max-w-7xl mx-auto'>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                {/* Questions Section */}
                <QuestionSection
                    mockInterviewQuestion={mockInterviewQuestion}
                    activeQuestionIndex={activeQuestionIndex}
                    setActiveQuestionIndex={setActiveQuestionIndex}
                />

                {/* Video / Audio Recording Section */}
                <RecordAnsSection
                    mockInterviewQuestion={mockInterviewQuestion}
                    activeQuestionIndex={activeQuestionIndex}
                    interviewData={interviewData}
                />
            </div>

            {/* Navigation Footer */}
            <div className='flex justify-end items-center gap-4 my-8 pt-4 border-t border-zinc-200 dark:border-zinc-800'>
                {activeQuestionIndex > 0 && (
                    <Button
                        variant="outline"
                        className="h-11 px-5 border-zinc-300 dark:border-zinc-700"
                        onClick={() => setActiveQuestionIndex(activeQuestionIndex - 1)}
                    >
                        <ArrowLeft className='mr-2 h-4 w-4' /> Previous Question
                    </Button>
                )}

                {mockInterviewQuestion && activeQuestionIndex !== mockInterviewQuestion.length - 1 && (
                    <Button
                        className="h-11 px-6 bg-primary text-white hover:bg-primary/90 shadow-sm"
                        onClick={() => setActiveQuestionIndex(activeQuestionIndex + 1)}
                    >
                        Next Question <ArrowRight className='ml-2 h-4 w-4' />
                    </Button>
                )}

                {mockInterviewQuestion && activeQuestionIndex === mockInterviewQuestion.length - 1 && (
                    <Link href={'/dashboard/interview/' + (interviewData?.mockId || params.interviewId) + '/feedback'}>
                        <Button className="h-11 px-6 bg-red-600 hover:bg-red-700 text-white shadow-sm font-semibold">
                            <CheckCircle2 className='mr-2 h-4 w-4' /> End Interview
                        </Button>
                    </Link>
                )}
            </div>
        </div>
    );
}

function StartInterview() {
    return (
        <Suspense fallback={<div className="p-10 text-center">Loading interview questions...</div>}>
            <StartInterviewContent />
        </Suspense>
    );
}

export default StartInterview
