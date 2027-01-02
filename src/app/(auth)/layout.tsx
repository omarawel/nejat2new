export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-[calc(100dvh-8rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] md:min-h-[calc(100dvh-4rem-env(safe-area-inset-top))] w-full items-center justify-center px-3 py-3 sm:px-4 sm:py-5">
      {children}
    </div>
  )
}
