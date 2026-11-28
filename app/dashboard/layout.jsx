import React from 'react'

function DashboardLayout({ children }) {
  return (
    <div className='w-full flex-1'>
      {children}
    </div>
  )
}

export default DashboardLayout
