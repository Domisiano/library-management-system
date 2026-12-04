import { useState } from 'react';

const STUDY_SPACES = [
  { id: '1', label: 'Room A (4 seats)' },
  { id: '2', label: 'Quiet Study Room (6 seats)' },
  { id: '3', label: 'Study Pod B (2 seats)' },
];

function getToday() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
    setSubmitted(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitted(false);

    if (!form.spaceId || !form.date || !form.startTime || !form.endTime) {
      setError('Complete every field before reviewing your booking request.');
      return;
    }
    if (form.date < getToday()) {
      setError('Choose today or a future date.');
      return;
    }
    if (form.endTime <= form.startTime) {
      setError('The end time must be later than the start time.');
      return;
    }

    setSubmitted(true);
  }

  const selectedSpace = STUDY_SPACES.find((space) => space.id === form.spaceId);

  return (
    <section className="week4-page week4-booking-layout">
      <div>
        <p className="eyebrow">Find your focus</p>
        <h1>Book a study space</h1>
        <p className="week4-intro">Choose a space and a time that works for you.</p>

        <form className="week4-form week4-booking-form" onSubmit={handleSubmit}>
          <label htmlFor="spaceId">Study space</label>
          <select
            id="spaceId"
            name="spaceId"
            value={form.spaceId}
            onChange={handleChange}
            required
          >
            <option value="">Select a study space</option>
            {STUDY_SPACES.map((space) => (
              <option key={space.id} value={space.id}>{space.label}</option>
            ))}
          </select>

          <label htmlFor="booking-date">Date</label>
          <input
            id="booking-date"
            type="date"
            name="date"
            min={getToday()}
            value={form.date}
            onChange={handleChange}
            required
          />

          <div className="week4-time-grid">
            <div>
              <label htmlFor="startTime">Start time</label>
              <input
                id="startTime"
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label htmlFor="endTime">End time</label>
              <input
                id="endTime"
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {error && <p className="week4-error" role="alert">{error}</p>}
          <button className="button button-primary" type="submit">
            Review booking request
          </button>
        </form>
      </div>

      <aside className="week4-booking-note">
        <p className="eyebrow">Booking information</p>
        <h2>Plan a productive session</h2>
        <p>
          This Week 4 form validates and previews the details. It does not reserve a
          room yet because the booking API and conflict-checking are scheduled for
          the next backend stage.
        </p>

        {submitted && (
          <div className="week4-booking-summary" role="status">
            <h3>Request details validated</h3>
            <p><strong>Space:</strong> {selectedSpace?.label}</p>
            <p><strong>Date:</strong> {form.date}</p>
            <p><strong>Time:</strong> {form.startTime}–{form.endTime}</p>
            <p className="week4-notice">Ready to connect to the booking API.</p>
          </div>
        )}
      </aside>
    </section>
  );
}
