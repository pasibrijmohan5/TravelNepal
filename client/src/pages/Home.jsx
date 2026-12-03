
import { Link } from 'react-router-dom'

function Home() {
    return (
        <main className="min-h-screen bg-slate-950 text-white">
            <section className="mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-6 text-center">

                <p className="mb-5 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-5 py-2 text-sm text-emerald-300">
                    AI-Powered Tourism Platform
                </p>

                <h1 className="text-5xl font-extrabold tracking-tight md:text-7xl">
                    Explore <span className="text-emerald-400">Nepal</span>
                </h1>

                <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
                    Discover destinations, explore travel opportunities
                    and experience smarter tourism with TravelNepal AI.
                </p>

                <div className="mt-9 flex flex-wrap justify-center gap-4">
                    <Link
                        to="/about"
                        className="rounded-lg bg-emerald-500 px-7 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
                    >
                        Explore Platform
                    </Link>
                </div>

                <div className="mt-16 grid w-full gap-5 md:grid-cols-3">
                    {[
                        {
                            title: 'Smart Tourism',
                            description: 'A foundation for intelligent travel experiences.',
                        },
                        {
                            title: 'AI Integration',
                            description: 'A dedicated Python service for future AI features.',
                        },
                        {
                            title: 'Travel Safety',
                            description: 'A foundation for future travel assistance and alerts.',
                        },
                    ].map((item) => (
                        <div
                            key={item.title}
                            className="rounded-xl border border-slate-700 bg-slate-900 p-7 text-left"
                        >
                            <h2 className="text-xl font-bold text-emerald-400">
                                {item.title}
                            </h2>
                            <p className="mt-3 leading-7 text-slate-400">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>

                <p className="mt-16 text-sm text-slate-500">
                    TravelNepal AI | Project Initialization
                </p>

            </section>
        </main>
    )
}

export default Home
