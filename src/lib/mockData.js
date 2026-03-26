// ─── Mock data — replace with Supabase queries when ready ────

export const MOCK_STATS = {
  bookingsToday:   8,
  bookingsMonth:   142,
  revenueMonth:    18450,
  newClients:      23,
  pendingBookings: 5,
  completedToday:  3,
  cancelledMonth:  9,
  avgRating:       4.9,
};

export const MOCK_REVENUE_CHART = [
  { month: "Oct", revenue: 12400 },
  { month: "Nov", revenue: 15800 },
  { month: "Dec", revenue: 19200 },
  { month: "Jan", revenue: 14300 },
  { month: "Feb", revenue: 16700 },
  { month: "Mar", revenue: 18450 },
];

export const MOCK_BOOKINGS_BY_SERVICE = [
  { name: "Powder Brows",     value: 38 },
  { name: "Microneedling",    value: 27 },
  { name: "Lip Blush",        value: 22 },
  { name: "Lash Lift",        value: 18 },
  { name: "Fresh Glow Facial",value: 15 },
  { name: "Others",           value: 22 },
];

export const MOCK_BOOKINGS = [
  { id:"b1",  client_name:"Maria Santos",    client_email:"maria@email.com",    client_phone:"+63 917 111 0001", service_name:"Powder Brows",          date:"2026-03-23", time:"10:00 AM", status:"confirmed",  total_price:250, notes:"First-time client" },
  { id:"b2",  client_name:"Jen Castro",      client_email:"jen@email.com",      client_phone:"+63 917 111 0002", service_name:"Lip Blush",              date:"2026-03-23", time:"11:30 AM", status:"pending",    total_price:250, notes:"" },
  { id:"b3",  client_name:"Sofia Reyes",     client_email:"sofia@email.com",    client_phone:"+63 917 111 0003", service_name:"Microneedling",          date:"2026-03-23", time:"2:00 PM",  status:"confirmed",  total_price:150, notes:"Sensitive skin" },
  { id:"b4",  client_name:"Camille Tan",     client_email:"camille@email.com",  client_phone:"+63 917 111 0004", service_name:"Fresh Glow Facial",      date:"2026-03-24", time:"9:00 AM",  status:"confirmed",  total_price:100, notes:"" },
  { id:"b5",  client_name:"Anne Villanueva", client_email:"anne@email.com",     client_phone:"+63 917 111 0005", service_name:"Classic Eyeliner",       date:"2026-03-24", time:"1:00 PM",  status:"pending",    total_price:180, notes:"" },
  { id:"b6",  client_name:"Ria Lim",         client_email:"ria@email.com",      client_phone:"+63 917 111 0006", service_name:"Brow Lamination",        date:"2026-03-25", time:"10:30 AM", status:"cancelled",  total_price:95,  notes:"Client rescheduled" },
  { id:"b7",  client_name:"Tess Gomez",      client_email:"tess@email.com",     client_phone:"+63 917 111 0007", service_name:"Lash Lift",              date:"2026-03-25", time:"3:00 PM",  status:"confirmed",  total_price:90,  notes:"" },
  { id:"b8",  client_name:"Dana Cruz",       client_email:"dana@email.com",     client_phone:"+63 917 111 0008", service_name:"Wake-Up Ready Package",  date:"2026-03-26", time:"9:30 AM",  status:"pending",    total_price:450, notes:"Package deal" },
  { id:"b9",  client_name:"Lyn Flores",      client_email:"lyn@email.com",      client_phone:"+63 917 111 0009", service_name:"Dermaplaning",           date:"2026-03-26", time:"11:00 AM", status:"confirmed",  total_price:70,  notes:"" },
  { id:"b10", client_name:"Bea Santos",      client_email:"bea@email.com",      client_phone:"+63 917 111 0010", service_name:"All-In PMU Glow",        date:"2026-03-27", time:"10:00 AM", status:"confirmed",  total_price:600, notes:"Limited slot booked" },
  { id:"b11", client_name:"Ida Ramos",       client_email:"ida@email.com",      client_phone:"+63 917 111 0011", service_name:"Deep Cleansing Facial",  date:"2026-03-27", time:"1:30 PM",  status:"completed",  total_price:70,  notes:"" },
  { id:"b12", client_name:"Lea Morales",     client_email:"lea@email.com",      client_phone:"+63 917 111 0012", service_name:"Soft Glam PMU",          date:"2026-03-28", time:"2:00 PM",  status:"completed",  total_price:420, notes:"" },
];

export const MOCK_CLIENTS = [
  { id:"c1",  name:"Maria Santos",    email:"maria@email.com",    phone:"+63 917 111 0001", bookings:4, total_spent:900,  last_visit:"2026-03-23", joined:"2025-10-12", status:"active"   },
  { id:"c2",  name:"Jen Castro",      email:"jen@email.com",      phone:"+63 917 111 0002", bookings:2, total_spent:430,  last_visit:"2026-03-20", joined:"2025-11-05", status:"active"   },
  { id:"c3",  name:"Sofia Reyes",     email:"sofia@email.com",    phone:"+63 917 111 0003", bookings:6, total_spent:1250, last_visit:"2026-03-23", joined:"2025-09-01", status:"active"   },
  { id:"c4",  name:"Camille Tan",     email:"camille@email.com",  phone:"+63 917 111 0004", bookings:1, total_spent:100,  last_visit:"2026-03-24", joined:"2026-01-14", status:"new"      },
  { id:"c5",  name:"Anne Villanueva", email:"anne@email.com",     phone:"+63 917 111 0005", bookings:3, total_spent:610,  last_visit:"2026-02-28", joined:"2025-12-20", status:"active"   },
  { id:"c6",  name:"Ria Lim",         email:"ria@email.com",      phone:"+63 917 111 0006", bookings:2, total_spent:345,  last_visit:"2026-03-10", joined:"2026-01-08", status:"active"   },
  { id:"c7",  name:"Tess Gomez",      email:"tess@email.com",     phone:"+63 917 111 0007", bookings:5, total_spent:870,  last_visit:"2026-03-25", joined:"2025-08-15", status:"active"   },
  { id:"c8",  name:"Dana Cruz",       email:"dana@email.com",     phone:"+63 917 111 0008", bookings:1, total_spent:450,  last_visit:"2026-03-26", joined:"2026-02-01", status:"new"      },
  { id:"c9",  name:"Lyn Flores",      email:"lyn@email.com",      phone:"+63 917 111 0009", bookings:8, total_spent:2100, last_visit:"2026-03-26", joined:"2025-07-22", status:"vip"      },
  { id:"c10", name:"Bea Santos",      email:"bea@email.com",      phone:"+63 917 111 0010", bookings:3, total_spent:1220, last_visit:"2026-03-27", joined:"2025-10-30", status:"vip"      },
  { id:"c11", name:"Ida Ramos",       email:"ida@email.com",      phone:"+63 917 111 0011", bookings:2, total_spent:140,  last_visit:"2026-03-27", joined:"2026-03-01", status:"new"      },
  { id:"c12", name:"Lea Morales",     email:"lea@email.com",      phone:"+63 917 111 0012", bookings:4, total_spent:940,  last_visit:"2026-03-28", joined:"2025-11-18", status:"active"   },
];

export const MOCK_RECENT_ACTIVITY = [
  { id:1, type:"booking",    message:"New booking from Maria Santos — Powder Brows",       time:"5 min ago"  },
  { id:2, type:"booking",    message:"Booking confirmed for Sofia Reyes — Microneedling",  time:"18 min ago" },
  { id:3, type:"cancelled",  message:"Booking cancelled — Ria Lim (Brow Lamination)",      time:"1 hr ago"   },
  { id:4, type:"client",     message:"New client registered — Dana Cruz",                  time:"2 hrs ago"  },
  { id:5, type:"completed",  message:"Appointment completed — Ida Ramos (Deep Cleansing)", time:"3 hrs ago"  },
  { id:6, type:"review",     message:"New 5-star review from Tess Gomez",                  time:"5 hrs ago"  },
];
