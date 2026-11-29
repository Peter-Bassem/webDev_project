/* =========================================================
   my-bookings.js  -  Member D's My Bookings page (my-bookings.html)
   ---------------------------------------------------------
   Handles:
   1. Listing all bookings of the current attendee
      (event title, date, venue, ticket type, quantity, status, ticket code)
   2. Cancelling a confirmed booking and returning tickets to availability
   ========================================================= */

const listContainer = document.getElementById('bookings-list');

function renderMyBookings() {
  const bookings = getMyBookings();
  listContainer.innerHTML = '';

  if (bookings.length === 0) {
    listContainer.innerHTML =
      '<div class="box">' +
        '<p class="muted">You do not have any bookings yet.</p>' +
        '<a href="index.html" class="btn">Browse Events</a>' +
      '</div>';
    return;
  }

  bookings.forEach(function (booking) {
    const event = getEventById(booking.eventId);
    let ticketName = 'Ticket';

    if (event) {
      const ticketType = event.ticketTypes.find(function (t) {
        return t.id === booking.ticketTypeId;
      });
      if (ticketType) ticketName = ticketType.name;
    }

    const card = document.createElement('div');
    card.className = 'box booking-card ' + booking.status;

    const eventTitle = event ? event.title : 'Unknown Event';
    const eventSub = event ? formatDate(event.date) + ' &bull; ' + event.venue : '';

    let cancelButtonHtml = '';
    if (booking.status === 'confirmed') {
      cancelButtonHtml =
        '<button class="btn btn-danger cancel-btn" data-id="' + booking.id + '">' +
          'Cancel Booking' +
        '</button>';
    }

    card.innerHTML =
      '<div>' +
        '<h3><a href="event.html?id=' + booking.eventId + '">' + eventTitle + '</a></h3>' +
        '<p class="muted">' + eventSub + '</p>' +
        '<p><strong>' + booking.quantity + ' x ' + ticketName + '</strong> &mdash; ' + formatPrice(booking.totalPrice) + '</p>' +
        '<p>Ticket Code: <span class="ticket-code small">' + booking.ticketCode + '</span></p>' +
        '<p>' +
          '<span class="badge badge-' + booking.status + '">' + booking.status.toUpperCase() + '</span>' +
          (event && event.status === 'cancelled'
            ? '<span class="badge badge-cancelled">EVENT CANCELLED</span>'
            : '') +
        '</p>' +
      '</div>' +
      '<div>' + cancelButtonHtml + '</div>';

    listContainer.appendChild(card);
  });

  // Attach click handlers to all Cancel buttons
  const cancelButtons = listContainer.querySelectorAll('.cancel-btn');
  cancelButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      const bookingId = button.getAttribute('data-id');
      const confirmed = window.confirm(
        'Cancel this booking? Your tickets will be returned to availability.'
      );
      if (!confirmed) return;

      const result = cancelBooking(bookingId);
      if (!result.ok) {
        alert(result.message);
        return;
      }
      renderMyBookings();
    });
  });
}

renderMyBookings();
