"use client"
import React, { useState } from 'react'
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { LoaderCircle } from "lucide-react"
import { chatSession } from '@/utils/GeminiAIModal';
import { v4 as uuidv4 } from 'uuid';
import { useUser } from '@clerk/nextjs';
import moment from 'moment';
import { toast } from 'sonner';

function AddNewInterview() {
  const [openDialog, setOpenDialog] = useState(false)
  const [jobPosition, setJobPosition] = useState('')
  const [jobDesc, setJobDesc] = useState('')
  const [jobExperience, setJobExperience] = useState('')
  const [loading, setLoading] = useState(false)
  const [jsonResponse, setJsonResponse] = useState([])
  const { user } = useUser();
  const router = useRouter();
  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Check subscription quota
      const userEmail = user?.primaryEmailAddress?.emailAddress;
      if (userEmail) {
        const [subRes, intRes] = await Promise.all([
          fetch(`/api/user-subscription?userEmail=${encodeURIComponent(userEmail)}`),
          fetch(`/api/interview?userEmail=${encodeURIComponent(userEmail)}`),
        ]);
        const subData = await subRes.json();
        const intData = await intRes.json();
        const currentPlan = subData?.plan || 'free';
        const interviewCount = Array.isArray(intData) ? intData.length : 0;

        if (currentPlan === 'free' && interviewCount >= 3) {
          toast.error("Free limit reached (3 mock interviews). Please upgrade to Basic or Pro!");
          setOpenDialog(false);
          router.push('/dashboard/pricing');
          setLoading(false);
          return;
        }

        if (currentPlan === 'basic' && interviewCount >= 15) {
          toast.error("Basic plan limit reached (15 mock interviews). Upgrade to Pro for unlimited!");
          setOpenDialog(false);
          router.push('/dashboard/pricing');
          setLoading(false);
          return;
        }
      }

      console.log({ jobPosition, jobDesc, jobExperience })

      const InputPrompt = `Job Position: ${jobPosition}, Job Description: ${jobDesc}, Years of Experience: ${jobExperience}. Depends on this information, please give us ${process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT || 5} interview questions with answers in JSON format. Give question and answer as fields in JSON.`;

      const result = await chatSession.sendMessage(InputPrompt);
      const MockJsonResp = (result.response.text()).replace(/```json/g, '').replace(/```/g, '').trim();
      console.log(JSON.parse(MockJsonResp));
      setJsonResponse(MockJsonResp);

      if (MockJsonResp) {
        const res = await fetch('/api/interview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mockId: uuidv4(),
            jsonMockResp: MockJsonResp,
            jobDesc: jobDesc,
            jobPosition: jobPosition,
            jobExperience: jobExperience,
            createdBy: user?.primaryEmailAddress?.emailAddress || 'anonymous',
            createdAt: moment().format('DD-MM-yyyy'),
          }),
        });

        const resp = await res.json();
        if (!res.ok) {
          throw new Error(resp?.error || 'Failed to save interview');
        }

        console.log("Inserted ID:", resp);
        if (resp && resp[0]?.mockId) {
          setOpenDialog(false);
          router.push('/dashboard/interview/' + resp[0].mockId);
        }
      }
      else {
        console.log("error");
      }
    } catch (err) {
      console.error("Error generating or saving interview:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div
        className="p-10 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl bg-secondary/50 hover:bg-secondary hover:scale-[1.02] hover:shadow-lg cursor-pointer transition-all duration-200"
        onClick={() => setOpenDialog(true)}
      >
        <h2 className="text-xl font-bold text-center text-gray-800 dark:text-gray-100">
          + Add New
        </h2>
      </div>

      {/* Interview Setup Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-2xl w-full p-6 md:p-8 rounded-2xl bg-white dark:bg-zinc-900 border shadow-2xl">
          <DialogHeader className="space-y-2 text-left">
            <DialogTitle className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-zinc-50 leading-tight">
              Tell us more about your job interviewing
            </DialogTitle>
            <DialogDescription className="text-sm md:text-base text-zinc-500 dark:text-zinc-400">
              Add Details about your job position/role, Job description and years of experience
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onSubmit} className="mt-6 space-y-5">
            {/* Job Position Field */}
            <div className="space-y-2">
              <label className="block text-base font-semibold text-zinc-800 dark:text-zinc-200">
                Job Role/Job Position
              </label>
              <Input
                placeholder="Ex. Full Stack Developer"
                required
                className="h-12 text-base px-4 rounded-lg border-zinc-300 dark:border-zinc-700 focus-visible:ring-2 focus-visible:ring-indigo-500"
                value={jobPosition}
                onChange={(e) => setJobPosition(e.target.value)}
              />
            </div>

            {/* Job Description Field */}
            <div className="space-y-2">
              <label className="block text-base font-semibold text-zinc-800 dark:text-zinc-200">
                Job Description/ Tech Stack (In Short)
              </label>
              <Textarea
                placeholder="Ex. React, Angular, NodeJs, MySql etc"
                required
                className="min-h-[110px] text-base p-3.5 rounded-lg border-zinc-300 dark:border-zinc-700 focus-visible:ring-2 focus-visible:ring-indigo-500 resize-y"
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
              />
            </div>

            {/* Years of Experience Field */}
            <div className="space-y-2">
              <label className="block text-base font-semibold text-zinc-800 dark:text-zinc-200">
                Years of experience
              </label>
              <Input
                placeholder="Ex. 5"
                type="number"
                min="0"
                max="50"
                required
                className="h-12 text-base px-4 rounded-lg border-zinc-300 dark:border-zinc-700 focus-visible:ring-2 focus-visible:ring-indigo-500"
                value={jobExperience}
                onChange={(e) => setJobExperience(e.target.value)}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpenDialog(false)}
                className="h-11 px-5 text-base font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 rounded-lg cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="h-11 px-6 text-base font-semibold bg-[#4845d2] hover:bg-[#3b38ba] text-white rounded-lg shadow-sm transition-all cursor-pointer"
              >
                {loading ? (
                  <>
                    <LoaderCircle className="animate-spin mr-2 h-5 w-5" />
                    Generating...
                  </>
                ) : (
                  'Start Interview'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AddNewInterview
