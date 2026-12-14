const API_URL = "http://localhost:8080/api/products";

const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJlZTk0ZTlkYS00MDhmLTQ5YjMtODE3ZC1mN2RlMTVjYzVjY2QiLCJyb2xlIjoiY3VzdG9tZXIiLCJpYXQiOjE3OTcwMDgzNDIsImV4cCI6MTc5NzAwOTI0Mn0.PP0qBUaQuTtbKCG12XN9zVvWauQl2rcBsZ4awm8iFFQ";
let lastChecked = new Date().toISOString();

async function pollForUpdates() {
  try {
   const response = await fetch(
  `${API_URL}/updates?since=${encodeURIComponent(lastChecked)}`,
  {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
    },
  },
);
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const result = await response.json();

    if (result.count > 0) {
      console.log("New product updates:", result.data);
    } else {
      console.log("No product updates.");
    }

    lastChecked = new Date().toISOString();
  } catch (error) {
    console.error("Polling failed:", error.message);
  }
}

pollForUpdates();

setInterval(pollForUpdates, 5000);