/* =========================================================
   booking.js  -  Member D's Booking Panel (event.html)
   ---------------------------------------------------------
   Handles:
   1. Showing ticket types with remaining availability
   2. Picking ticket type + quantity and calculating total price
   3. Capacity rule check (rejects if quantity > remaining or sold out)
   4. Simulated checkout form & creating a unique ticket code
   ========================================================= */

const eventId = getUrlParam('id') || 'e1';
let selectedTicketTypeId = null;

// Elements on the page
const eventInfoBox = document.getElementById('event-info');
const closedMsg = document.getElementById('booking-closed-msg');
const stepChoose = document.getElementById('step-choose');
const stepCheckout = document.getElementById('step-checkout');
const stepDone = document.getElementById('step-done');

const ticketRows = document.getElementById('ticket-rows');
const quantityInput = document.getElementById('quantity-input');
const totalPriceSpan = document.getElementById('total-price');
const chooseError = document.getElementById('choose-error');

const summaryItem = document.getElementById('summary-item');
const summaryTotal = document.getElementById('summary-total');
const cardNameInput = document.getElementById('card-name');
const cardNumberInput = document.getElementById('card-number');
const cardExpiryInput = document.getElementById('card-expiry');
const cardCvvInput = document.getElementById('card-cvv');
const checkoutError = document.getElementById('checkout-error');
const confirmedCode = document.getElementById('confirmed-code');

// 1. Load event details and render the ticket table
function loadEventPage() {
  const event = getEventById(eventId);

  if (!event) {
    eventInfoBox.innerHTML = '<p class="error">Event not found.</p>';
    stepChoose.classList.add('hidden');
    return;
  }

  // Render basic event info at the top
  eventInfoBox.innerHTML =
    '<img class="banner" src="' + event.image + '" alt="' + event.title + '" />' +
    '<h1>' + event.title + '</h1>' +
    '<p class="muted">' + formatDate(event.date) + ' &bull; ' + event.venue + ' &bull; ' + event.category + '</p>' +
    '<p>' + event.description + '</p>';

  // Check if event is cancelled or already in the past
  if (event.status === 'cancelled') {
    closedMsg.textContent = 'This event has been cancelled by the organizer and cannot be booked.';
    closedMsg.classList.remove('hidden');
    stepChoose.classList.add('hidden');
    return;
  }

  if (new Date(event.date) < new Date()) {
    closedMsg.textContent = 'This event has already happened. Booking is closed.';
    closedMsg.classList.remove('hidden');
    stepChoose.classList.add('hidden');
    return;
  }

  renderTicketTable(event);
  updateTotal();
}

// 2. Render each ticket type row in the table
function renderTicketTable(event) {
  ticketRows.innerHTML = '';

  event.ticketTypes.forEach(function (ticket) {
    const isSoldOut = ticket.remaining === 0;

    // Auto-select the first available ticket type if nothing is selected yet
    if (!selectedTicketTypeId && !isSoldOut) {
      selectedTicketTypeId = ticket.id;
    }

    const tr = document.createElement('tr');
    if (isSoldOut) tr.className = 'sold-out';

    tr.innerHTML =
      '<td>' +
        '<input type="radio" name="ticketType" value="' + ticket.id + '" ' +
        (ticket.id === selectedTicketTypeId ? 'checked ' : '') +
        (isSoldOut ? 'disabled' : '') + ' />' +
      '</td>' +
      '<td>' + ticket.name + '</td>' +
      '<td>' + formatPrice(ticket.price) + '</td>' +
      '<td>' + (isSoldOut ? '<span class="error">Sold out</span>' : ticket.remaining + ' left') + '</td>';

    ticketRows.appendChild(tr);
  });

  // Listen for radio button change
  const radios = ticketRows.querySelectorAll('input[name="ticketType"]');
  radios.forEach(function (radio) {
    radio.addEventListener('change', function () {
      selectedTicketTypeId = radio.value;
      chooseError.classList.add('hidden');
      updateTotal();
    });
  });
}

// 3. Recalculate the total price when ticket type or quantity changes
function updateTotal() {
  const event = getEventById(eventId);
  if (!event) return;

  const ticket = event.ticketTypes.find(function (t) {
    return t.id === selectedTicketTypeId;
  });

  const quantity = Number(quantityInput.value) || 0;
  if (!ticket || quantity < 1) {
    totalPriceSpan.textContent = formatPrice(0);
    return;
  }

  totalPriceSpan.textContent = formatPrice(ticket.price * quantity);
}

quantityInput.addEventListener('input', function () {
  chooseError.classList.add('hidden');
  updateTotal();
});

// 4. Step 1 -> Step 2 (Proceed to Checkout)
document.getElementById('to-checkout-btn').addEventListener('click', function () {
  chooseError.classList.add('hidden');
  const event = getEventById(eventId);
  const ticket = event.ticketTypes.find(function (t) {
    return t.id === selectedTicketTypeId;
  });
  const quantity = Number(quantityInput.value);

  if (!ticket) {
    showError(chooseError, 'Please select an available ticket type.');
    return;
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    showError(chooseError, 'Quantity must be a whole number of at least 1.');
    return;
  }
  if (quantity > ticket.remaining) {
    showError(
      chooseError,
      ticket.remaining === 0
        ? 'Sold out!'
        : 'Sold out: only ' + ticket.remaining + ' ticket(s) remaining for ' + ticket.name + '.'
    );
    return;
  }

  // Fill checkout summary and switch to Step 2
  summaryItem.textContent = quantity + ' x ' + ticket.name + ' (' + event.title + ')';
  summaryTotal.textContent = formatPrice(ticket.price * quantity);

  stepChoose.classList.add('hidden');
  stepCheckout.classList.remove('hidden');
});

// Back button from Checkout -> Choose
document.getElementById('back-to-choose-btn').addEventListener('click', function () {
  checkoutError.classList.add('hidden');
  stepCheckout.classList.add('hidden');
  stepChoose.classList.remove('hidden');
});

// 5. Step 2 -> Step 3 (Confirm & Pay - Simulated Checkout)
document.getElementById('confirm-pay-btn').addEventListener('click', function () {
  checkoutError.classList.add('hidden');

  const name = cardNameInput.value.trim();
  const digitsOnly = cardNumberInput.value.replace(/\s+/g, '');

  if (!name) {
    showError(checkoutError, 'Please enter the name on the card.');
    return;
  }
  if (!/^\d{16}$/.test(digitsOnly)) {
    showError(checkoutError, 'Please enter a 16-digit card number (any 16 digits work).');
    return;
  }

  const quantity = Number(quantityInput.value);
  const result = createBooking(eventId, selectedTicketTypeId, quantity);

  if (!result.ok) {
    // Capacity rule rejected the booking -> show error and go back to Step 1
    showError(chooseError, result.message);
    stepCheckout.classList.add('hidden');
    stepChoose.classList.remove('hidden');
    loadEventPage();
    return;
  }

  // Success! Show ticket code
  confirmedCode.textContent = result.booking.ticketCode;
  stepCheckout.classList.add('hidden');
  stepDone.classList.remove('hidden');
});

// Book more button on Step 3
document.getElementById('book-another-btn').addEventListener('click', function () {
  selectedTicketTypeId = null;
  quantityInput.value = 1;
  cardNameInput.value = '';
  cardNumberInput.value = '';
  cardExpiryInput.value = '';
  cardCvvInput.value = '';

  stepDone.classList.add('hidden');
  stepChoose.classList.remove('hidden');
  loadEventPage();
});

function showError(element, message) {
  element.textContent = message;
  element.classList.remove('hidden');
}

loadEventPage();
