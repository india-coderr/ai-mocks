"use client"
import React, { Suspense, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Webcam from "react-webcam"
import { WebcamIcon, Lightbulb } from 'lucide-react'
import { Button } from '@/components/ui/button'

function InterviewContent() {
    const params = useParams();
    const router = useRouter();

    const [interviewData, setInterviewData] = useState();
    const [webcamEnable, setWebcamEnable] = useState(false);

    useEffect(() => {
        if (params.interviewId) {
            GetInterviewDetails();
        }
    }, [params.interviewId]);

    const GetInterviewDetails = async () => {
        if (!params.interviewId) return;
        const res = await fetch('/api/interview?interviewId=' + params.interviewId);
        const result = await res.json();
        if (Array.isArray(result) && result.length > 0) {
            setInterviewData(result[0]);
        }
    };

    return (
        <div className='my-8 max-w-5xl mx-auto'>
            <h2 className='font-bold text-2xl md:text-3xl text-zinc-900 dark:text-zinc-100'>
                Let&apos;s Get Started
            </h2>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-8 mt-6'>
                <div className='flex flex-col gap-5'>
                    <div className='flex flex-col p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm gap-4'>
                        <h2 className='text-base md:text-lg'>
                            <strong className='text-zinc-800 dark:text-zinc-200'>Job Role / Position:</strong>{' '}
                            <span className='text-primary font-semibold'>{interviewData?.jobPosition}</span>
                        </h2>
                        <h2 className='text-base md:text-lg'>
                            <strong className='text-zinc-800 dark:text-zinc-200'>Job Description / Tech Stack:</strong>{' '}
                            <span className='text-zinc-600 dark:text-zinc-300'>{interviewData?.jobDesc}</span>
                        </h2>
                        <h2 className='text-base md:text-lg'>
                            <strong className='text-zinc-800 dark:text-zinc-200'>Years of Experience:</strong>{' '}
                            <span className='text-zinc-600 dark:text-zinc-300'>{interviewData?.jobExperience}</span>
                        </h2>
                    </div>

                    <div className='p-5 border rounded-xl border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'>
                        <h2 className='flex gap-2 items-center font-bold text-amber-800 dark:text-amber-300'>
                            <Lightbulb className='h-5 w-5' />
                            Information
                        </h2>
                        <p className='mt-2.5 text-sm leading-relaxed text-amber-900/90 dark:text-amber-200/90'>
                            Enable your Video Webcam and Microphone by clicking the &ldquo;Enable Camera and Microphone&rdquo; button to begin your AI-generated mock interview. The session contains 5 questions tailored to your job role and experience, and once you complete them, you will receive a detailed performance report based on your responses. Please note that we never record your video, and you can disable webcam access at any time whenever you want.
                        </p>
                    </div>
                </div>

                <div className='flex flex-col justify-center'>
                    {webcamEnable ? (
                        <Webcam
                            onUserMediaError={() => setWebcamEnable(false)}
                            mirrored={true}
                            className='my-4 rounded-xl border border-zinc-200 dark:border-zinc-800 w-full object-cover shadow-sm'
                            style={{
                                height: 320,
                                width: '100%'
                            }}
                        />
                    ) : (
                        <div className='flex flex-col items-center justify-center h-80 w-full my-4 p-8 bg-zinc-100 dark:bg-zinc-900 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800'>
                            <WebcamIcon className='h-24 w-24 text-zinc-400 dark:text-zinc-600' />
                            <p className='text-xs text-zinc-400 mt-2'>Camera is currently off</p>
                        </div>
                    )}

                    <div className='flex flex-wrap items-center gap-3 mt-4'>
                        <Button
                            type="button"
                            variant="ghost"
                            className="flex-1 h-12 border border-primary/30 hover:bg-primary/10 text-primary cursor-pointer transition-all"
                            onClick={() => setWebcamEnable((prev) => !prev)}
                        >
                            {webcamEnable ? 'Disable Camera & Mic' : 'Enable Camera & Mic'}
                        </Button>
                        <Button
                            type="button"
                            className="flex-1 h-12 bg-[#4845d2] hover:bg-[#3b38ba] text-white font-medium cursor-pointer transition-all shadow-sm"
                            onClick={() => {
                                router.push('/dashboard/interview/' + params.interviewId + '/start');
                            }}
                        >
                            Start My Interview →
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Interview() {
    return (
        <Suspense fallback={<div className="p-10 text-center">Loading interview details...</div>}>
            <InterviewContent />
        </Suspense>
    );
}

export default Interview
