"use client"
import React, { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import InterviewItemCard from './InterviewItemCard'

function InterviewList() {
    const { user } = useUser();
    const [interviewList, setInterviewList] = useState([]);

    useEffect(() => {
        user && GetInterviewList();
    }, [user]);

    const GetInterviewList = async () => {
        const email = user?.primaryEmailAddress?.emailAddress;
        if (!email) return;

        const res = await fetch('/api/interview?userEmail=' + encodeURIComponent(email));
        const result = await res.json();
        console.log(result);
        if (Array.isArray(result)) {
            setInterviewList(result);
        }
    };

    return (
        <div>
            <h2 className='font-medium text-xl'>Previous Mock Interview</h2>

            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 my-3'>
                {interviewList && interviewList.map((interview, index) => (
                    <InterviewItemCard
                        interview={interview}
                        key={interview?.mockId || index}
                    />
                ))}
            </div>
        </div>
    );
}

export default InterviewList
