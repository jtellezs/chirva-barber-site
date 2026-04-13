const services = [
  { id: "corte-clasico", name: "Corte clasico", duration: 45, price: 22000 },
  { id: "corte-barba", name: "Corte + barba", duration: 60, price: 32000 },
  { id: "corte-cejas", name: "Corte + cejas", duration: 50, price: 25000 },
  { id: "barba-express", name: "Barba express", duration: 25, price: 15000 },
  { id: "diseno-freestyle", name: "Diseno freestyle", duration: 20, price: 8000 },
  { id: "combo-vip", name: "Combo VIP", duration: 75, price: 45000 }
];

const barbers = [
  { id: "jhon-r", name: "Jhon R.", role: "Fade / precision", bio: "Especialista en cortes urbanos, degradados limpios y perfilado exacto de barba.", schedule: { start: "09:00", end: "19:00" }, days: [1, 2, 3, 4, 5, 6], tone: "one" },
  { id: "mateo-c", name: "Mateo C.", role: "Executive style", bio: "Orientado a imagen ejecutiva, barba estructurada y acabados sobrios de alto nivel.", schedule: { start: "10:00", end: "20:00" }, days: [2, 3, 4, 5, 6, 0], tone: "two" },
  { id: "david-v", name: "David V.", role: "Freestyle / textura", bio: "Enfoque en looks contemporaneos, textura, disenos creativos y detalles personalizados.", schedule: { start: "11:00", end: "20:00" }, days: [1, 2, 3, 4, 5], tone: "three" },
  { id: "santiago-l", name: "Santiago L.", role: "Barba / detalle", bio: "Fuerte en barba, ritual con toalla caliente y trabajo fino de contornos.", schedule: { start: "09:30", end: "18:30" }, days: [1, 2, 3, 4, 5, 6], tone: "four" },
  { id: "andres-p", name: "Andres P.", role: "Premium grooming", bio: "Cortes premium, asesoria de imagen y experiencia completa para clientes frecuentes.", schedule: { start: "12:00", end: "21:00" }, days: [1, 2, 3, 4, 5, 6], tone: "five" }
];

const storageKey = "chirva-bookings-v2";
let bookings = loadBookings();
let editingBookingId = null;

const form = document.getElementById("booking-form");
const serviceSelect = document.getElementById("service-select");
const barberSelect = document.getElementById("barber-select");
const bookingDateInput = document.getElementById("booking-date");
const timeSelect = document.getElementById("time-select");
const calendarDateInput = document.getElementById("calendar-date");
const summaryService = document.getElementById("summary-service");
const summaryDuration = document.getElementById("summary-duration");
const summaryPrice = document.getElementById("summary-price");
const summaryBarber = document.getElementById("summary-barber");
const confirmationPanel = document.getElementById("confirmation-panel");
const slotPreview = document.getElementById("slot-preview");
const barberCards = document.getElementById("barber-cards");
const calendarGrid = document.getElementById("calendar-grid");
const reservationList = document.getElementById("reservation-list");

document.getElementById("seed-demo-bookings").addEventListener("click", seedDemoBookings);
document.getElementById("clear-bookings").addEventListener("click", clearBookings);
form.addEventListener("submit", handleSubmit);
serviceSelect.addEventListener("change", syncBookingUi);
barberSelect.addEventListener("change", syncBookingUi);
bookingDateInput.addEventListener("change", syncBookingUi);
timeSelect.addEventListener("change", updateSummary);
calendarDateInput.addEventListener("change", renderCalendar);

initialize();

function initialize() {
  const today = getTodayIso();
  bookingDateInput.min = today;
  bookingDateInput.value = today;
  calendarDateInput.min = today;
  calendarDateInput.value = today;
  populateServices();
  populateBarbers();
  renderBarberCards();
  syncBookingUi();
  renderCalendar();
  renderReservations();
}

function populateServices() {
  serviceSelect.innerHTML = '<option value="">Selecciona un servicio</option>';
  services.forEach((service) => {
    const option = document.createElement("option");
    option.value = service.id;
    option.textContent = `${service.name} - ${formatPrice(service.price)} - ${service.duration} min`;
    serviceSelect.appendChild(option);
  });
}

function populateBarbers() {
  barberSelect.innerHTML = '<option value="">Selecciona un barbero</option>';
  barbers.forEach((barber) => {
    const option = document.createElement("option");
    option.value = barber.id;
    option.textContent = `${barber.name} - ${barber.role}`;
    barberSelect.appendChild(option);
  });
}

function renderBarberCards() {
  barberCards.innerHTML = "";
  barbers.forEach((barber) => {
    const card = document.createElement("article");
    card.className = "team-card";
    card.innerHTML = `
      <div class="team-photo" data-tone="${barber.tone}" role="img" aria-label="Retrato del barbero ${barber.name}"></div>
      <div class="team-head">
        <h3>${barber.name}</h3>
        <span>${barber.role}</span>
      </div>
      <p>${barber.bio}</p>
      <ul class="team-list">
        <li>${formatWorkingDays(barber.days)}</li>
        <li>${barber.schedule.start} - ${barber.schedule.end}</li>
        <li>Agenda individual disponible</li>
      </ul>
    `;
    barberCards.appendChild(card);
  });
}

function syncBookingUi() {
  updateSummary();
  updateTimeOptions();
  updateSlotPreview();
  renderCalendar();
}

function updateSummary() {
  const service = getSelectedService();
  const barber = getSelectedBarber();
  summaryService.textContent = service ? service.name : "-";
  summaryDuration.textContent = service ? `${service.duration} min` : "-";
  summaryPrice.textContent = service ? formatPrice(service.price) : "-";
  summaryBarber.textContent = barber ? barber.name : "-";
}

function updateTimeOptions() {
  const service = getSelectedService();
  const barber = getSelectedBarber();
  const date = bookingDateInput.value;
  const currentValue = timeSelect.value;

  if (!service || !barber || !date) {
    timeSelect.innerHTML = '<option value="">Selecciona primero servicio, barbero y fecha</option>';
    return;
  }

  const slots = getAvailableSlots(barber.id, date, service.duration, editingBookingId);
  timeSelect.innerHTML = "";

  if (!slots.length) {
    timeSelect.innerHTML = '<option value="">No hay horarios disponibles</option>';
    return;
  }

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Selecciona una hora";
  timeSelect.appendChild(placeholder);

  slots.forEach((time) => {
    const option = document.createElement("option");
    option.value = time;
    option.textContent = time;
    if (time === currentValue) {
      option.selected = true;
    }
    timeSelect.appendChild(option);
  });
}

function updateSlotPreview() {
  const service = getSelectedService();
  const barber = getSelectedBarber();
  const date = bookingDateInput.value;

  if (!service || !barber || !date) {
    slotPreview.innerHTML = "<p>Selecciona servicio, barbero y fecha para ver horarios libres.</p>";
    return;
  }

  const slots = getAvailableSlots(barber.id, date, service.duration, editingBookingId);
  if (!slots.length) {
    slotPreview.innerHTML = "<p>No hay espacios disponibles para esa combinacion.</p>";
    return;
  }

  slotPreview.innerHTML = `
    <p><strong>${barber.name}</strong> tiene ${slots.length} horarios libres para ${service.name}.</p>
    <div class="slot-grid">
      ${slots.map((time) => `<div class="slot-chip">${time}</div>`).join("")}
    </div>
  `;
}

function handleSubmit(event) {
  event.preventDefault();
  const formData = new FormData(form);
  const service = services.find((item) => item.id === formData.get("serviceId"));
  const barber = barbers.find((item) => item.id === formData.get("barberId"));
  const booking = {
    id: editingBookingId || `bk-${Date.now()}`,
    clientName: String(formData.get("clientName") || "").trim(),
    clientContact: String(formData.get("clientContact") || "").trim(),
    serviceId: service?.id,
    barberId: barber?.id,
    date: String(formData.get("date") || ""),
    time: String(formData.get("time") || ""),
    duration: service?.duration,
    price: service?.price,
    status: "confirmada",
    createdAt: new Date().toISOString()
  };

  if (!booking.clientName || !booking.clientContact || !service || !barber || !booking.date || !booking.time) {
    return;
  }

  const slots = getAvailableSlots(barber.id, booking.date, service.duration, editingBookingId);
  if (!slots.includes(booking.time)) {
    updateConfirmation({
      title: "Horario ya no disponible",
      message: "Ese espacio acaba de quedar ocupado. Selecciona otro horario para continuar.",
      badges: [{ text: "Horario bloqueado", type: "warning" }]
    });
    updateTimeOptions();
    updateSlotPreview();
    return;
  }

  if (editingBookingId) {
    bookings = bookings.map((item) => item.id === editingBookingId ? booking : item);
  } else {
    bookings.push(booking);
  }

  editingBookingId = null;
  saveBookings();
  form.reset();
  bookingDateInput.value = getTodayIso();
  updateConfirmation(buildConfirmationView(booking, barber, service));
  syncBookingUi();
  renderReservations();
}

function buildConfirmationView(booking, barber, service) {
  const contactType = booking.clientContact.includes("@") ? "correo" : "WhatsApp";
  return {
    title: "Reserva confirmada",
    message: `${booking.clientName} quedo agendado con ${barber.name} para ${service.name} el ${booking.date} a las ${booking.time}.`,
    badges: [
      { text: `Confirmacion por ${contactType}`, type: "success" },
      { text: "Recordatorio pendiente", type: "warning" }
    ],
    extra: `
      <div class="summary-grid">
        <span>Servicio</span>
        <strong>${service.name}</strong>
        <span>Duracion</span>
        <strong>${service.duration} min</strong>
        <span>Precio</span>
        <strong>${formatPrice(service.price)}</strong>
        <span>Estado</span>
        <strong>Confirmada</strong>
      </div>
    `
  };
}

function updateConfirmation(view) {
  confirmationPanel.innerHTML = `
    <h3>${view.title}</h3>
    <p>${view.message}</p>
    <div class="confirmation-badges">
      ${(view.badges || []).map((badge) => `<span class="badge badge-${badge.type}">${badge.text}</span>`).join("")}
    </div>
    ${view.extra || ""}
  `;
}

function renderCalendar() {
  const date = calendarDateInput.value || getTodayIso();
  calendarGrid.innerHTML = "";
  const previewDuration = getSelectedService()?.duration || 30;

  barbers.forEach((barber) => {
    const isWorkingDay = barber.days.includes(new Date(`${date}T00:00:00`).getDay());
    const slots = buildTimeSlots(barber.schedule.start, barber.schedule.end, 30);
    const column = document.createElement("article");
    column.className = "calendar-column";
    column.innerHTML = `
      <div class="calendar-header">
        <h3>${barber.name}</h3>
        <p>${isWorkingDay ? "Turno activo" : "No atiende este dia"}</p>
      </div>
      <div class="calendar-slots">
        ${slots.map((time) => renderCalendarSlot(barber, date, time, previewDuration, isWorkingDay)).join("")}
      </div>
    `;
    calendarGrid.appendChild(column);
  });
}

function renderCalendarSlot(barber, date, time, duration, isWorkingDay) {
  if (!isWorkingDay) {
    return `<div class="calendar-slot"><strong>${time}</strong><span>No disponible</span></div>`;
  }

  const booking = bookings.find((item) =>
    item.barberId === barber.id &&
    item.date === date &&
    item.status !== "cancelada" &&
    overlaps(time, duration, item.time, item.duration)
  );

  if (booking) {
    return `<div class="calendar-slot busy"><strong>${time}</strong><span>${booking.clientName}</span></div>`;
  }

  return `<div class="calendar-slot free"><strong>${time}</strong><span>Libre</span></div>`;
}

function renderReservations() {
  const ordered = [...bookings].sort(compareBookings);
  reservationList.innerHTML = "";

  if (!ordered.length) {
    reservationList.innerHTML = '<p class="empty-state">Todavia no hay reservas creadas.</p>';
    return;
  }

  ordered.forEach((booking) => {
    const service = services.find((item) => item.id === booking.serviceId);
    const barber = barbers.find((item) => item.id === booking.barberId);
    const card = document.createElement("article");
    card.className = "reservation-card";
    card.innerHTML = `
      <div class="reservation-meta">
        <h3>${booking.clientName}</h3>
        <span class="badge ${booking.status === "cancelada" ? "badge-warning" : "badge-success"}">${booking.status}</span>
      </div>
      <div class="reservation-grid">
        <div><span>Servicio</span><strong>${service.name}</strong></div>
        <div><span>Barbero</span><strong>${barber.name}</strong></div>
        <div><span>Fecha y hora</span><strong>${booking.date} - ${booking.time}</strong></div>
        <div><span>Contacto</span><strong>${booking.clientContact}</strong></div>
      </div>
      <p>Duracion estimada: ${booking.duration} min. Precio: ${formatPrice(booking.price)}.</p>
      <div class="reservation-actions">
        <button class="button button-ghost" type="button" data-action="reschedule" data-id="${booking.id}" ${booking.status === "cancelada" ? "disabled" : ""}>Reprogramar</button>
        <button class="button button-danger" type="button" data-action="cancel" data-id="${booking.id}" ${booking.status === "cancelada" ? "disabled" : ""}>Cancelar</button>
      </div>
    `;
    reservationList.appendChild(card);
  });

  reservationList.querySelectorAll("button[data-action]").forEach((button) => {
    button.addEventListener("click", handleReservationAction);
  });
}

function handleReservationAction(event) {
  const { action, id } = event.currentTarget.dataset;
  const booking = bookings.find((item) => item.id === id);
  if (!booking) return;

  if (action === "cancel") {
    bookings = bookings.map((item) => item.id === id ? { ...item, status: "cancelada" } : item);
    saveBookings();
    renderReservations();
    renderCalendar();
    updateTimeOptions();
    updateSlotPreview();
    updateConfirmation({
      title: "Reserva cancelada",
      message: `${booking.clientName} ya no tiene cita activa en ese horario.`,
      badges: [{ text: "Cancelacion registrada", type: "warning" }]
    });
    return;
  }

  editingBookingId = booking.id;
  form.clientName.value = booking.clientName;
  form.clientContact.value = booking.clientContact;
  serviceSelect.value = booking.serviceId;
  barberSelect.value = booking.barberId;
  bookingDateInput.value = booking.date;
  syncBookingUi();
  timeSelect.value = booking.time;
  updateConfirmation({
    title: "Modo reprogramacion",
    message: `Estas editando la reserva de ${booking.clientName}. Cambia fecha u hora y confirma otra vez.`,
    badges: [{ text: "Reserva en edicion", type: "warning" }]
  });
  document.getElementById("agenda").scrollIntoView({ behavior: "smooth", block: "start" });
}

function getAvailableSlots(barberId, date, duration, ignoreBookingId = null) {
  const barber = barbers.find((item) => item.id === barberId);
  if (!barber) return [];
  if (!barber.days.includes(new Date(`${date}T00:00:00`).getDay())) return [];

  return buildTimeSlots(barber.schedule.start, barber.schedule.end, 15).filter((time) => {
    if (addMinutes(time, duration) > barber.schedule.end) return false;
    return !bookings.some((booking) => {
      if (booking.id === ignoreBookingId || booking.status === "cancelada") return false;
      return booking.barberId === barberId && booking.date === date && overlaps(time, duration, booking.time, booking.duration);
    });
  });
}

function buildTimeSlots(start, end, interval) {
  const slots = [];
  let current = start;
  while (current < end) {
    slots.push(current);
    current = addMinutes(current, interval);
  }
  return slots;
}

function overlaps(startA, durationA, startB, durationB) {
  const aStart = toMinutes(startA);
  const aEnd = aStart + durationA;
  const bStart = toMinutes(startB);
  const bEnd = bStart + durationB;
  return aStart < bEnd && bStart < aEnd;
}

function toMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function addMinutes(time, amount) {
  const total = toMinutes(time) + amount;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function getSelectedService() {
  return services.find((item) => item.id === serviceSelect.value) || null;
}

function getSelectedBarber() {
  return barbers.find((item) => item.id === barberSelect.value) || null;
}

function formatPrice(value) {
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(value);
}

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function formatWorkingDays(days) {
  const labels = ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"];
  return `Atiende: ${days.map((day) => labels[day]).join(", ")}`;
}

function compareBookings(a, b) {
  return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
}

function loadBookings() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch (error) {
    return [];
  }
}

function saveBookings() {
  localStorage.setItem(storageKey, JSON.stringify(bookings));
}

function clearBookings() {
  bookings = [];
  editingBookingId = null;
  saveBookings();
  renderReservations();
  renderCalendar();
  updateTimeOptions();
  updateSlotPreview();
  updateConfirmation({
    title: "Reservas limpiadas",
    message: "Se borraron todas las citas de prueba guardadas en este navegador.",
    badges: [{ text: "Agenda reiniciada", type: "warning" }]
  });
}

function seedDemoBookings() {
  const today = getTodayIso();
  bookings = [
    { id: "demo-1", clientName: "Carlos M.", clientContact: "3001112233", serviceId: "corte-clasico", barberId: "jhon-r", date: today, time: "10:00", duration: 45, price: 22000, status: "confirmada", createdAt: new Date().toISOString() },
    { id: "demo-2", clientName: "Andres F.", clientContact: "andres@correo.com", serviceId: "combo-vip", barberId: "mateo-c", date: today, time: "13:00", duration: 75, price: 45000, status: "confirmada", createdAt: new Date().toISOString() },
    { id: "demo-3", clientName: "Luis P.", clientContact: "3019998899", serviceId: "barba-express", barberId: "santiago-l", date: today, time: "15:30", duration: 25, price: 15000, status: "confirmada", createdAt: new Date().toISOString() }
  ];
  saveBookings();
  syncBookingUi();
  renderReservations();
  updateConfirmation({
    title: "Agenda demo cargada",
    message: "Ya tienes citas de ejemplo para probar bloqueos, reprogramaciones y cancelaciones.",
    badges: [{ text: "Demo activa", type: "success" }]
  });
}
