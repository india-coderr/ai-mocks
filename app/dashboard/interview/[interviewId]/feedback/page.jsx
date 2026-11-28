"use client"
import React, { Suspense, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Button } from '@/components/ui/button'
import { ChevronsUpDown } from 'lucide-react'

function FeedbackContent() {
    const params = useParams();
    const router = useRouter();
    const [feedbackList, setFeedbackList] = useState([]);

    useEffect(() => {
       GetFeedback();  
    }, [params?.interviewId])

    const GetFeedback = async () => {
        if (!params?.interviewId) return;
        const res = await fetch('/api/user-answers?mockId=' + params.interviewId);
        const result = await res.json();
        console.log(result);
        if (Array.isArray(result)) {
            setFeedbackList(result);
        }
    }

    return (
        <div className='p-6 md:p-10 max-w-5xl mx-auto'>
            {feedbackList?.length === 0 ? (
                <h2 className='font-bold text-xl text-gray-500'>No Interview Record Found!</h2>  
            ) : (   
                <>
                    <h2 className='text-3xl font-bold text-green-500'>Congratulations!</h2>
                    <h2 className='font-bold text-2xl'>Here is Your Feedback: </h2>
                    <h2 className='text-gray-700 my-3 text-lg'>Your overall interview rating: <strong>7/10</strong></h2>
                    <h2 className='text-sm text-gray-500'>Find Below Interview Questions With Correct Answers, Your Answer And Feedback For Improvement! </h2>
                    {feedbackList && feedbackList.map((item, index) => (
                        <Collapsible key={index} className='mt-7'>
                            <CollapsibleTrigger className='p-2 bg-gray-200 rounded-lg my-2 text-left flex justify-between gap-7 w-full cursor-pointer'>
                                {item.question} <ChevronsUpDown className='h-5 w-5 shrink-0'/>
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                                <div className='flex flex-col gap-2'>
                                    <h2 className='text-red-500 p-2 border rounded-lg'><strong>Rating:</strong> {item.rating}</h2>
                                    <h2 className='p-2 border rounded-lg bg-red-50 text-sm text-red-900'><strong>Your Answers: </strong>{item.userAns}</h2>
                                    <h2 className='p-2 border rounded-lg bg-green-50 text-sm text-green-900'><strong>Correct Answer: </strong>{item.correctAns}</h2>
                                    <h2 className='p-2 border rounded-lg bg-blue-50 text-sm text-gray-600'><strong>Feedback: </strong>{item.feedback}</h2>
                                </div>
                            </CollapsibleContent>
                        </Collapsible>
                    ))}
                </>
            )}
            <Button className='mt-5 bg-[#4845d2] hover:bg-[#3b38ba] text-white cursor-pointer' onClick={() => router.replace('/dashboard')}>
                Back to Home
            </Button>
        </div>
    )
}

function Feedback() {
    return (
        <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
            <FeedbackContent />
        </Suspense>
    );
}

export default Feedback
