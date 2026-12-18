"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const API = "http://localhost:4000";

export default function BusDetailPage() {
  const { id } = useParams();

  const [bus, setBus] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [notFoundError, setNotFoundError] = useState("");

  const [customer, setCustomer] = useState("");
  const [quantity, setQuantity] = useState("1");

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function loadData() {
    const busRes = await fetch(`${API}/buses/${id}`);
    const busData = await busRes.json();

    if (!busRes.ok) {
      setNotFoundError(busData.errorMessage || "Couldn't find bus");
      return;
    }

    const bookingsRes = await fetch(`${API}/buses/${id}/bookings`);
    const bookingsData = await bookingsRes.json();

    setBus(busData);
    setBookings(bookingsData);
  }

  useEffect(() => {
    loadData().catch(() => setNotFoundError("Can't connect to server"));
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const res = await fetch(`${API}/buses/${id}/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer,
        quantity: Number(quantity),
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setErrorMessage(data.errorMessage);
      return;
    }

    setSuccessMessage(
      `${customer.trim()},${Number(quantity)} seat confirmed. Order №${data.lastCreatedId}`,
    );
    setCustomer("");
    setQuantity("1");
    await loadData();
  }
  async function handleCancel(bookingId) {
    setErrorMessage("");
    setSuccessMessage("");
    const res = await fetch(`${API}/bookings/${bookingId}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMessage(data.errorMessage);
      return;
    }
    setSuccessMessage(`Order №${data.deletedId} cancelled`);
    await loadData();
  }

  if (notFoundError) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 max-w-sm w-full">
          <p className="text-lg font-bold text-red-600">{notFoundError}</p>
          <Link
            href="/"
            className="inline-block text-sm font-semibold text-slate-700 hover:text-slate-900"
          >
            ← All bus trips
          </Link>
        </div>
      </main>
    );
  }

  if (!bus) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-600 flex items-center justify-center px-4">
        <p className="text-sm">Loading...</p>
      </main>
    );
  }

  const totalPreview = bus.price * (Number(quantity) || 0);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          ← All bus trips
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{bus.emoji}</span>
              <div>
                <h1 className="text-2xl font-extrabold">{bus.city}</h1>
                <p className="text-sm text-slate-500">
                  Moving time: {bus.time}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold">{bus.price}₮</div>
              <div
                className={`text-sm font-semibold ${bus.seats === 0 ? "text-red-600" : "text-emerald-700"}`}
              >
                {" "}
                {bus.seats === 0
                  ? "No seats available"
                  : `Үлдсэн суудал: ${bus.seats}`}
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold">Order seats</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Name
              </label>
              <input
                type="text"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="Azaa"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Seat number
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
              />
            </div>
          </div>

          <div className="text-sm font-bold text-slate-800">
            Total: {totalPreview}₮
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 text-sm transition cursor-pointer"
          >
            Order seats
          </button>

          {successMessage && (
            <p className="text-sm font-semibold text-emerald-700">
              {successMessage}
            </p>
          )}
          {errorMessage && (
            <p className="text-sm font-semibold text-red-600">{errorMessage}</p>
          )}
        </form>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
          <h2 className="text-lg font-bold">Orders ({bookings.length})</h2>

          {bookings.length === 0 ? (
            <p className="text-sm text-slate-500">Nothing so far.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <li
                  key={b.id}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <span className="font-semibold">
                      №{b.id} {b.customer}
                    </span>
                    <span className="text-slate-600">
                      , {b.quantity} seats · {b.total}₮
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCancel(b.id)}
                    className="rounded-lg border border-red-200 text-red-600 hover:bg-red-50 px-3 py-1.5 text-xs font-semibold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
