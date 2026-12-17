const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

// Helper: collection agar database mein ho to us ke documents laao, warna empty array
async function getCollectionDocs(names) {
  const db = mongoose.connection.db;
  if (!db) return [];

  const existing = await db.listCollections().toArray();
  const existingNames = existing.map((c) => c.name.toLowerCase());

  for (const name of names) {
    const matchIndex = existingNames.indexOf(name.toLowerCase());
    if (matchIndex !== -1) {
      const actualName = existing[matchIndex].name;
      return db.collection(actualName).find({}).toArray();
    }
  }
  return [];
}

// GET /analytics/summary
router.get("/summary", async (req, res) => {
  try {
    const [expos, booths, users, companies, applications] = await Promise.all([
      getCollectionDocs(["expos", "expo"]),
      getCollectionDocs(["booths", "booth"]),
      getCollectionDocs(["registers", "register", "users", "user"]),
      getCollectionDocs(["companyprofiles", "companyprofile", "companies"]),
      getCollectionDocs([
        "exhibitorapplications",
        "exhibitorapplication",
        "applications",
      ]),
    ]);

    const totalBooths = booths.length;
    const bookedBooths = booths.filter(
      (b) =>
        String(b.status || "").toLowerCase() === "booked" || b.isBooked === true
    ).length;
    const reservedBooths = booths.filter(
      (b) => String(b.status || "").toLowerCase() === "reserved"
    ).length;
    const availableBooths = Math.max(
      0,
      totalBooths - bookedBooths - reservedBooths
    );

    const expectedRevenue = booths.reduce(
      (sum, b) => sum + (Number(b.price ?? b.amount ?? 0) || 0),
      0
    );
    const collectedRevenue = booths
      .filter(
        (b) =>
          String(b.status || "").toLowerCase() === "booked" || b.isBooked === true
      )
      .reduce((sum, b) => sum + (Number(b.price ?? b.amount ?? 0) || 0), 0);

    const exhibitorsCount = users.filter((u) =>
      /exhibitor/i.test(String(u.role || ""))
    ).length;
    const attendeesCount = users.filter(
      (u) => !/exhibitor|admin/i.test(String(u.role || ""))
    ).length;

    const approvedCompanies = companies.filter(
      (c) => String(c.status || "").toLowerCase() === "approved"
    ).length;
    const pendingCompanies = companies.filter(
      (c) => !c.status || String(c.status || "").toLowerCase() === "pending"
    ).length;
    const rejectedCompanies = companies.filter(
      (c) => String(c.status || "").toLowerCase() === "rejected"
    ).length;

    const pendingRequests = applications.filter(
      (a) => !a.status || String(a.status || "").toLowerCase() === "pending"
    ).length;
    const approvedRequests = applications.filter(
      (a) => String(a.status || "").toLowerCase() === "approved"
    ).length;

    return res.json({
      success: true,
      summary: {
        totalExpos: expos.length,
        booths: {
          total: totalBooths,
          booked: bookedBooths,
          reserved: reservedBooths,
          available: availableBooths,
          occupancyRate:
            totalBooths > 0
              ? Math.round((bookedBooths / totalBooths) * 100)
              : 0,
        },
        revenue: {
          expected: expectedRevenue,
          collected: collectedRevenue,
          pending: Math.max(0, expectedRevenue - collectedRevenue),
        },
        registrations: {
          totalUsers: users.length,
          exhibitors: exhibitorsCount,
          attendees: attendeesCount,
        },
        companies: {
          total: companies.length,
          approved: approvedCompanies,
          pending: pendingCompanies,
          rejected: rejectedCompanies,
        },
        requests: {
          total: applications.length,
          pending: pendingRequests,
          approved: approvedRequests,
        },
      },
    });
  } catch (err) {
    console.error("Analytics summary error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to load analytics summary.",
      error: err.message,
    });
  }
});

module.exports = router;