/* ==========================================================================
   OCB Transport – Online Bus Ticket Booking
   Pure Vanilla JavaScript Application (No Frameworks)
   Note: All bus schedules, seat availability, and payments are frontend
   demonstration data persisted locally in browser localStorage.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'ocb_transport_demo_bookings_v1';
  const LEGACY_STORAGE_KEYS = ['ocp_bus_demo_bookings_v1', 'gobus_demo_bookings_v1'];

  /* ------------------------------------------------------------------------
     1. Sample Demo Data
     ------------------------------------------------------------------------ */
  const CITIES = [
    { name: 'Bengaluru', code: 'BLR' },
    { name: 'Hyderabad', code: 'HYD' },
    { name: 'Mumbai', code: 'BOM' },
    { name: 'Pune', code: 'PNQ' },
    { name: 'Delhi', code: 'DEL' },
    { name: 'Jaipur', code: 'JAI' },
    { name: 'Chennai', code: 'MAA' },
    { name: 'Coimbatore', code: 'CJB' },
    { name: 'Vijayawada', code: 'VGA' },
  ];

  const POPULAR_ROUTES = [
    { from: 'Bengaluru', to: 'Hyderabad', duration: '8h 30m', minFare: 799, busesCount: 4 },
    { from: 'Mumbai', to: 'Pune', duration: '3h 45m', minFare: 450, busesCount: 4 },
    { from: 'Delhi', to: 'Jaipur', duration: '5h 20m', minFare: 550, busesCount: 3 },
    { from: 'Chennai', to: 'Coimbatore', duration: '8h 00m', minFare: 680, busesCount: 3 },
    { from: 'Bengaluru', to: 'Chennai', duration: '6h 15m', minFare: 590, busesCount: 3 },
    { from: 'Hyderabad', to: 'Vijayawada', duration: '5h 10m', minFare: 520, busesCount: 3 },
  ];

  const PROMO_OFFERS = [
    {
      code: 'OCB15',
      title: 'Flat 15% Off Express Coaches',
      meta: 'Demo Promo · Up to ₹250 off',
      description: 'Valid on AC Seater, Volvo Multi-Axle, and Sleeper coaches across all sample routes.',
      type: 'percent',
      value: 15,
      maxDiscount: 250,
    },
    {
      code: 'SLEEPER200',
      title: 'Save ₹200 on Sleeper Berths',
      meta: 'Overnight Coaches · Sleeper buses only',
      description: 'Applies ₹200 flat savings when booking any AC or Non-AC Sleeper coach.',
      type: 'flat_sleeper',
      value: 200,
      maxDiscount: 200,
    },
    {
      code: 'WEEKEND10',
      title: '10% Off Group & Weekend Trips',
      meta: 'Minimum 2 seats · All routes',
      description: 'Book two or more seats together in one demo reservation to unlock 10% instant off.',
      type: 'percent_multi',
      value: 10,
      maxDiscount: 300,
    },
  ];

  // Realistic sample bus templates (explicitly labeled as demo data)
  const DEMO_BUS_TEMPLATES = [
    {
      id: 'GB-101',
      from: 'Bengaluru',
      to: 'Hyderabad',
      operator: 'OCB Transport Royale Volvo 9600',
      busType: 'AC Sleeper (2+1)',
      isAC: true,
      layoutKind: 'sleeper',
      departure: '21:30',
      arrival: '06:00',
      durationMins: 510,
      durationLabel: '8h 30m',
      price: 1199,
      rating: 4.7,
      reviews: 418,
      amenities: ['Wi-Fi', 'Charging Point', 'Blanket', 'Reading Light'],
      boardingPoints: ['Madiwala Checkpost', 'Silk Board Hub', 'Hebbal Flyover'],
      droppingPoints: ['Gachibowli Circle', 'Ameerpet Metro', 'MGBS Terminal'],
      bookedSeats: ['L2', 'L5', 'L8', 'L11', 'U1', 'U4', 'U9', 'U14'],
    },
    {
      id: 'GB-102',
      from: 'Bengaluru',
      to: 'Hyderabad',
      operator: 'Deccan Express Travels',
      busType: 'AC Semi-Sleeper / Seater (2+2)',
      isAC: true,
      layoutKind: 'seater',
      departure: '22:45',
      arrival: '07:15',
      durationMins: 510,
      durationLabel: '8h 30m',
      price: 899,
      rating: 4.4,
      reviews: 274,
      amenities: ['Water Bottle', 'Charging Point', 'Live GPS Demo'],
      boardingPoints: ['Majestic Bus Stand', 'Electronic City', 'Yelahanka'],
      droppingPoints: ['Shamshabad', 'Koti Bus Stand', 'LB Nagar'],
      bookedSeats: ['S1', 'S2', 'S6', 'S9', 'S14', 'S18', 'S22'],
    },
    {
      id: 'GB-103',
      from: 'Bengaluru',
      to: 'Hyderabad',
      operator: 'Nizam Heritage Lines',
      busType: 'Non-AC Sleeper (2+1)',
      isAC: false,
      layoutKind: 'sleeper',
      departure: '19:45',
      arrival: '05:00',
      durationMins: 555,
      durationLabel: '9h 15m',
      price: 799,
      rating: 4.1,
      reviews: 165,
      amenities: ['Reading Light', 'Luggage Bay'],
      boardingPoints: ['Kalasipalyam', 'Silk Board Hub', 'KR Puram'],
      droppingPoints: ['Paradise Circle', 'MGBS Terminal'],
      bookedSeats: ['L1', 'L4', 'L9', 'U3', 'U7', 'U12'],
    },
    {
      id: 'GB-104',
      from: 'Bengaluru',
      to: 'Hyderabad',
      operator: 'Skyline Intercity Multi-Axle',
      busType: 'AC Seater (2+2)',
      isAC: true,
      layoutKind: 'seater',
      departure: '07:15',
      arrival: '15:30',
      durationMins: 495,
      durationLabel: '8h 15m',
      price: 849,
      rating: 4.5,
      reviews: 312,
      amenities: ['Wi-Fi', 'Charging Point', 'Refreshment Stop'],
      boardingPoints: ['Hebbal Flyover', 'Majestic Bus Stand'],
      droppingPoints: ['Gachibowli Circle', 'MGBS Terminal'],
      bookedSeats: ['S3', 'S4', 'S7', 'S12', 'S19'],
    },
    {
      id: 'GB-201',
      from: 'Mumbai',
      to: 'Pune',
      operator: 'Sahyadri Express Shuttle',
      busType: 'AC Seater (2+2)',
      isAC: true,
      layoutKind: 'seater',
      departure: '07:00',
      arrival: '10:45',
      durationMins: 225,
      durationLabel: '3h 45m',
      price: 520,
      rating: 4.6,
      reviews: 520,
      amenities: ['Wi-Fi', 'Charging Point', 'Expressway Route'],
      boardingPoints: ['Dadar East', 'Sion Circle', 'Vashi Plaza'],
      droppingPoints: ['Wakad Bridge', 'Shivaji Nagar', 'Swargate'],
      bookedSeats: ['S1', 'S2', 'S8', 'S10', 'S15', 'S21'],
    },
    {
      id: 'GB-202',
      from: 'Mumbai',
      to: 'Pune',
      operator: 'Western Ghats Volvo',
      busType: 'AC Sleeper (2+1)',
      isAC: true,
      layoutKind: 'sleeper',
      departure: '16:30',
      arrival: '20:30',
      durationMins: 240,
      durationLabel: '4h 00m',
      price: 740,
      rating: 4.8,
      reviews: 389,
      amenities: ['Wi-Fi', 'Blanket', 'Charging Point'],
      boardingPoints: ['Borivali National Park', 'Bandra Kurla', 'Vashi Plaza'],
      droppingPoints: ['Hinjewadi Phase 1', 'Pune Station'],
      bookedSeats: ['L3', 'L6', 'U2', 'U5', 'U8'],
    },
    {
      id: 'GB-203',
      from: 'Mumbai',
      to: 'Pune',
      operator: 'Konkan Metro Coach',
      busType: 'Non-AC Seater (2+2)',
      isAC: false,
      layoutKind: 'seater',
      departure: '11:15',
      arrival: '15:15',
      durationMins: 240,
      durationLabel: '4h 00m',
      price: 450,
      rating: 3.9,
      reviews: 142,
      amenities: ['Luggage Bay', 'Pushback Seats'],
      boardingPoints: ['Thane Teen Hath Naka', 'Panvel'],
      droppingPoints: ['Wakad Bridge', 'Swargate'],
      bookedSeats: ['S5', 'S6', 'S11', 'S16'],
    },
    {
      id: 'GB-301',
      from: 'Delhi',
      to: 'Jaipur',
      operator: 'Rajputana Gold Line',
      busType: 'AC Seater (2+2)',
      isAC: true,
      layoutKind: 'seater',
      departure: '08:00',
      arrival: '13:20',
      durationMins: 320,
      durationLabel: '5h 20m',
      price: 640,
      rating: 4.6,
      reviews: 445,
      amenities: ['Water Bottle', 'Wi-Fi', 'Charging Point'],
      boardingPoints: ['Kashmere Gate ISBT', 'Dhaula Kuan', 'IFFCO Chowk'],
      droppingPoints: ['Narayan Singh Circle', 'Sindhi Camp'],
      bookedSeats: ['S2', 'S5', 'S9', 'S13', 'S17'],
    },
    {
      id: 'GB-302',
      from: 'Delhi',
      to: 'Jaipur',
      operator: 'Pink City Sleeper Express',
      busType: 'AC Sleeper (2+1)',
      isAC: true,
      layoutKind: 'sleeper',
      departure: '23:00',
      arrival: '04:30',
      durationMins: 330,
      durationLabel: '5h 30m',
      price: 920,
      rating: 4.5,
      reviews: 230,
      amenities: ['Blanket', 'Reading Light', 'Charging Point'],
      boardingPoints: ['Majnu Ka Tilla', 'Mahipalpur'],
      droppingPoints: ['Sindhi Camp', '200 Feet Bypass'],
      bookedSeats: ['L2', 'L7', 'U1', 'U6', 'U10'],
    },
    {
      id: 'GB-303',
      from: 'Delhi',
      to: 'Jaipur',
      operator: 'Aravalli Highway Travels',
      busType: 'Non-AC Seater (2+2)',
      isAC: false,
      layoutKind: 'seater',
      departure: '14:30',
      arrival: '20:15',
      durationMins: 345,
      durationLabel: '5h 45m',
      price: 550,
      rating: 4.0,
      reviews: 118,
      amenities: ['Pushback Seats', 'Luggage Bay'],
      boardingPoints: ['Dhaula Kuan', 'Gurugram Rajiv Chowk'],
      droppingPoints: ['Narayan Singh Circle', 'Sindhi Camp'],
      bookedSeats: ['S4', 'S8', 'S14'],
    },
    {
      id: 'GB-401',
      from: 'Chennai',
      to: 'Coimbatore',
      operator: 'Kovai Royal Sleeper',
      busType: 'AC Sleeper (2+1)',
      isAC: true,
      layoutKind: 'sleeper',
      departure: '21:15',
      arrival: '05:15',
      durationMins: 480,
      durationLabel: '8h 00m',
      price: 990,
      rating: 4.7,
      reviews: 364,
      amenities: ['Wi-Fi', 'Blanket', 'Charging Point'],
      boardingPoints: ['Koyambedu CMBT', 'Guindy', 'Perungalathur'],
      droppingPoints: ['Lakshmi Mills', 'Gandhipuram', 'Ukkadam'],
      bookedSeats: ['L1', 'L5', 'L10', 'U2', 'U7', 'U11'],
    },
    {
      id: 'GB-402',
      from: 'Chennai',
      to: 'Coimbatore',
      operator: 'Kongu Classic Travels',
      busType: 'Non-AC Sleeper (2+1)',
      isAC: false,
      layoutKind: 'sleeper',
      departure: '22:00',
      arrival: '06:30',
      durationMins: 510,
      durationLabel: '8h 30m',
      price: 680,
      rating: 4.2,
      reviews: 192,
      amenities: ['Reading Light', 'Curtains'],
      boardingPoints: ['Koyambedu CMBT', 'Tambaram'],
      droppingPoints: ['Hopse College', 'Gandhipuram'],
      bookedSeats: ['L4', 'L8', 'U3', 'U9'],
    },
    {
      id: 'GB-501',
      from: 'Bengaluru',
      to: 'Chennai',
      operator: 'Coromandel Express Coach',
      busType: 'AC Seater (2+2)',
      isAC: true,
      layoutKind: 'seater',
      departure: '06:30',
      arrival: '12:45',
      durationMins: 375,
      durationLabel: '6h 15m',
      price: 690,
      rating: 4.6,
      reviews: 310,
      amenities: ['Wi-Fi', 'Water Bottle', 'Charging Point'],
      boardingPoints: ['Majestic Bus Stand', 'Silk Board Hub', 'Electronic City'],
      droppingPoints: ['Sriperumbudur', 'Guindy', 'Koyambedu CMBT'],
      bookedSeats: ['S3', 'S7', 'S11', 'S16', 'S20'],
    },
    {
      id: 'GB-502',
      from: 'Bengaluru',
      to: 'Chennai',
      operator: 'Marina Night Sleeper',
      busType: 'AC Sleeper (2+1)',
      isAC: true,
      layoutKind: 'sleeper',
      departure: '23:15',
      arrival: '05:30',
      durationMins: 375,
      durationLabel: '6h 15m',
      price: 940,
      rating: 4.5,
      reviews: 256,
      amenities: ['Blanket', 'Reading Light', 'Charging Point'],
      boardingPoints: ['Madiwala Checkpost', 'Electronic City'],
      droppingPoints: ['Poonamallee', 'Koyambedu CMBT'],
      bookedSeats: ['L2', 'L6', 'U4', 'U8'],
    },
    {
      id: 'GB-601',
      from: 'Hyderabad',
      to: 'Vijayawada',
      operator: 'Krishna Coastal Express',
      busType: 'AC Seater (2+2)',
      isAC: true,
      layoutKind: 'seater',
      departure: '09:00',
      arrival: '14:10',
      durationMins: 310,
      durationLabel: '5h 10m',
      price: 580,
      rating: 4.4,
      reviews: 215,
      amenities: ['Water Bottle', 'Charging Point'],
      boardingPoints: ['Miyapur', 'Ameerpet Metro', 'LB Nagar'],
      droppingPoints: ['Benz Circle', 'PNBS Bus Terminal'],
      bookedSeats: ['S1', 'S5', 'S10', 'S14'],
    },
    {
      id: 'GB-602',
      from: 'Hyderabad',
      to: 'Vijayawada',
      operator: 'Amaravati Sleeper Lines',
      busType: 'AC Sleeper (2+1)',
      isAC: true,
      layoutKind: 'sleeper',
      departure: '22:30',
      arrival: '04:00',
      durationMins: 330,
      durationLabel: '5h 30m',
      price: 820,
      rating: 4.6,
      reviews: 184,
      amenities: ['Wi-Fi', 'Blanket', 'Reading Light'],
      boardingPoints: ['Kukatpally', 'MGBS Terminal', 'LB Nagar'],
      droppingPoints: ['Benz Circle', 'PNBS Bus Terminal'],
      bookedSeats: ['L3', 'L9', 'U2', 'U5'],
    },
  ];

  /* ------------------------------------------------------------------------
     2. Application State
     ------------------------------------------------------------------------ */
  const state = {
    currentView: 'home',
    search: {
      from: 'Bengaluru',
      to: 'Hyderabad',
      date: getOffsetDateISO(1),
    },
    filters: {
      busTypes: [],
      depSlots: [],
      minRating: 0,
      maxPrice: 2500,
    },
    sortBy: 'departure-asc',
    activeBuses: [],
    expandedBusId: null,
    selection: {
      bus: null,
      seats: [],
      boardingPoint: '',
      droppingPoint: '',
    },
    passenger: {
      name: '',
      age: '',
      gender: '',
      email: '',
      mobile: '',
    },
    promoCode: null,
    payment: {
      method: 'UPI',
      upiId: 'traveller@demoupi',
      upiApp: 'GPay Demo',
      bank: 'Demo State Bank',
    },
    latestBooking: null,
    bookingsFilter: 'all',
    bookingsQuery: '',
    pendingCancelId: null,
  };

  /* ------------------------------------------------------------------------
     3. Utility Helpers
     ------------------------------------------------------------------------ */
  function getOffsetDateISO(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return '';
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3) return isoDate;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  function formatINR(amount) {
    return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function timeToMinutes(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function getDepSlot(hhmm) {
    const hour = Number(hhmm.split(':')[0]);
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 18) return 'afternoon';
    if (hour >= 18 && hour < 22) return 'evening';
    return 'night';
  }

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     4. LocalStorage Persistence
     ------------------------------------------------------------------------ */
  function loadBookings() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const legacyKey of LEGACY_STORAGE_KEYS) {
          raw = localStorage.getItem(legacyKey);
          if (raw) break;
        }
      }
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveBookings(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      showToast('Could not write to browser storage.');
    }
  }

  function getUserBookedSeatsForBus(busId, date) {
    const bookings = loadBookings();
    const taken = new Set();
    bookings.forEach((b) => {
      if (b.status === 'Confirmed' && b.busId === busId && b.journeyDate === date) {
        b.seats.forEach((s) => taken.add(s));
      }
    });
    return taken;
  }

  /* ------------------------------------------------------------------------
     5. Bus Schedule Lookup (Matching + Fallback Sample Generator)
     ------------------------------------------------------------------------ */
  function findBusesForRoute(fromCity, toCity, date) {
    const directMatches = DEMO_BUS_TEMPLATES.filter(
      (b) =>
        b.from.toLowerCase() === fromCity.toLowerCase() &&
        b.to.toLowerCase() === toCity.toLowerCase()
    );

    let list = directMatches;
    if (list.length === 0) {
      // Check reverse direction templates and adapt cleanly, or synthesize 3 realistic demo coaches
      const reverseMatches = DEMO_BUS_TEMPLATES.filter(
        (b) =>
          b.from.toLowerCase() === toCity.toLowerCase() &&
          b.to.toLowerCase() === fromCity.toLowerCase()
      );
      if (reverseMatches.length > 0) {
        list = reverseMatches.map((b, idx) => ({
          ...b,
          id: `${b.id}-REV-${idx + 1}`,
          from: fromCity,
          to: toCity,
          boardingPoints: [`${fromCity} Central Terminal`, `${fromCity} Bypass`],
          droppingPoints: [`${toCity} Main Stand`, `${toCity} City Center`],
        }));
      } else {
        list = [
          {
            id: `GB-D1-${fromCity.slice(0, 2).toUpperCase()}${toCity.slice(0, 2).toUpperCase()}`,
            from: fromCity,
            to: toCity,
            operator: 'OCB Transport Express',
            busType: 'AC Sleeper (2+1)',
            isAC: true,
            layoutKind: 'sleeper',
            departure: '21:15',
            arrival: '05:45',
            durationMins: 510,
            durationLabel: '8h 30m',
            price: 1099,
            rating: 4.6,
            reviews: 214,
            amenities: ['Wi-Fi', 'Blanket', 'Charging Point'],
            boardingPoints: [`${fromCity} Central Hub`, `${fromCity} Highway Junction`],
            droppingPoints: [`${toCity} Central Terminal`, `${toCity} Ring Road`],
            bookedSeats: ['L2', 'L6', 'U1', 'U5', 'U10'],
          },
          {
            id: `GB-D2-${fromCity.slice(0, 2).toUpperCase()}${toCity.slice(0, 2).toUpperCase()}`,
            from: fromCity,
            to: toCity,
            operator: 'National Highway Travels',
            busType: 'AC Seater (2+2)',
            isAC: true,
            layoutKind: 'seater',
            departure: '08:30',
            arrival: '16:15',
            durationMins: 465,
            durationLabel: '7h 45m',
            price: 780,
            rating: 4.3,
            reviews: 162,
            amenities: ['Water Bottle', 'Charging Point'],
            boardingPoints: [`${fromCity} Central Hub`, `${fromCity} East Gate`],
            droppingPoints: [`${toCity} Central Terminal`, `${toCity} South Stand`],
            bookedSeats: ['S2', 'S5', 'S9', 'S14', 'S19'],
          },
          {
            id: `GB-D3-${fromCity.slice(0, 2).toUpperCase()}${toCity.slice(0, 2).toUpperCase()}`,
            from: fromCity,
            to: toCity,
            operator: 'MetroLink Classic Coach',
            busType: 'Non-AC Seater (2+2)',
            isAC: false,
            layoutKind: 'seater',
            departure: '14:00',
            arrival: '22:30',
            durationMins: 510,
            durationLabel: '8h 30m',
            price: 560,
            rating: 4.0,
            reviews: 98,
            amenities: ['Pushback Seats', 'Luggage Bay'],
            boardingPoints: [`${fromCity} Main Stand`],
            droppingPoints: [`${toCity} Central Terminal`],
            bookedSeats: ['S4', 'S8', 'S13'],
          },
        ];
      }
    }

    return list.map((bus) => {
      const userTaken = getUserBookedSeatsForBus(bus.id, date);
      const mergedBooked = Array.from(new Set([...bus.bookedSeats, ...userTaken]));
      const totalSeats = bus.layoutKind === 'sleeper' ? 30 : 28;
      return {
        ...bus,
        bookedSeats: mergedBooked,
        totalSeats,
        availableCount: Math.max(0, totalSeats - mergedBooked.length),
      };
    });
  }

  /* ------------------------------------------------------------------------
     6. View Navigation & Top Bar State
     ------------------------------------------------------------------------ */
  const PUBLIC_ROUTES = ['home', 'search', 'bookings', 'offers', 'contact'];

  function resolveViewFromLocation() {
    const rawHash = (window.location.hash || '').replace(/^#\/?/, '').trim().toLowerCase();
    const rawPath = (window.location.pathname || '').replace(/^\/+|\/+$/g, '').toLowerCase();
    const routeAliases = {
      '': 'home',
      home: 'home',
      'index.html': 'home',
      search: 'search',
      'bus-tickets': 'search',
      buses: 'search',
      bookings: 'bookings',
      'my-bookings': 'bookings',
      offers: 'offers',
      contact: 'contact',
      'contact-us': 'contact',
    };
    if (rawHash && routeAliases[rawHash]) return routeAliases[rawHash];
    if (rawPath && routeAliases[rawPath]) return routeAliases[rawPath];
    return 'home';
  }

  function navigateTo(viewName, options) {
    const opts = options || {};
    state.currentView = viewName;

    const views = document.querySelectorAll('.app-view');
    views.forEach((v) => {
      const isMatch = v.id === `view-${viewName}`;
      v.hidden = !isMatch;
      v.classList.toggle('is-active', isMatch);
    });

    // Highlight active nav link across desktop and mobile
    const navMap = {
      home: 'home',
      search: 'search',
      passenger: 'search',
      payment: 'search',
      confirmation: 'bookings',
      bookings: 'bookings',
      offers: 'offers',
      contact: 'contact',
    };
    const activeNavKey = navMap[viewName] || 'home';
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-nav') === activeNavKey);
    });

    // Close mobile drawer if open
    const drawer = document.getElementById('mobile-nav-drawer');
    const menuBtn = document.getElementById('mobile-menu-btn');
    if (drawer && !drawer.hidden) {
      drawer.hidden = true;
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }

    if (opts.updateHash !== false && PUBLIC_ROUTES.includes(viewName)) {
      const nextHash = `#${viewName}`;
      if (window.location.hash !== nextHash) {
        try {
          window.history.replaceState(null, '', nextHash);
        } catch {
          // Ignore environments that restrict history API updates.
        }
      }
    }

    if (viewName === 'search' && state.activeBuses.length === 0) {
      executeSearch(state.search.from, state.search.to, state.search.date, false);
    }
    if (viewName === 'bookings') {
      renderMyBookings();
    }
    if (viewName === 'offers') {
      renderOffersPage();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ------------------------------------------------------------------------
     7. Home Page Rendering & City Autocomplete
     ------------------------------------------------------------------------ */
  function setupCityAutocomplete(inputId, suggestionsId) {
    const input = document.getElementById(inputId);
    const listBox = document.getElementById(suggestionsId);
    if (!input || !listBox) return;

    function renderList(filterText) {
      const q = filterText.trim().toLowerCase();
      const matches = CITIES.filter(
        (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
      );
      if (matches.length === 0) {
        listBox.innerHTML = `<div class="city-option" style="color: var(--text-muted); cursor: default;">No matching sample cities</div>`;
        listBox.hidden = false;
        return;
      }
      listBox.innerHTML = matches
        .map(
          (c) => `
          <button type="button" class="city-option" data-city="${escapeHTML(c.name)}" role="option">
            <span>${escapeHTML(c.name)}</span>
            <span class="city-option-code">${escapeHTML(c.code)}</span>
          </button>`
        )
        .join('');
      listBox.hidden = false;
    }

    input.addEventListener('focus', () => renderList(''));
    input.addEventListener('input', () => renderList(input.value));

    listBox.addEventListener('mousedown', (e) => {
      const btn = e.target.closest('[data-city]');
      if (!btn) return;
      input.value = btn.getAttribute('data-city');
      listBox.hidden = true;
    });

    input.addEventListener('blur', () => {
      setTimeout(() => {
        listBox.hidden = true;
      }, 150);
    });
  }

  function renderPopularRoutes() {
    const grid = document.getElementById('popular-routes-grid');
    if (!grid) return;

    grid.innerHTML = POPULAR_ROUTES.map(
      (r) => `
      <article class="route-card">
        <div class="route-card-top">
          <h3 class="route-pair">${escapeHTML(r.from)} &rarr; ${escapeHTML(r.to)}</h3>
          <span class="route-fare tabular-nums">From ${formatINR(r.minFare)}</span>
        </div>
        <div class="route-meta">Typical Duration ${escapeHTML(r.duration)} &middot; AC &amp; Non-AC</div>
        <div class="route-card-foot">
          <span class="route-buses-count">${r.busesCount} sample buses</span>
          <button type="button" class="btn btn-outline btn-sm quick-route-btn" data-from="${escapeHTML(r.from)}" data-to="${escapeHTML(r.to)}">
            Find Buses
          </button>
        </div>
      </article>`
    ).join('');

    grid.querySelectorAll('.quick-route-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const from = btn.getAttribute('data-from');
        const to = btn.getAttribute('data-to');
        document.getElementById('from-city-input').value = from;
        document.getElementById('to-city-input').value = to;
        executeSearch(from, to, document.getElementById('journey-date-input').value || state.search.date, true);
      });
    });
  }

  function renderOffersPage() {
    const grid = document.getElementById('offers-page-grid');
    if (!grid) return;
    grid.innerHTML = PROMO_OFFERS.map(
      (offer) => `
      <article class="offer-page-card">
        <div>
          <p class="offer-meta">${escapeHTML(offer.meta)}</p>
          <h2 class="offer-title" style="margin-top: 6px;">${escapeHTML(offer.title)}</h2>
          <p class="offer-desc" style="margin-top: 10px;">${escapeHTML(offer.description)}</p>
        </div>
        <div class="offer-code-row" style="margin-top: 18px;">
          <span class="promo-code-text">${escapeHTML(offer.code)}</span>
          <button type="button" class="btn btn-primary btn-sm copy-promo-btn" data-code="${escapeHTML(offer.code)}">
            Copy Code
          </button>
        </div>
      </article>`
    ).join('');
  }

  function populateModifyCitySelects() {
    const fromSel = document.getElementById('mod-from-select');
    const toSel = document.getElementById('mod-to-select');
    if (!fromSel || !toSel) return;

    const optionsHTML = CITIES.map((c) => `<option value="${escapeHTML(c.name)}">${escapeHTML(c.name)}</option>`).join('');
    fromSel.innerHTML = optionsHTML;
    toSel.innerHTML = optionsHTML;
  }

  /* ------------------------------------------------------------------------
     8. Bus Search Execution, Filtering & Sorting
     ------------------------------------------------------------------------ */
  function executeSearch(fromCity, toCity, date, switchView) {
    state.search = { from: fromCity, to: toCity, date };
    state.expandedBusId = null;
    state.selection = { bus: null, seats: [], boardingPoint: '', droppingPoint: '' };
    state.activeBuses = findBusesForRoute(fromCity, toCity, date);

    // Sync Modify Bar & Home Inputs
    const modFrom = document.getElementById('mod-from-select');
    const modTo = document.getElementById('mod-to-select');
    const modDate = document.getElementById('mod-date-input');
    if (modFrom && CITIES.some((c) => c.name === fromCity)) modFrom.value = fromCity;
    if (modTo && CITIES.some((c) => c.name === toCity)) modTo.value = toCity;
    if (modDate) modDate.value = date;

    const titleEl = document.getElementById('search-route-title');
    const metaEl = document.getElementById('search-route-meta');
    if (titleEl) titleEl.innerHTML = `${escapeHTML(fromCity)} &rarr; ${escapeHTML(toCity)}`;
    if (metaEl) {
      metaEl.textContent = `${formatDisplayDate(date)} · Sample Demo Schedule (Simulated availability)`;
    }

    renderBusResults();
    if (switchView) {
      navigateTo('search');
    }
  }

  function getFilteredAndSortedBuses() {
    const { busTypes, depSlots, minRating, maxPrice } = state.filters;

    const filtered = state.activeBuses.filter((bus) => {
      if (bus.price > maxPrice) return false;
      if (bus.rating < minRating) return false;

      if (busTypes.length > 0) {
        const matchesType = busTypes.some((type) => {
          if (type === 'AC') return bus.isAC;
          if (type === 'Non-AC') return !bus.isAC;
          if (type === 'Sleeper') return bus.busType.toLowerCase().includes('sleeper');
          if (type === 'Seater') return bus.busType.toLowerCase().includes('seater');
          return false;
        });
        if (!matchesType) return false;
      }

      if (depSlots.length > 0) {
        const slot = getDepSlot(bus.departure);
        if (!depSlots.includes(slot)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    switch (state.sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'duration-asc':
        sorted.sort((a, b) => a.durationMins - b.durationMins);
        break;
      case 'departure-asc':
      default:
        sorted.sort((a, b) => timeToMinutes(a.departure) - timeToMinutes(b.departure));
        break;
    }
    return sorted;
  }

  function renderBusResults() {
    const container = document.getElementById('bus-results-list');
    const countLabel = document.getElementById('results-count-label');
    if (!container || !countLabel) return;

    const buses = getFilteredAndSortedBuses();
    countLabel.textContent = `Showing ${buses.length} ${buses.length === 1 ? 'bus' : 'buses'} (Demo Data)`;

    if (buses.length === 0) {
      container.innerHTML = `
        <div class="empty-state-box">
          <h3 class="empty-state-title">No buses match your current filters</h3>
          <p class="empty-state-text">Try adjusting the bus type, departure window, or maximum fare slider to view available demo coaches.</p>
          <button type="button" class="btn btn-outline btn-sm" id="empty-reset-filters-btn">Reset Filters</button>
        </div>`;
      const btn = document.getElementById('empty-reset-filters-btn');
      if (btn) btn.addEventListener('click', resetAllFilters);
      return;
    }

    container.innerHTML = buses
      .map((bus) => {
        const isExpanded = state.expandedBusId === bus.id;
        const isLow = bus.availableCount <= 8;
        return `
        <article class="bus-card ${isExpanded ? 'is-expanded' : ''}" data-bus-id="${escapeHTML(bus.id)}">
          <div class="bus-card-main">
            <div>
              <h3 class="bus-operator">${escapeHTML(bus.operator)}</h3>
              <div class="bus-type-meta">${escapeHTML(bus.busType)}</div>
              <div class="bus-amenities-line">${bus.amenities.map(escapeHTML).join(' · ')}</div>
            </div>

            <div class="bus-timings">
              <div class="time-block">
                <span class="time-val tabular-nums">${escapeHTML(bus.departure)}</span>
                <span class="city-sub">${escapeHTML(bus.from)}</span>
              </div>
              <div class="duration-line">
                <span class="duration-text tabular-nums">${escapeHTML(bus.durationLabel)}</span>
                <span class="duration-rule"></span>
              </div>
              <div class="time-block">
                <span class="time-val tabular-nums">${escapeHTML(bus.arrival)}</span>
                <span class="city-sub">${escapeHTML(bus.to)}</span>
              </div>
            </div>

            <div class="bus-rating-col">
              <span class="rating-text tabular-nums">&#9733; ${bus.rating.toFixed(1)}</span>
              <span class="reviews-text tabular-nums">${bus.reviews} demo ratings</span>
            </div>

            <div class="bus-price-col">
              <span class="bus-price tabular-nums">${formatINR(bus.price)}</span>
              <span class="seats-left-text ${isLow ? 'is-low' : ''} tabular-nums">${bus.availableCount} seats left</span>
              <button
                type="button"
                class="btn ${isExpanded ? 'btn-outline' : 'btn-primary'} btn-sm toggle-seats-btn"
                data-bus-id="${escapeHTML(bus.id)}"
                aria-expanded="${isExpanded ? 'true' : 'false'}"
              >
                ${isExpanded ? 'Hide Seats' : 'View Seats'}
              </button>
            </div>
          </div>
          ${isExpanded ? renderSeatDrawerHTML(bus) : ''}
        </article>`;
      })
      .join('');

    // Wire View Seats toggle buttons
    container.querySelectorAll('.toggle-seats-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const busId = btn.getAttribute('data-bus-id');
        if (state.expandedBusId === busId) {
          state.expandedBusId = null;
          state.selection = { bus: null, seats: [], boardingPoint: '', droppingPoint: '' };
        } else {
          const bus = state.activeBuses.find((b) => b.id === busId);
          state.expandedBusId = busId;
          state.selection = {
            bus,
            seats: [],
            boardingPoint: bus.boardingPoints[0] || '',
            droppingPoint: bus.droppingPoints[0] || '',
          };
        }
        renderBusResults();
      });
    });

    // Wire interactive seat buttons if a drawer is expanded
    if (state.expandedBusId) {
      wireSeatDrawerInteractions();
    }
  }

  /* ------------------------------------------------------------------------
     9. Interactive Bus Seat Layout
     ------------------------------------------------------------------------ */
  function generateDeckSeats(prefix, rows, colsPerRow, bookedSet) {
    // colsPerRow = 3 for 2+1 sleeper (L1..L15), or 4 for 2+2 seater (S1..S28)
    const seatRows = [];
    let seatNum = 1;
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < colsPerRow; c++) {
        const code = `${prefix}${seatNum}`;
        row.push({
          code,
          isBooked: bookedSet.has(code),
          isSelected: state.selection.seats.includes(code),
        });
        seatNum++;
      }
      seatRows.push(row);
    }
    return seatRows;
  }

  function renderDeckMarkup(title, seatRows, is2x2, isSleeper, showWheel) {
    const wheelSVG = showWheel
      ? `<span class="driver-wheel" title="Front of Coach">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9"></circle>
            <circle cx="12" cy="12" r="2"></circle>
            <path d="M12 3v7M4.5 15l5.5-2.5M19.5 15l-5.5-2.5"></path>
          </svg>
          Front / Driver
        </span>`
      : `<span class="driver-wheel">Upper Level</span>`;

    const rowsHTML = seatRows
      .map((row) => {
        const leftSeats = row.slice(0, 2);
        const rightSeats = row.slice(2);
        const renderBtn = (s) => {
          const statusClass = s.isBooked ? 'is-booked' : s.isSelected ? 'is-selected' : '';
          const statusText = s.isBooked ? 'Booked' : s.isSelected ? 'Selected' : 'Available';
          const checkIcon = s.isSelected ? ' &#10003;' : '';
          return `
            <button
              type="button"
              class="seat-btn ${isSleeper ? 'is-sleeper' : ''} ${statusClass}"
              data-seat-code="${escapeHTML(s.code)}"
              aria-label="Seat ${escapeHTML(s.code)} ${statusText}"
              aria-pressed="${s.isSelected ? 'true' : 'false'}"
              ${s.isBooked ? 'disabled aria-disabled="true"' : ''}
            >
              ${escapeHTML(s.code)}${checkIcon}
            </button>`;
        };
        return `
          <div class="seat-row ${is2x2 ? 'layout-2x2' : ''}">
            ${leftSeats.map(renderBtn).join('')}
            <div class="aisle-gap" aria-hidden="true"></div>
            ${rightSeats.map(renderBtn).join('')}
          </div>`;
      })
      .join('');

    return `
      <div class="deck-box">
        <div class="deck-header">
          <h4 class="deck-title">${escapeHTML(title)}</h4>
          ${wheelSVG}
        </div>
        <div class="bus-cabin-grid">
          ${rowsHTML}
        </div>
      </div>`;
  }

  function renderSeatDrawerHTML(bus) {
    const bookedSet = new Set(bus.bookedSeats);
    let decksHTML = '';

    if (bus.layoutKind === 'sleeper') {
      const lowerRows = generateDeckSeats('L', 5, 3, bookedSet);
      const upperRows = generateDeckSeats('U', 5, 3, bookedSet);
      decksHTML =
        renderDeckMarkup('Lower Deck (2+1 Sleeper)', lowerRows, false, true, true) +
        renderDeckMarkup('Upper Deck (2+1 Sleeper)', upperRows, false, true, false);
    } else {
      const seaterRows = generateDeckSeats('S', 7, 4, bookedSet);
      decksHTML = renderDeckMarkup('Main Cabin (2+2 Seater)', seaterRows, true, false, true);
    }

    const selectedSeats = state.selection.seats;
    const totalAmount = selectedSeats.length * bus.price;

    return `
      <div class="seat-drawer">
        <div class="seat-legend">
          <span class="legend-item">
            <span class="legend-swatch is-avail" aria-hidden="true"></span>
            Available
          </span>
          <span class="legend-item">
            <span class="legend-swatch is-booked" aria-hidden="true">&times;</span>
            Booked
          </span>
          <span class="legend-item">
            <span class="legend-swatch is-selected" aria-hidden="true">&#10003;</span>
            Selected
          </span>
          <span class="legend-item" style="margin-left: auto; font-weight: 500; color: var(--text-muted);">
            Select up to 6 seats
          </span>
        </div>

        <div class="seat-workspace">
          <div class="decks-wrap">
            ${decksHTML}
          </div>

          <div class="seat-summary-panel">
            <h4 class="seat-summary-title">Booking Selection</h4>

            <div class="boarding-selectors">
              <div class="form-group">
                <label for="boarding-select" class="form-label">Boarding Point</label>
                <select id="boarding-select" class="form-input">
                  ${bus.boardingPoints
                    .map(
                      (pt) =>
                        `<option value="${escapeHTML(pt)}" ${
                          state.selection.boardingPoint === pt ? 'selected' : ''
                        }>${escapeHTML(pt)}</option>`
                    )
                    .join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="dropping-select" class="form-label">Dropping Point</label>
                <select id="dropping-select" class="form-input">
                  ${bus.droppingPoints
                    .map(
                      (pt) =>
                        `<option value="${escapeHTML(pt)}" ${
                          state.selection.droppingPoint === pt ? 'selected' : ''
                        }>${escapeHTML(pt)}</option>`
                    )
                    .join('')}
                </select>
              </div>
            </div>

            <div class="selected-seats-line">
              <span>Selected Seats (${selectedSeats.length})</span>
              <span class="selected-seats-value">${
                selectedSeats.length > 0 ? selectedSeats.map(escapeHTML).join(', ') : 'None'
              }</span>
            </div>

            <div class="total-price-line">
              <span>Total Ticket Price</span>
              <span class="total-price-amount tabular-nums">${formatINR(totalAmount)}</span>
            </div>

            <button
              type="button"
              class="btn btn-primary btn-lg"
              id="continue-to-booking-btn"
              ${selectedSeats.length === 0 ? 'disabled' : ''}
            >
              ${selectedSeats.length === 0 ? 'Select a Seat to Continue' : 'Continue to Booking'}
            </button>
          </div>
        </div>
      </div>`;
  }

  function wireSeatDrawerInteractions() {
    document.querySelectorAll('.seat-btn:not(:disabled)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-seat-code');
        const idx = state.selection.seats.indexOf(code);
        if (idx >= 0) {
          state.selection.seats.splice(idx, 1);
        } else {
          if (state.selection.seats.length >= 6) {
            showToast('Maximum 6 seats can be selected per demo booking.');
            return;
          }
          state.selection.seats.push(code);
        }
        renderBusResults();
      });
    });

    const boardSel = document.getElementById('boarding-select');
    const dropSel = document.getElementById('dropping-select');
    if (boardSel) {
      boardSel.addEventListener('change', () => {
        state.selection.boardingPoint = boardSel.value;
      });
    }
    if (dropSel) {
      dropSel.addEventListener('change', () => {
        state.selection.droppingPoint = dropSel.value;
      });
    }

    const contBtn = document.getElementById('continue-to-booking-btn');
    if (contBtn) {
      contBtn.addEventListener('click', () => {
        if (state.selection.seats.length === 0) return;
        renderCheckoutSummaries();
        navigateTo('passenger');
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Pricing & Checkout Summaries
     ------------------------------------------------------------------------ */
  function calculateFareBreakdown() {
    const bus = state.selection.bus;
    const count = state.selection.seats.length;
    const baseFare = bus ? bus.price * count : 0;
    let discount = 0;

    if (state.promoCode && bus) {
      const offer = PROMO_OFFERS.find((o) => o.code === state.promoCode);
      if (offer) {
        if (offer.type === 'percent') {
          discount = Math.min(offer.maxDiscount, Math.round((baseFare * offer.value) / 100));
        } else if (offer.type === 'flat_sleeper') {
          if (bus.layoutKind === 'sleeper') {
            discount = Math.min(offer.value, baseFare);
          }
        } else if (offer.type === 'percent_multi') {
          if (count >= 2) {
            discount = Math.min(offer.maxDiscount, Math.round((baseFare * offer.value) / 100));
          }
        }
      }
    }

    const total = Math.max(0, baseFare - discount);
    return { baseFare, discount, total, count };
  }

  function buildSummaryHTML() {
    const { bus, seats, boardingPoint, droppingPoint } = state.selection;
    if (!bus) return '';
    const { baseFare, discount, total, count } = calculateFareBreakdown();

    return `
      <h2 class="summary-heading">Booking Summary</h2>
      <div class="summary-route">${escapeHTML(bus.from)} &rarr; ${escapeHTML(bus.to)}</div>
      <div class="summary-sub">
        ${escapeHTML(bus.operator)} &middot; ${escapeHTML(bus.busType)}<br />
        ${escapeHTML(formatDisplayDate(state.search.date))} &middot; ${escapeHTML(bus.departure)} – ${escapeHTML(bus.arrival)}
      </div>
      <div class="summary-rows">
        <div class="summary-row">
          <span class="summary-row-muted">Boarding</span>
          <span>${escapeHTML(boardingPoint)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-row-muted">Dropping</span>
          <span>${escapeHTML(droppingPoint)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-row-muted">Seats (${count})</span>
          <span class="mono-input">${seats.map(escapeHTML).join(', ')}</span>
        </div>
        <div class="summary-row">
          <span class="summary-row-muted">Ticket Fare (${count} &times; ${formatINR(bus.price)})</span>
          <span class="tabular-nums">${formatINR(baseFare)}</span>
        </div>
        ${
          discount > 0
            ? `<div class="summary-row summary-row-discount">
                <span>Promo (${escapeHTML(state.promoCode)})</span>
                <span class="tabular-nums">&minus; ${formatINR(discount)}</span>
              </div>`
            : ''
        }
      </div>
      <div class="summary-total-row">
        <span style="font-weight: 700;">Total Amount</span>
        <span class="summary-total-val tabular-nums">${formatINR(total)}</span>
      </div>`;
  }

  function renderCheckoutSummaries() {
    const html = buildSummaryHTML();
    const paxSummary = document.getElementById('passenger-summary-card');
    const paySummary = document.getElementById('payment-summary-card');
    if (paxSummary) paxSummary.innerHTML = html;
    if (paySummary) paySummary.innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     11. Passenger Validation & Promo Application
     ------------------------------------------------------------------------ */
  function validatePassengerForm() {
    const nameEl = document.getElementById('pax-name');
    const ageEl = document.getElementById('pax-age');
    const emailEl = document.getElementById('pax-email');
    const mobileEl = document.getElementById('pax-mobile');
    const genderChecked = document.querySelector('input[name="paxGender"]:checked');

    let isValid = true;

    function setErr(errId, inputEl, msg) {
      const errEl = document.getElementById(errId);
      if (msg) {
        isValid = false;
        if (errEl) {
          errEl.textContent = msg;
          errEl.hidden = false;
        }
        if (inputEl) inputEl.classList.add('is-invalid');
      } else {
        if (errEl) errEl.hidden = true;
        if (inputEl) inputEl.classList.remove('is-invalid');
      }
    }

    const nameVal = nameEl.value.trim();
    if (nameVal.length < 2) {
      setErr('err-pax-name', nameEl, 'Please enter a valid passenger name (at least 2 characters).');
    } else {
      setErr('err-pax-name', nameEl, '');
    }

    const ageNum = Number(ageEl.value);
    if (!ageEl.value || !Number.isInteger(ageNum) || ageNum < 1 || ageNum > 110) {
      setErr('err-pax-age', ageEl, 'Enter an age between 1 and 110.');
    } else {
      setErr('err-pax-age', ageEl, '');
    }

    if (!genderChecked) {
      setErr('err-pax-gender', null, 'Please select a gender option.');
    } else {
      setErr('err-pax-gender', null, '');
    }

    const emailVal = emailEl.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal);
    if (!emailOk) {
      setErr('err-pax-email', emailEl, 'Enter a valid email address for your demo ticket.');
    } else {
      setErr('err-pax-email', emailEl, '');
    }

    const mobileVal = mobileEl.value.replace(/\D/g, '');
    if (mobileVal.length !== 10) {
      setErr('err-pax-mobile', mobileEl, 'Enter a valid 10-digit mobile number.');
    } else {
      setErr('err-pax-mobile', mobileEl, '');
    }

    if (isValid) {
      state.passenger = {
        name: nameVal,
        age: ageNum,
        gender: genderChecked.value,
        email: emailVal,
        mobile: mobileVal,
      };
    }

    return isValid;
  }

  function applyPromoCode(rawCode) {
    const code = rawCode.trim().toUpperCase();
    const feedback = document.getElementById('promo-feedback');
    if (!feedback) return;

    if (!code) {
      state.promoCode = null;
      feedback.hidden = true;
      renderCheckoutSummaries();
      return;
    }

    const offer = PROMO_OFFERS.find((o) => o.code === code);
    if (!offer) {
      state.promoCode = null;
      feedback.textContent = 'Invalid demo promo code. Try OCB15, SLEEPER200, or WEEKEND10.';
      feedback.className = 'promo-feedback is-error';
      feedback.hidden = false;
      renderCheckoutSummaries();
      return;
    }

    if (offer.type === 'flat_sleeper' && state.selection.bus.layoutKind !== 'sleeper') {
      state.promoCode = null;
      feedback.textContent = 'SLEEPER200 applies only to Sleeper coaches.';
      feedback.className = 'promo-feedback is-error';
      feedback.hidden = false;
      renderCheckoutSummaries();
      return;
    }

    if (offer.type === 'percent_multi' && state.selection.seats.length < 2) {
      state.promoCode = null;
      feedback.textContent = 'WEEKEND10 requires at least 2 selected seats.';
      feedback.className = 'promo-feedback is-error';
      feedback.hidden = false;
      renderCheckoutSummaries();
      return;
    }

    state.promoCode = code;
    const { discount } = calculateFareBreakdown();
    feedback.textContent = `Promo ${code} applied! You save ${formatINR(discount)} on this demo booking.`;
    feedback.className = 'promo-feedback is-success';
    feedback.hidden = false;
    renderCheckoutSummaries();
  }

  /* ------------------------------------------------------------------------
     12. Demo Payment & Booking Confirmation
     ------------------------------------------------------------------------ */
  function completeDemoBooking() {
    const bus = state.selection.bus;
    if (!bus || state.selection.seats.length === 0) return;

    const { baseFare, discount, total } = calculateFareBreakdown();
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const bookingId = `OCB-2026-${randomNum}`;

    let paymentDetail = 'UPI Payment';
    if (state.payment.method === 'UPI') {
      const upiVal = document.getElementById('upi-id-input').value.trim() || 'demo@upi';
      paymentDetail = `UPI (${state.payment.upiApp} · ${upiVal})`;
    } else if (state.payment.method === 'Card') {
      const cardNum = document.getElementById('demo-card-number').value.replace(/\s+/g, '');
      const last4 = cardNum.slice(-4) || '1234';
      paymentDetail = `Demo Card (•••• ${last4})`;
    } else {
      paymentDetail = `Net Banking (${state.payment.bank})`;
    }

    const booking = {
      bookingId,
      status: 'Confirmed',
      bookedAt: new Date().toISOString(),
      busId: bus.id,
      operator: bus.operator,
      busType: bus.busType,
      from: bus.from,
      to: bus.to,
      journeyDate: state.search.date,
      departure: bus.departure,
      arrival: bus.arrival,
      durationLabel: bus.durationLabel,
      boardingPoint: state.selection.boardingPoint,
      droppingPoint: state.selection.droppingPoint,
      seats: [...state.selection.seats],
      passenger: { ...state.passenger },
      paymentMethod: paymentDetail,
      baseFare,
      discount,
      promoCode: state.promoCode,
      totalPaid: total,
    };

    const existing = loadBookings();
    existing.unshift(booking);
    saveBookings(existing);

    state.latestBooking = booking;
    state.promoCode = null;
    const promoInput = document.getElementById('promo-code-input');
    const promoFb = document.getElementById('promo-feedback');
    if (promoInput) promoInput.value = '';
    if (promoFb) promoFb.hidden = true;

    renderConfirmationView(booking);
    navigateTo('confirmation');
    showToast(`Demo booking ${booking.bookingId} confirmed.`);
  }

  function renderConfirmationView(booking) {
    const container = document.getElementById('confirmation-content');
    if (!container || !booking) return;

    container.innerHTML = `
      <div class="confirm-banner">
        <div class="confirm-check-circle" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <div>
          <h1 class="confirm-title">Demo Booking Confirmed!</h1>
          <p class="confirm-sub">Your simulated OCB Transport e-ticket is ready. Download the PDF pass or view it anytime under My Bookings.</p>
        </div>
      </div>

      <article class="ticket-card" id="printable-ticket-card">
        <div class="ticket-header">
          <div>
            <div class="ticket-brand-row">OCB Transport E-Ticket (Demo)</div>
            <div style="font-size: 13px; opacity: 0.9;">${escapeHTML(booking.operator)} &middot; ${escapeHTML(booking.busType)}</div>
          </div>
          <div class="ticket-id-block">
            <span class="ticket-id-label">Booking ID</span>
            <span class="ticket-id-value">${escapeHTML(booking.bookingId)}</span>
          </div>
        </div>

        <div class="ticket-body">
          <div class="ticket-route-row">
            <div>
              <div class="ticket-field-label">From</div>
              <div class="ticket-city-big">${escapeHTML(booking.from)}</div>
              <div class="ticket-field-val tabular-nums">${escapeHTML(booking.departure)}</div>
            </div>
            <div style="text-align: center;">
              <div class="ticket-field-label">Journey Date</div>
              <div class="ticket-field-val">${escapeHTML(formatDisplayDate(booking.journeyDate))}</div>
              <div class="ticket-field-label" style="margin-top: 4px;">Duration: ${escapeHTML(booking.durationLabel)}</div>
            </div>
            <div style="text-align: right;">
              <div class="ticket-field-label">To</div>
              <div class="ticket-city-big">${escapeHTML(booking.to)}</div>
              <div class="ticket-field-val tabular-nums">${escapeHTML(booking.arrival)}</div>
            </div>
          </div>

          <div class="ticket-grid">
            <div>
              <div class="ticket-field-label">Lead Passenger</div>
              <div class="ticket-field-val">${escapeHTML(booking.passenger.name)} (${escapeHTML(booking.passenger.age)} / ${escapeHTML(booking.passenger.gender)})</div>
            </div>
            <div>
              <div class="ticket-field-label">Contact</div>
              <div class="ticket-field-val">${escapeHTML(booking.passenger.mobile)}<br />${escapeHTML(booking.passenger.email)}</div>
            </div>
            <div>
              <div class="ticket-field-label">Selected Seats</div>
              <div class="ticket-field-val mono-input">${booking.seats.map(escapeHTML).join(', ')}</div>
            </div>
            <div>
              <div class="ticket-field-label">Boarding Point</div>
              <div class="ticket-field-val">${escapeHTML(booking.boardingPoint)}</div>
            </div>
            <div>
              <div class="ticket-field-label">Dropping Point</div>
              <div class="ticket-field-val">${escapeHTML(booking.droppingPoint)}</div>
            </div>
            <div>
              <div class="ticket-field-label">Amount Paid (Simulated)</div>
              <div class="ticket-field-val tabular-nums" style="color: var(--brand-red); font-size: 16px;">${formatINR(booking.totalPaid)}</div>
              <div class="ticket-field-label">${escapeHTML(booking.paymentMethod)}</div>
            </div>
          </div>
        </div>
      </article>

      <div class="ticket-actions-bar">
        <div class="ticket-actions-left">
          <button type="button" class="btn btn-primary" id="download-pdf-btn">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Download Ticket PDF
          </button>
          <button type="button" class="btn btn-outline" id="print-ticket-btn">Print Ticket</button>
        </div>
        <div class="ticket-actions-right">
          <button type="button" class="btn btn-outline" id="go-my-bookings-btn">My Bookings</button>
          <button type="button" class="btn btn-outline" id="book-another-btn">Book Another Trip</button>
        </div>
      </div>`;

    document.getElementById('download-pdf-btn').addEventListener('click', () => downloadTicketPDF(booking));
    document.getElementById('print-ticket-btn').addEventListener('click', () => window.print());
    document.getElementById('go-my-bookings-btn').addEventListener('click', () => navigateTo('bookings'));
    document.getElementById('book-another-btn').addEventListener('click', () => navigateTo('home'));
  }

  /* ------------------------------------------------------------------------
     13. Self-Contained Pure JS PDF 1.4 Generator (Works 100% Offline)
     ------------------------------------------------------------------------ */
  function sanitizePdfText(str) {
    return String(str ?? '')
      .replace(/₹/g, 'INR ')
      .replace(/→/g, '->')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function downloadTicketPDF(booking) {
    const lines = [
      // Red Header Bar
      '0.847 0.192 0.208 rg',
      '40 710 515 72 re f',
      // Header Text (White)
      'BT /F2 18 Tf 1 1 1 rg 58 750 Td (OCB Transport - Demo E-Ticket) Tj ET',
      `BT /F1 11 Tf 1 1 1 rg 58 730 Td (Booking ID: ${sanitizePdfText(booking.bookingId)}  |  Status: ${sanitizePdfText(booking.status)}) Tj ET`,

      // Route Box
      '0.97 0.98 0.99 rg 40 620 515 76 re f',
      '0.88 0.90 0.93 RG 1 w 40 620 515 76 re S',
      `BT /F2 16 Tf 0.06 0.09 0.16 rg 58 666 Td (${sanitizePdfText(booking.from)} -> ${sanitizePdfText(booking.to)}) Tj ET`,
      `BT /F1 11 Tf 0.28 0.33 0.41 rg 58 644 Td (Date: ${sanitizePdfText(formatDisplayDate(booking.journeyDate))}   |   Departs: ${sanitizePdfText(booking.departure)}   |   Arrives: ${sanitizePdfText(booking.arrival)}   |   Duration: ${sanitizePdfText(booking.durationLabel)}) Tj ET`,

      // Details Section
      'BT /F2 13 Tf 0.06 0.09 0.16 rg 40 584 Td (Bus & Boarding Details) Tj ET',
      '0.88 0.90 0.93 RG 40 576 m 555 576 l S',
      `BT /F1 11 Tf 0.28 0.33 0.41 rg 40 554 Td (Operator: ${sanitizePdfText(booking.operator)}) Tj ET`,
      `BT /F1 11 Tf 0.28 0.33 0.41 rg 40 536 Td (Coach Type: ${sanitizePdfText(booking.busType)}) Tj ET`,
      `BT /F1 11 Tf 0.28 0.33 0.41 rg 40 518 Td (Boarding Point: ${sanitizePdfText(booking.boardingPoint)}) Tj ET`,
      `BT /F1 11 Tf 0.28 0.33 0.41 rg 40 500 Td (Dropping Point: ${sanitizePdfText(booking.droppingPoint)}) Tj ET`,
      `BT /F2 11 Tf 0.06 0.09 0.16 rg 40 480 Td (Selected Seats: ${sanitizePdfText(booking.seats.join(', '))}) Tj ET`,

      // Passenger Section
      'BT /F2 13 Tf 0.06 0.09 0.16 rg 40 440 Td (Passenger Information) Tj ET',
      '0.88 0.90 0.93 RG 40 432 m 555 432 l S',
      `BT /F1 11 Tf 0.28 0.33 0.41 rg 40 410 Td (Lead Passenger: ${sanitizePdfText(booking.passenger.name)} (${sanitizePdfText(booking.passenger.age)} yrs, ${sanitizePdfText(booking.passenger.gender)})) Tj ET`,
      `BT /F1 11 Tf 0.28 0.33 0.41 rg 40 392 Td (Mobile Number: ${sanitizePdfText(booking.passenger.mobile)}) Tj ET`,
      `BT /F1 11 Tf 0.28 0.33 0.41 rg 40 374 Td (Email Address: ${sanitizePdfText(booking.passenger.email)}) Tj ET`,

      // Payment Summary
      'BT /F2 13 Tf 0.06 0.09 0.16 rg 40 334 Td (Payment Summary (Simulated)) Tj ET',
      '0.88 0.90 0.93 RG 40 326 m 555 326 l S',
      `BT /F1 11 Tf 0.28 0.33 0.41 rg 40 304 Td (Payment Mode: ${sanitizePdfText(booking.paymentMethod)}) Tj ET`,
      `BT /F1 11 Tf 0.28 0.33 0.41 rg 40 286 Td (Base Ticket Fare: INR ${booking.baseFare}   |   Promo Discount: INR ${booking.discount}) Tj ET`,
      `BT /F2 13 Tf 0.847 0.192 0.208 rg 40 262 Td (Total Paid: INR ${booking.totalPaid}) Tj ET`,

      // Demo Footer Disclaimer
      '0.88 0.90 0.93 RG 40 120 m 555 120 l S',
      'BT /F1 9 Tf 0.45 0.50 0.58 rg 40 100 Td (DEMONSTRATION TICKET: Generated locally by OCB Transport Demo. Not valid for real travel.) Tj ET',
    ];

    const streamContent = lines.join('\n');
    const encoder = new TextEncoder();
    const streamByteLen = encoder.encode(streamContent).length;

    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
      `4 0 obj\n<< /Length ${streamByteLen} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(encoder.encode(pdf).length);
      pdf += obj;
    }

    const xrefOffset = encoder.encode(pdf).length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i < offsets.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

    const blob = new Blob([pdf], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `OCB-Transport-Ticket-${booking.bookingId}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`Downloaded OCB-Transport-Ticket-${booking.bookingId}.pdf`);
  }

  /* ------------------------------------------------------------------------
     14. My Bookings History View
     ------------------------------------------------------------------------ */
  function renderMyBookings() {
    const wrap = document.getElementById('bookings-list-wrap');
    if (!wrap) return;

    const all = loadBookings();
    const query = state.bookingsQuery.trim().toLowerCase();
    const filtered = all.filter((b) => {
      if (state.bookingsFilter !== 'all' && b.status !== state.bookingsFilter) return false;
      if (query) {
        const hay = `${b.bookingId} ${b.from} ${b.to} ${b.operator} ${b.passenger.name}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (all.length === 0) {
      wrap.innerHTML = `
        <div class="empty-state-box">
          <h2 class="empty-state-title">No demo bookings yet</h2>
          <p class="empty-state-text">Search for a route, pick seats from the interactive coach layout, and complete a simulated checkout to see your tickets here.</p>
          <button type="button" class="btn btn-primary" id="empty-book-now-btn">Search Buses</button>
        </div>`;
      document.getElementById('empty-book-now-btn').addEventListener('click', () => navigateTo('home'));
      return;
    }

    if (filtered.length === 0) {
      wrap.innerHTML = `
        <div class="empty-state-box">
          <h2 class="empty-state-title">No matching bookings found</h2>
          <p class="empty-state-text">Try clearing the search box or switching the status filter.</p>
        </div>`;
      return;
    }

    wrap.innerHTML = `<div class="bookings-list">
      ${filtered
        .map((b) => {
          const isConfirmed = b.status === 'Confirmed';
          const isPendingCancel = state.pendingCancelId === b.bookingId;
          return `
          <article class="booking-history-card">
            <div class="booking-history-head">
              <div>
                <span class="booking-id-mono">${escapeHTML(b.bookingId)}</span>
                <span style="color: var(--text-muted); margin-inline: 8px;">&middot;</span>
                <span style="font-size: 13px; color: var(--text-secondary);">Booked ${escapeHTML(
                  new Date(b.bookedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                )}</span>
              </div>
              <span class="booking-status-text ${isConfirmed ? 'is-confirmed' : 'is-cancelled'}">${escapeHTML(b.status)}</span>
            </div>

            <div class="booking-history-grid">
              <div>
                <div style="font-weight: 700; font-size: 16px;">${escapeHTML(b.from)} &rarr; ${escapeHTML(b.to)}</div>
                <div style="font-size: 13px; color: var(--text-secondary);">${escapeHTML(b.operator)} &middot; ${escapeHTML(b.busType)}</div>
              </div>
              <div>
                <div class="ticket-field-label">Journey Date &amp; Time</div>
                <div class="ticket-field-val tabular-nums">${escapeHTML(formatDisplayDate(b.journeyDate))} &middot; ${escapeHTML(b.departure)}</div>
              </div>
              <div>
                <div class="ticket-field-label">Passenger &amp; Seats</div>
                <div class="ticket-field-val">${escapeHTML(b.passenger.name)} &middot; <span class="mono-input">${b.seats.map(escapeHTML).join(', ')}</span></div>
              </div>
              <div style="text-align: right;">
                <div class="ticket-field-label">Total Paid</div>
                <div class="ticket-field-val tabular-nums" style="color: var(--brand-red); font-size: 17px;">${formatINR(b.totalPaid)}</div>
              </div>
            </div>

            <div class="booking-history-actions">
              <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                <button type="button" class="btn btn-primary btn-sm hist-pdf-btn" data-id="${escapeHTML(b.bookingId)}">Download PDF</button>
                <button type="button" class="btn btn-outline btn-sm hist-view-btn" data-id="${escapeHTML(b.bookingId)}">View Ticket</button>
              </div>
              <div>
                ${
                  isConfirmed
                    ? isPendingCancel
                      ? `<div class="inline-cancel-confirm">
                          <span>Cancel this demo ticket?</span>
                          <button type="button" class="btn btn-danger-outline btn-sm confirm-cancel-btn" data-id="${escapeHTML(b.bookingId)}">Yes, Cancel</button>
                          <button type="button" class="btn btn-outline btn-sm keep-booking-btn">Keep</button>
                        </div>`
                      : `<button type="button" class="btn btn-danger-outline btn-sm ask-cancel-btn" data-id="${escapeHTML(b.bookingId)}">Cancel Booking</button>`
                    : '<span style="font-size: 13px; color: var(--text-muted);">Cancelled (Demo)</span>'
                }
              </div>
            </div>
          </article>`;
        })
        .join('')}
    </div>`;

    wrap.querySelectorAll('.hist-pdf-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = loadBookings().find((item) => item.bookingId === btn.getAttribute('data-id'));
        if (b) downloadTicketPDF(b);
      });
    });

    wrap.querySelectorAll('.hist-view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = loadBookings().find((item) => item.bookingId === btn.getAttribute('data-id'));
        if (b) {
          state.latestBooking = b;
          renderConfirmationView(b);
          navigateTo('confirmation');
        }
      });
    });

    wrap.querySelectorAll('.ask-cancel-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pendingCancelId = btn.getAttribute('data-id');
        renderMyBookings();
      });
    });

    wrap.querySelectorAll('.keep-booking-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pendingCancelId = null;
        renderMyBookings();
      });
    });

    wrap.querySelectorAll('.confirm-cancel-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const list = loadBookings().map((item) =>
          item.bookingId === id ? { ...item, status: 'Cancelled' } : item
        );
        saveBookings(list);
        state.pendingCancelId = null;
        renderMyBookings();
        showToast(`Booking ${id} cancelled.`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     15. Filter & Global Event Wiring
     ------------------------------------------------------------------------ */
  function resetAllFilters() {
    state.filters = { busTypes: [], depSlots: [], minRating: 0, maxPrice: 2500 };
    document.querySelectorAll('input[name="busType"], input[name="depSlot"]').forEach((cb) => {
      cb.checked = false;
    });
    document.querySelectorAll('#rating-filter-group .seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-rating') === '0');
    });
    const range = document.getElementById('max-price-range');
    const label = document.getElementById('max-price-label');
    if (range) range.value = '2500';
    if (label) label.textContent = 'Up to ₹2,500';
    renderBusResults();
  }

  function initApp() {
    // 1. Set initial dates and default cities
    const todayISO = getOffsetDateISO(0);
    const tomorrowISO = getOffsetDateISO(1);

    const homeDateInput = document.getElementById('journey-date-input');
    const modDateInput = document.getElementById('mod-date-input');
    if (homeDateInput) {
      homeDateInput.min = todayISO;
      homeDateInput.value = tomorrowISO;
    }
    if (modDateInput) {
      modDateInput.min = todayISO;
      modDateInput.value = tomorrowISO;
    }

    document.getElementById('from-city-input').value = state.search.from;
    document.getElementById('to-city-input').value = state.search.to;

    setupCityAutocomplete('from-city-input', 'from-suggestions');
    setupCityAutocomplete('to-city-input', 'to-suggestions');
    populateModifyCitySelects();
    renderPopularRoutes();
    renderOffersPage();

    // 2. Navigation Links & Mobile Drawer
    document.addEventListener('click', (e) => {
      const navTarget = e.target.closest('[data-nav]');
      if (navTarget) {
        e.preventDefault();
        navigateTo(navTarget.getAttribute('data-nav'));
        return;
      }

      const copyBtn = e.target.closest('.copy-promo-btn');
      if (copyBtn) {
        const code = copyBtn.getAttribute('data-code');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).catch(() => {});
        }
        showToast(`Promo code ${code} copied! Apply it on the Passenger Details step.`);
      }
    });

    const menuBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => {
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        menuBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    }

    document.getElementById('header-book-btn').addEventListener('click', () => {
      executeSearch(state.search.from, state.search.to, state.search.date, true);
    });

    document.getElementById('browse-all-routes-btn').addEventListener('click', () => {
      executeSearch(state.search.from, state.search.to, state.search.date, true);
    });

    document.getElementById('offers-find-buses-btn').addEventListener('click', () => {
      executeSearch(state.search.from, state.search.to, state.search.date, true);
    });

    // 3. Home Search Form & Swap
    document.querySelectorAll('.quick-date-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const offset = Number(btn.getAttribute('data-date-offset'));
        homeDateInput.value = getOffsetDateISO(offset);
      });
    });

    document.getElementById('swap-cities-btn').addEventListener('click', () => {
      const fromEl = document.getElementById('from-city-input');
      const toEl = document.getElementById('to-city-input');
      const tmp = fromEl.value;
      fromEl.value = toEl.value;
      toEl.value = tmp;
    });

    document.getElementById('home-search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fromVal = document.getElementById('from-city-input').value.trim();
      const toVal = document.getElementById('to-city-input').value.trim();
      const dateVal = homeDateInput.value;
      const errEl = document.getElementById('home-search-error');

      if (!fromVal || !toVal) {
        errEl.textContent = 'Please select both a departure city and a destination city.';
        errEl.hidden = false;
        return;
      }
      if (fromVal.toLowerCase() === toVal.toLowerCase()) {
        errEl.textContent = 'From City and To City must be different.';
        errEl.hidden = false;
        return;
      }
      if (!dateVal) {
        errEl.textContent = 'Please choose a journey date.';
        errEl.hidden = false;
        return;
      }

      errEl.hidden = true;
      executeSearch(fromVal, toVal, dateVal, true);
    });

    // 4. Modify Search Bar on Results Page
    document.getElementById('mod-swap-btn').addEventListener('click', () => {
      const f = document.getElementById('mod-from-select');
      const t = document.getElementById('mod-to-select');
      const tmp = f.value;
      f.value = t.value;
      t.value = tmp;
    });

    document.getElementById('modify-search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = document.getElementById('mod-from-select').value;
      const t = document.getElementById('mod-to-select').value;
      const d = document.getElementById('mod-date-input').value;
      if (f === t) {
        showToast('Origin and destination cities must be different.');
        return;
      }
      executeSearch(f, t, d || state.search.date, false);
    });

    // 5. Search Filters & Sorting
    document.querySelectorAll('input[name="busType"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        state.filters.busTypes = Array.from(document.querySelectorAll('input[name="busType"]:checked')).map(
          (i) => i.value
        );
        renderBusResults();
      });
    });

    document.querySelectorAll('input[name="depSlot"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        state.filters.depSlots = Array.from(document.querySelectorAll('input[name="depSlot"]:checked')).map(
          (i) => i.value
        );
        renderBusResults();
      });
    });

    document.querySelectorAll('#rating-filter-group .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filters.minRating = Number(btn.getAttribute('data-rating'));
        document.querySelectorAll('#rating-filter-group .seg-btn').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        renderBusResults();
      });
    });

    const priceRange = document.getElementById('max-price-range');
    const priceLabel = document.getElementById('max-price-label');
    if (priceRange && priceLabel) {
      priceRange.addEventListener('input', () => {
        const val = Number(priceRange.value);
        state.filters.maxPrice = val;
        priceLabel.textContent = `Up to ${formatINR(val)}`;
        renderBusResults();
      });
    }

    document.getElementById('sort-buses-select').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderBusResults();
    });

    document.getElementById('reset-filters-btn').addEventListener('click', resetAllFilters);

    // 6. Passenger Step Navigation & Form
    document.getElementById('back-to-search-btn').addEventListener('click', () => navigateTo('search'));
    document.getElementById('back-to-seats-step').addEventListener('click', () => navigateTo('search'));

    document.getElementById('apply-promo-btn').addEventListener('click', () => {
      applyPromoCode(document.getElementById('promo-code-input').value);
    });

    document.getElementById('passenger-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validatePassengerForm()) return;
      renderCheckoutSummaries();
      navigateTo('payment');
    });

    // 7. Payment Step Tabs & Confirm Booking
    document.getElementById('back-to-pax-btn').addEventListener('click', () => navigateTo('passenger'));
    document.getElementById('back-to-pax-step').addEventListener('click', () => navigateTo('passenger'));

    document.querySelectorAll('.payment-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const method = tab.getAttribute('data-pay-method');
        state.payment.method = method;
        document.querySelectorAll('.payment-tab').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        document.querySelectorAll('.payment-panel').forEach((p) => {
          const match = p.id === `panel-${method}`;
          p.hidden = !match;
          p.classList.toggle('is-active', match);
        });
      });
    });

    document.querySelectorAll('[data-upi-app]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.payment.upiApp = btn.getAttribute('data-upi-app');
        document.querySelectorAll('[data-upi-app]').forEach((b) => b.classList.toggle('is-selected', b === btn));
      });
    });

    document.querySelectorAll('[data-bank]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.payment.bank = btn.getAttribute('data-bank');
        document.querySelectorAll('[data-bank]').forEach((b) => b.classList.toggle('is-selected', b === btn));
      });
    });

    document.getElementById('fill-demo-upi-btn').addEventListener('click', () => {
      document.getElementById('upi-id-input').value = 'ocbtransport.demo@upi';
    });

    document.getElementById('fill-demo-card-btn').addEventListener('click', () => {
      document.getElementById('demo-card-number').value = '4000 0000 0000 1234';
      document.getElementById('demo-card-expiry').value = '12/29';
      document.getElementById('demo-card-code').value = '000';
      document.getElementById('demo-card-name').value = 'DEMO TRAVELLER';
    });

    const confirmBtn = document.getElementById('confirm-booking-btn');
    confirmBtn.addEventListener('click', () => {
      const payErr = document.getElementById('payment-error');
      if (state.payment.method === 'UPI') {
        const upiVal = document.getElementById('upi-id-input').value.trim();
        if (!upiVal.includes('@')) {
          payErr.textContent = 'Enter a demo UPI ID containing "@" (e.g. traveller@demoupi).';
          payErr.hidden = false;
          return;
        }
      }
      payErr.hidden = true;
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Processing Demo Payment...';
      setTimeout(() => {
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Confirm Booking';
        completeDemoBooking();
      }, 650);
    });

    // 8. My Bookings Search & Filter
    document.getElementById('bookings-search-input').addEventListener('input', (e) => {
      state.bookingsQuery = e.target.value;
      renderMyBookings();
    });

    document.querySelectorAll('#bookings-filter-tabs .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bookingsFilter = btn.getAttribute('data-booking-filter');
        document.querySelectorAll('#bookings-filter-tabs .seg-btn').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        renderMyBookings();
      });
    });

    // 9. Contact Form Validation
    document.getElementById('contact-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = document.getElementById('contact-name');
      const emailEl = document.getElementById('contact-email');
      const msgEl = document.getElementById('contact-message');
      const successBox = document.getElementById('contact-success-box');

      let ok = true;
      if (nameEl.value.trim().length < 2) {
        ok = false;
        document.getElementById('err-contact-name').textContent = 'Please enter your name.';
        document.getElementById('err-contact-name').hidden = false;
      } else {
        document.getElementById('err-contact-name').hidden = true;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailEl.value.trim())) {
        ok = false;
        document.getElementById('err-contact-email').textContent = 'Please enter a valid email address.';
        document.getElementById('err-contact-email').hidden = false;
      } else {
        document.getElementById('err-contact-email').hidden = true;
      }

      if (msgEl.value.trim().length < 5) {
        ok = false;
        document.getElementById('err-contact-message').textContent = 'Please enter a short message (at least 5 characters).';
        document.getElementById('err-contact-message').hidden = false;
      } else {
        document.getElementById('err-contact-message').hidden = true;
      }

      if (ok) {
        successBox.hidden = false;
        e.target.reset();
        showToast('Inquiry submitted to OCB Transport demo support.');
      }
    });

    // 10. Sync initial route from URL hash/path and listen for browser navigation
    const initialView = resolveViewFromLocation();
    if (initialView !== 'home') {
      navigateTo(initialView, { updateHash: false });
    }
    window.addEventListener('hashchange', () => {
      const nextView = resolveViewFromLocation();
      if (nextView !== state.currentView) {
        navigateTo(nextView, { updateHash: false });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initApp);
})();
