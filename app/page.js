import Link from "next/link";
import Image from "next/image";
import { Show, SignInButton } from "@clerk/nextjs";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-6 md:p-10 bg-zinc-50 dark:bg-zinc-950 text-center">
      <div className="max-w-xl w-full overflow-hidden bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
        <div className="relative w-full h-48 md:h-56">
          <Image
            src="/interview-banner.jpg"
            alt="Interview Preparation Banner"
            fill
            className="object-cover"
            priority
          />
        </div>

        <div className="space-y-6 p-6 md:p-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            AI Mock Interview
          </h1>
          <p className="text-base md:text-lg text-zinc-600 dark:text-zinc-400">
            Prepare for your next technical interview with intelligent questions and tailored feedback.
          </p>
          <Suspense fallback={null}>
            <div className="pt-2 flex justify-center">
              <Show when="signed-in">
                <Link href="/dashboard">
                  <Button className="px-8 py-6 text-base font-semibold bg-[#4845d2] hover:bg-[#3b38ba] text-white rounded-xl shadow cursor-pointer">
                    Go to Dashboard
                  </Button>
                </Link>
              </Show>
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <Button className="px-6 py-3 text-base font-semibold bg-[#4845d2] hover:bg-[#3b38ba] text-white rounded-xl shadow cursor-pointer">
                    Get Started 
                  </Button>
                </SignInButton>
              </Show>
            </div>
          </Suspense>
        </div>
      </div>
    </main>
  );
}
