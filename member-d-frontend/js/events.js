/* =========================================================
   events.js  -  Temporary Events list page (index.html)
   ---------------------------------------------------------
   Displays sample events so you can click one and test
   Member D's booking panel on event.html.
   ========================================================= */

function renderEvents() {
  const grid = document.getElementById('events-grid');
  const events = getEvents();
  grid.innerHTML = '';

  events.forEach(function (event) {
    // Find lowest price among ticket types
    let minPrice = event.ticketTypes[0].price;
    let totalRemaining = 0;

    event.ticketTypes.forEach(function (t) {
      if (t.price < minPrice) minPrice = t.price;
      totalRemaining += t.remaining;
    });

    let statusBadge = '';
    if (event.status === 'cancelled') {
      statusBadge = '<span class="badge badge-cancelled">Cancelled</span>';
    } else if (new Date(event.date) < new Date()) {
      statusBadge = '<span class="badge badge-used">Past Event</span>';
    } else if (totalRemaining === 0) {
      statusBadge = '<span class="badge badge-cancelled">Sold Out</span>';
    } else {
      statusBadge = '<span class="badge badge-confirmed">' + totalRemaining + ' tickets left</span>';
    }

    const card = document.createElement('a');
    card.className = 'event-card';
    card.href = 'event.html?id=' + event.id;
    card.innerHTML =
      '<img src="' + event.image + '" alt="' + event.title + '" />' +
      '<div class="content">' +
        '<h3>' + event.title + '</h3>' +
        '<p class="muted">' + formatDate(event.date) + ' &bull; ' + event.venue + '</p>' +
        '<p>From <strong>' + formatPrice(minPrice) + '</strong></p>' +
        statusBadge +
      '</div>';

    grid.appendChild(card);
  });
}

document.getElementById('reset-btn').addEventListener('click', function () {
  resetData();
  renderEvents();
});

renderEvents();
