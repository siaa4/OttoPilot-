import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import "./TripPdf.css";

const SECTIONS = [
	["flight", "Flight"],
	["hotel", "Stay"],
	["activity", "Activities"],
	["restaurant", "Food"]
];

const LINK_LABEL = {
	hotel: name => "View stay",
	activity: name => "About " + name,
	restaurant: name => "Menu"
};

const TIME_WORDS = {
	breakfast: 8 * 60, morning: 9 * 60, brunch: 10 * 60, lunch: 12.5 * 60,
	afternoon: 15 * 60, dinner: 19 * 60, evening: 20 * 60, night: 22 * 60
};

function money(amount) {
	const n = Math.round(Number(amount || 0) * 100) / 100;
	return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function timeValue(text) {
	const t = String(text || "").trim().toLowerCase();
	for (const word in TIME_WORDS) {
		if (t.includes(word)) return TIME_WORDS[word];
	}
	const clock = t.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
	if (clock) {
		let hour = Number(clock[1]);
		if (clock[3] === "pm" && hour < 12) hour += 12;
		if (clock[3] === "am" && hour === 12) hour = 0;
		return hour * 60 + Number(clock[2] || 0);
	}
	return 99999;
}

function formatDateTime(text) {
	const parts = String(text || "").match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
	if (!parts) return "";
	const date = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]), Number(parts[4]), Number(parts[5]));
	return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function isWebLink(url) {
	return /^https?:\/\//i.test(String(url || ""));
}

function FlightTimes({ item }) {
	const departs = formatDateTime(item.departure_time);
	const arrives = formatDateTime(item.arrival_time);
	if (!departs && !arrives) return null;
	return (
		<div className="times">
			{departs && <><b>Departs:</b> {departs}</>}
			{departs && arrives && <>&nbsp;|&nbsp;</>}
			{arrives && <><b>Arrives:</b> {arrives}</>}
		</div>
	);
}

function Links({ item }) {
	const makeLabel = LINK_LABEL[item.item_type];
	const showLink = isWebLink(item.link) && makeLabel;
	if (!showLink && !item.address) return null;
	return (
		<div className="links">
			{showLink && <a href={item.link}>{makeLabel(item.item_name)}</a>}
			{showLink && item.address && <>&nbsp;|&nbsp;</>}
			{item.address}
		</div>
	);
}

function Item({ item }) {
	return (
		<div className="item">
			{item.time_of_day ? item.time_of_day + ": " : ""}
			<b>{item.item_name}</b>
			{item.price_level ? <> <span className="price">{"$".repeat(item.price_level)}</span></> : null}
			{" - " + money(item.cost)}
			<FlightTimes item={item} />
			{item.description && <div className="desc">{item.description}</div>}
			<Links item={item} />
		</div>
	);
}

function Day({ dayNumber, dayItems }) {
	return (
		<>
			<div className="day-bar">Day {dayNumber}</div>
			{SECTIONS.map(([type, title]) => {
				const list = dayItems.filter(item => item.item_type === type)
					.sort((a, b) => timeValue(a.time_of_day) - timeValue(b.time_of_day));
				if (list.length === 0) return null;
				return (
					<div key={type}>
						<h4>{title}</h4>
						{list.map(item => <Item key={item.item_id} item={item} />)}
					</div>
				);
			})}
		</>
	);
}

export default function TripPdf({ tripId }) {
	const [data, setData] = useState(null);
	const [error, setError] = useState("");

	const load = useCallback(async () => {
		try {
			const response = await fetch("/api/trip?id=" + encodeURIComponent(tripId));
			if (!response.ok) throw new Error("not found");
			const result = await response.json();
			flushSync(() => { setData(result); setError(""); });
			return true;
		} catch (e) {
			flushSync(() => setError("Could not load this trip."));
			return false;
		}
	}, [tripId]);

	useEffect(() => {
		load();
		window.addEventListener("focus", load);
		return () => window.removeEventListener("focus", load);
	}, [load]);

	async function downloadPdf() {
		if (await load()) window.print();
	}

	if (!data) return <div className="trip-pdf">{error || "Loading..."}</div>;

	const { trip, items } = data;

	const days = {};
	for (const item of items) {
		(days[item.day_number] = days[item.day_number] || []).push(item);
	}
	const dayNumbers = Object.keys(days).map(Number).sort((a, b) => a - b);

	const spent = items.reduce((sum, item) => sum + Number(item.cost || 0), 0);
	const byType = {};
	for (const item of items) {
		byType[item.item_type] = (byType[item.item_type] || 0) + Number(item.cost || 0);
	}
	const split = SECTIONS.filter(([type]) => byType[type] !== undefined)
		.map(([type, title]) => `${title}: ${money(byType[type])}`).join(" \u00a0|\u00a0 ");

	const numDays = trip.num_days || dayNumbers.length;
	const dates = trip.start_date ? `${String(trip.start_date).slice(0, 10)} to ${String(trip.end_date || "?").slice(0, 10)}` : "Flexible";
	const place = [trip.city, trip.country].filter(Boolean).join(", ");

	return (
		<div className="trip-pdf">
			<button className="pdf-button no-print" onClick={downloadPdf}>Download PDF</button>
			{error && <div className="no-print">{error}</div>}

			<h1>{numDays ? numDays + "-Day Trip" : "Trip"} to {place || "..."}</h1>
			<div className="sub">Planned for {trip.full_name} by OttoPilot</div>
			<div className="overview">
				<div><b>Flying from:</b> {trip.departing_from || "-"}</div>
				<div><b>Flying to:</b> {place || "-"}</div>
				<div><b>Dates:</b> {dates}</div>
				<div><b>Budget:</b> {money(trip.budget)}</div>
				<div><b>Planned spend:</b> {money(spent)}</div>
				<div><b>Left over:</b> {money(Number(trip.budget || 0) - spent)}</div>
			</div>
			{split && <>
				<div className="split-title">Cost Breakdown</div>
				<div className="split">{split}</div>
			</>}

			{dayNumbers.map(dayNumber => <Day key={dayNumber} dayNumber={dayNumber} dayItems={days[dayNumber]} />)}
			{isWebLink(trip.booking_url) && <>
				<div className="day-bar">Ready to book?</div>
				<div className="book">Flight tickets: <a href={trip.booking_url}>{trip.booking_url}</a></div>
			</>}
		</div>
	);
}
