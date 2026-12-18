"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API = "http://localhost:4000";

export default function HomePage() {
  const [buses, setBuses] = useState([]);
  const [stats, setStats] = useState(null);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch(`${API}/buses`).then((r) => r.json()),
      fetch(`${API}/stats`).then((r) => r.json()),
    ])
      .then(([busesData, statsData]) => {
        setBuses(busesData);
        setStats(statsData);
      })
      .catch(() => setError("Couldn't connect to server"));
  }, []);

  const visibleBuses = onlyAvailable
    ? buses.filter((bus) => bus.seats > 0)
    : buses;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight">
            🚌 Bus tickets
          </h1>
          <button
            type="button"
            onClick={() => setOnlyAvailable((prev) => !prev)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              onlyAvailable
                ? "bg-emerald-600 text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            {onlyAvailable ? "✓ Available seats" : "Available seats"}
          </button>
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
            {error}
          </p>
        )}

        {stats && (
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 text-center">
              <div className="text-xs text-slate-500">Order</div>
              <div className="text-xl font-bold">{stats.bookings}</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 text-center">
              <div className="text-xs text-slate-500">Sold seats</div>
              <div className="text-xl font-bold">{stats.seats}</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 text-center">
              <div className="text-xs text-slate-500">Total income</div>
              <div className="text-xl font-bold">
                {stats.revenue.toLocaleString("en-US")}₮
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {visibleBuses.map((bus) => {
            const soldOut = bus.seats === 0;
            return (
              <Link
                key={bus.id}
                href={`/${bus.id}`}
                className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md hover:border-slate-300 transition space-y-3 block"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl">{bus.emoji}</span>
                    <div>
                      <h2 className="font-bold text-lg text-slate-900">
                        {bus.city}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Moving time: {bus.time}
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-bold text-slate-900">
                    {bus.price.toLocaleString("en-US")}₮
                  </div>
                </div>

                <div
                  className={`text-sm font-semibold ${
                    soldOut ? "text-red-600" : "text-emerald-700"
                  }`}
                >
                  {soldOut ? "Суудал дууссан" : `Seats left: ${bus.seats}`}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
