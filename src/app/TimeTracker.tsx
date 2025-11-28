'use client';

import { useEffect, useRef, useState } from "react";

type TimeSlot = {
    id: String,
    start: Date,
    end: Date,
}

export default function TimeTracker() {
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [timeTable, setTimeTable] = useState<TimeSlot[]>([]);
    const [currentTime, setCurrentTime] = useState<String>('0:00:00');

    // Use Ref for mutable ID that doesn't trigger re-render
    const timeoutRef = useRef<number | null>(null);

    function runClock() {
        let d = new Date();
        let sync = d.getMilliseconds();
        let syncedTimeout = 1000 - sync;

        setCurrentTime(d.toLocaleTimeString());

        // Set the new timeout and store the ID in the ref
        const newTimeoutID = window.setTimeout(runClock, syncedTimeout);
        timeoutRef.current = newTimeoutID;
    }

    function onStart(): void {
        if (timeoutRef.current !== null) return;

        setStartDate(new Date());
        runClock();
    }

    function onStop(): void {
        let endDate = new Date();

        if (startDate === null) {
            console.error("Cannot stop timer before it has been started.");
            return; // Exit the function if startDate is null
        }

        setTimeTable((prev) => {
            return [
                {
                    id: `${startDate.getDay()}-${startDate.getMinutes()}`,
                    start: startDate,
                    end: endDate
                },
                ...prev
            ]
        });

        // Clear the running timer using the non-stale ref value
        if (timeoutRef.current !== null) {
            window.clearTimeout(timeoutRef.current);
        }

        // Reset the ref
        timeoutRef.current = null;

         setCurrentTime('0:00:00');
    }

    const mappedTimeTable = timeTable.map((item, index) => {
        const d = item;
        const startTime = `${d.start.getHours()}:${d.start.getMinutes()}`;
        const endTime = `${d.end.getHours()}:${d.end.getMinutes()}`;

        return (
            <div key={`${item.id}-${index + 1}`} className="time-row">
                {startTime} - {endTime}
            </div>
        );
    });

    return (
        <div>
            <section>
                <h1>Time: <span>{currentTime}</span></h1>
                <button type="button" id="start-btn" onClick={onStart}>Start</button>
                <button type="button" id="stop-btn" onClick={onStop}>Stop</button>

                <div id="time-table">{mappedTimeTable}</div>
            </section>
            <section>
                <h2></h2>
            </section>
        </div>
    );
}