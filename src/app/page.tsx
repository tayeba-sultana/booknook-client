// Temporary responsive test homepage for BookNook
export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="card w-full max-w-2xl border border-base-300 bg-base-100 p-8 text-center shadow-sm sm:p-12 lg:p-16">
        <h1 className="font-heading text-4xl font-bold tracking-tight text-primary sm:text-5xl lg:text-6xl">
          BookNook
        </h1>

        <p className="mx-auto mt-4 max-w-md text-base text-muted sm:text-lg">
          Your Next Chapter Starts Here
        </p>

        <div className="mt-8 flex justify-center">
          <button type="button" className="btn btn-primary px-8 text-base">
            Browse Books
          </button>
        </div>
      </div>
    </main>
  );
}
