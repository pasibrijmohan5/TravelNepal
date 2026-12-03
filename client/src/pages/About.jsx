
import { Link } from 'react-router-dom'

function About() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-white">
            <div className="max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-10 text-center">
                <h1 className="text-4xl font-bold text-emerald-400">
                    About TravelNepal AI
                </h1>

                <p className="mt-5 leading-8 text-slate-300">
                    TravelNepal AI is an intelligent tourism platform
                    designed to improve travel planning, destination
                    discovery and travel safety in Nepal.
                </p>

                <Link
                    to="/"
                    className="mt-8 inline-block rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950"
                >
                    Back to Home
                </Link>
            </div>
        </main>
    )
}

export default About
