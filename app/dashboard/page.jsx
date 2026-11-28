import React from 'react'
import AddNewInterview from './_components/AddNewInterview'
import InterviewList from './_components/InterviewList'

function DashboardPage() {
  return (
    <div className='w-full'>
      {/* Full Width Banner with banner.jpg in the background */}
      <div 
        className="w-full border-b border-gray-200/80 bg-white relative overflow-hidden min-h-[200px] md:min-h-[250px] flex items-center shadow-xs"
        style={{
          backgroundImage: "url('/banner.jpg')",
          backgroundPosition: "right 2rem center",
          backgroundRepeat: "no-repeat",
          backgroundSize: "contain",
        }}
      >
        <div className="w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-8">
          <div className="max-w-lg relative z-10 bg-white/85 md:bg-transparent backdrop-blur-xs md:backdrop-blur-none p-4 md:p-0 rounded-2xl">
            <h1 className="font-extrabold text-3xl md:text-4xl text-zinc-900 tracking-tight">
              Your Dashboard
            </h1>
            <p className="text-zinc-500 mt-2 text-base md:text-lg">
              Create and Start Your AI Mock Interview with real-time feedback
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-8">
        <div className='grid grid-cols-1 md:grid-cols-3 my-5'>
          <AddNewInterview />
        </div>

        {/* Previous Interview List */}
        <InterviewList />
      </div>
    </div>
  )
}

export default DashboardPage
