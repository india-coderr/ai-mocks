"use client"
import React from 'react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation';

function InterviewItemCard({ interview }) {
    const router = useRouter();

    const onStart = () => {
        router.push('/dashboard/interview/' + interview?.mockId)
    }

    const onFeedbackPress = () => {
        router.push('/dashboard/interview/' + interview?.mockId + "/feedback")
    }

    return (
        <div className='border shadow-sm rounded-lg p-4 bg-white dark:bg-zinc-900'>
            <h2 className='font-bold text-[#4845d2] text-lg'>{interview?.jobPosition}</h2>
            <h2 className='text-sm text-gray-600 dark:text-zinc-400 mt-1'>{interview?.jobExperience} Years of Experience</h2>
            <h2 className='text-xs text-gray-400 mt-1'>Created At: {interview?.createdAt}</h2>

            <div className='grid grid-cols-2 gap-3 mt-4'>
                <Button 
                    variant="outline" 
                    className="w-full h-10 px-4 py-2 border-[#4845d2] text-[#4845d2] hover:bg-[#4845d2] hover:text-white transition-all cursor-pointer font-medium text-sm rounded-lg"
                    onClick={onFeedbackPress}     
                >
                    Feedback
                </Button>
                <Button 
                    className="w-full h-10 px-4 py-2 bg-[#4845d2] hover:bg-[#3b38ba] text-white transition-all cursor-pointer font-medium text-sm rounded-lg shadow-sm"
                    onClick={onStart}
                >
                    Start
                </Button>
            </div>
        </div>
    )
}

export default InterviewItemCard