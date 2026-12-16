const express = require("express");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());

// ==========================================
// CORS
// ==========================================

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS"
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  if (req.method === "OPTIONS") {a
    return res.sendStatus(204);
  }

  next();
});

// ==========================================
// HOME / TEST API
// ==========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Roblox API aktif",
  });
});

// ==========================================
// ROBLOX USER + CHARACTER
// ==========================================

app.get("/api/roblox/:username", async (req, res) => {
  try {
    const username = req.params.username.trim();

    if (!username) {
      return res.status(400).json({
        success: false,
        message: "Username Roblox kosong",
      });
    }

    // ======================================
    // 1. CARI USERNAME ROBLOX
    // ======================================

    const userResponse = await fetch(
      "https://users.roblox.com/v1/usernames/users",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },

        body: JSON.stringify({
          usernames: [username],
          excludeBannedUsers: false,
        }),
      }
    );

    if (!userResponse.ok) {
      throw new Error(
        `Roblox Users API: ${userResponse.status}`
      );
    }

    const userData = await userResponse.json();

    // ======================================
    // USER TIDAK DITEMUKAN
    // ======================================

    if (
      !userData.data ||
      userData.data.length === 0
    ) {
      return res.status(404).json({
        success: false,
        message: "Username Roblox tidak ditemukan",
      });
    }

    const user = userData.data[0];

    // ======================================
    // 2. AMBIL CHARACTER FULL BODY
    // ======================================

    const avatarResponse = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar?userIds=${user.id}&size=720x720&format=Png&isCircular=false`,
      {
        headers: {
          Accept: "application/json",
        },
      }
    );

    let avatar = null;

    if (avatarResponse.ok) {
      const avatarData =
        await avatarResponse.json();

      if (
        avatarData.data &&
        avatarData.data.length > 0
      ) {
        avatar =
          avatarData.data[0].imageUrl || null;
      }
    }

    // ======================================
    // 3. HEADSHOT SEBAGAI FALLBACK
    // ======================================

    let headshot = null;

    if (!avatar) {
      const headshotResponse = await fetch(
        `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${user.id}&size=420x420&format=Png&isCircular=false`,
        {
          headers: {
            Accept: "application/json",
          },
        }
      );

      if (headshotResponse.ok) {
        const headshotData =
          await headshotResponse.json();

        if (
          headshotData.data &&
          headshotData.data.length > 0
        ) {
          headshot =
            headshotData.data[0].imageUrl ||
            null;
        }
      }
    }

    // ======================================
    // 4. KIRIM DATA KE WEBSITE
    // ======================================

    return res.json({
      success: true,

      userId: user.id,

      username: user.name,

      displayName:
        user.displayName || user.name,

      avatar: avatar,

      headshot: headshot,

      // avatar utama yang dipakai website
      image: avatar || headshot,
    });

  } catch (error) {
    console.error(
      "Roblox API Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Gagal menghubungkan ke Roblox",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `Roblox API berjalan di port ${PORT}`
  );
});
```
