
import { Ticket, CalendarDays, MapPin, Store } from "lucide-react";

export default function MyBookings() {
  return (
    <div className="exhibitor-bookings">
      <div className="exhibitor-page-heading">
        <span className="exhibitor-eyebrow">YOUR RESERVATIONS</span>
        <h2>My Bookings</h2>
        <p>Keep track of your exhibition booth reservations.</p>
      </div>

      <div className="exhibitor-empty-state">
        <div className="exhibitor-empty-icon">
          <Ticket size={38} />
        </div>

        <h4>No bookings yet</h4>
        <p>
          You haven't booked a booth yet. Explore available exhibition spaces
          and find the perfect spot for your company.
        </p>

        <a href="/exhibitor/book-booths" className="exhibitor-primary-btn">
          <Store size={17} />
          Explore Booths
        </a>
      </div>
    </div>
  );
}
