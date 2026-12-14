const API_URL = "http://localhost:8080/api/products";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJlZTk0ZTlkYS00MDhmLTQ5YjMtODE3ZC1mN2RlMTVjYzVjY2QiLCJyb2xlIjoiY3VzdG9tZXIiLCJpYXQiOjE3OTcwMDkxODMsImV4cCI6MTc5NzAxMDA4M30._m7deLVKdlefXaTCMpE9g1D-bfV799Qrrs9b_KcQd00";

let lastChecked = new Date().toISOString();

async function pollForUpdates() {
  try {
    const response = await fetch(
      `${API_URL}/updates/long-poll?since=${encodeURIComponent(lastChecked)}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
        signal: AbortSignal.timeout(30000),
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const result = await response.json();

    if (result.count > 0) {
      console.log("Product updates received:", result.data);
    } else {
      console.log("No updates. Waiting again...");
    }

    lastChecked = new Date().toISOString();
  } catch (error) {
    console.error("Long polling failed:", error.message);
  }

  pollForUpdates();
}

pollForUpdates();